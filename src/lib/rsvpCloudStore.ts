import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { isValidAppsScriptUrl, normalizeAppsScriptUrl } from './appsScript';
import { auth, db, handleFirestoreError, OperationType } from './firebaseClient';
import type { AttendanceStatus, RsvpEntry } from './rsvpStore';

export interface CloudRsvpEntry extends RsvpEntry {
  id: string;
  syncedToSheet: boolean;
}

export interface HostSheetSettings {
  sheetUrl: string;
  spreadsheetId: string;
  spreadsheetName: string;
  sheetTitle: string;
  autoSyncEnabled: boolean;
}

// Constraints synced verbatim with firebase-blueprint.json
export const RSVP_MAX_TIMESTAMP = 64;
export const RSVP_MAX_NAME = 120;
export const RSVP_MAX_MESSAGE = 500;
export const SETTINGS_MAX_URL = 300;
export const SETTINGS_MAX_ID = 120;
export const SETTINGS_MAX_NAME = 200;
export const SETTINGS_MAX_TAB = 120;

const RSVPS_COLLECTION = 'rsvps';
const HOST_SETTINGS_PATH = 'settings/host';

export function sanitizeRsvpInput(entry: RsvpEntry): RsvpEntry {
  const status: AttendanceStatus = entry.status === 'Tidak Hadir' ? 'Tidak Hadir' : 'Hadir';
  const guestCount =
    status === 'Tidak Hadir'
      ? 0
      : Math.min(2, Math.max(1, Math.round(Number(entry.guestCount) || 1)));

  return {
    timestamp: String(entry.timestamp || '').trim().slice(0, RSVP_MAX_TIMESTAMP) || 'Waktu tercatat',
    fullName: String(entry.fullName || '').trim().slice(0, RSVP_MAX_NAME),
    status,
    guestCount,
    message: String(entry.message || '').trim().slice(0, RSVP_MAX_MESSAGE),
  };
}

/**
 * Public write-only RSVP submission from any guest phone (no login required).
 */
export async function submitGuestRsvpCloud(entry: RsvpEntry): Promise<string> {
  const clean = sanitizeRsvpInput(entry);
  if (!clean.fullName) {
    throw new Error('Nama lengkap wajib diisi.');
  }
  try {
    const docRef = await addDoc(collection(db, RSVPS_COLLECTION), {
      timestamp: clean.timestamp,
      fullName: clean.fullName,
      status: clean.status,
      guestCount: clean.guestCount,
      message: clean.message,
      syncedToSheet: false,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, RSVPS_COLLECTION);
  }
}

/**
 * Mark an RSVP entry as appended to the connected Google Spreadsheet (host admin only).
 */
export async function markRsvpSyncedToSheet(rsvpId: string): Promise<void> {
  const path = `${RSVPS_COLLECTION}/${rsvpId}`;
  try {
    await updateDoc(doc(db, RSVPS_COLLECTION, rsvpId), {
      syncedToSheet: true,
      sheetSyncedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Delete a single RSVP document (host admin only).
 */
export async function deleteRsvpCloud(rsvpId: string): Promise<void> {
  const path = `${RSVPS_COLLECTION}/${rsvpId}`;
  try {
    await deleteDoc(doc(db, RSVPS_COLLECTION, rsvpId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Subscribe in real time to guest RSVPs stored in Firestore (host admin only, bounded limit).
 */
export function subscribeHostRsvps(
  onData: (entries: CloudRsvpEntry[]) => void,
  onError: (message: string) => void
): () => void {
  if (!auth.currentUser) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, RSVPS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(200)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: CloudRsvpEntry[] = snapshot.docs.map((d) => {
        const raw = d.data() as Record<string, unknown>;
        const status: AttendanceStatus =
          raw.status === 'Tidak Hadir' ? 'Tidak Hadir' : 'Hadir';
        return {
          id: d.id,
          timestamp: String(raw.timestamp || ''),
          fullName: String(raw.fullName || ''),
          status,
          guestCount: status === 'Tidak Hadir' ? 0 : Math.min(2, Math.max(1, Number(raw.guestCount) || 1)),
          message: String(raw.message || ''),
          syncedToSheet: Boolean(raw.syncedToSheet),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, RSVPS_COLLECTION);
      } catch {
        onError('Tidak memiliki izin untuk memuat daftar RSVP cloud.');
      }
    }
  );
}

/**
 * Load host's persisted Google Sheets connection settings (host admin only).
 */
export async function loadHostSettings(): Promise<HostSheetSettings | null> {
  if (!auth.currentUser) return null;
  try {
    const snap = await getDoc(doc(db, 'settings', 'host'));
    if (!snap.exists()) return null;
    const raw = snap.data() as Record<string, unknown>;
    return {
      sheetUrl: String(raw.sheetUrl || ''),
      spreadsheetId: String(raw.spreadsheetId || ''),
      spreadsheetName: String(raw.spreadsheetName || ''),
      sheetTitle: String(raw.sheetTitle || ''),
      autoSyncEnabled: Boolean(raw.autoSyncEnabled),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, HOST_SETTINGS_PATH);
  }
}

/**
 * Save host's Google Sheets connection settings permanently in Firestore (host admin only).
 */
export async function saveHostSettings(settings: HostSheetSettings): Promise<void> {
  const safeId = settings.spreadsheetId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, SETTINGS_MAX_ID);
  try {
    await setDoc(doc(db, 'settings', 'host'), {
      sheetUrl: String(settings.sheetUrl || '').trim().slice(0, SETTINGS_MAX_URL),
      spreadsheetId: safeId,
      spreadsheetName: String(settings.spreadsheetName || '').trim().slice(0, SETTINGS_MAX_NAME),
      sheetTitle: String(settings.sheetTitle || '').trim().slice(0, SETTINGS_MAX_TAB),
      autoSyncEnabled: Boolean(settings.autoSyncEnabled),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, HOST_SETTINGS_PATH);
  }
}

const PUBLIC_SCRIPT_CONFIG_PATH = 'publicConfig/rsvpScript';

/**
 * Load the public deployed Google Apps Script Web App URL (/exec).
 * Readable by guests on the short link so their RSVP posts straight to the spreadsheet.
 */
export async function loadPublicAppsScriptUrl(): Promise<string> {
  try {
    const snap = await getDoc(doc(db, 'publicConfig', 'rsvpScript'));
    if (!snap.exists()) return '';
    const raw = snap.data() as Record<string, unknown>;
    const candidate = normalizeAppsScriptUrl(String(raw.scriptUrl || ''));
    return isValidAppsScriptUrl(candidate) ? candidate : '';
  } catch {
    return '';
  }
}

/**
 * Save or clear the deployed Google Apps Script Web App URL (/exec) in Firestore (host admin only).
 */
export async function savePublicAppsScriptUrl(rawUrl: string): Promise<string> {
  const cleanUrl = normalizeAppsScriptUrl(rawUrl);
  if (cleanUrl && !isValidAppsScriptUrl(cleanUrl)) {
    throw new Error(
      'Link Apps Script harus berformat https://script.google.com/macros/s/.../exec'
    );
  }
  try {
    await setDoc(doc(db, 'publicConfig', 'rsvpScript'), {
      scriptUrl: cleanUrl,
      updatedAt: serverTimestamp(),
    });
    return cleanUrl;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PUBLIC_SCRIPT_CONFIG_PATH);
  }
}

