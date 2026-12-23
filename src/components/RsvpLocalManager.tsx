import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  UploadCloud,
  Users,
} from 'lucide-react';
import {
  isValidAppsScriptUrl,
  normalizeAppsScriptUrl,
  sendRsvpViaAppsScript,
} from '../lib/appsScript';
import { HOST_ADMIN_EMAIL } from '../lib/firebaseClient';
import {
  clearCachedToken,
  googleSignIn,
  initAuth,
  logout,
} from '../lib/googleAuth';
import {
  appendRsvpRows,
  buildSpreadsheetUrl,
  createRsvpSpreadsheet,
  extractSpreadsheetId,
  getSpreadsheetMeta,
  SheetsApiError,
  type SpreadsheetMeta,
} from '../lib/googleSheets';
import {
  deleteRsvpCloud,
  loadHostSettings,
  loadPublicAppsScriptUrl,
  markRsvpSyncedToSheet,
  saveHostSettings,
  savePublicAppsScriptUrl,
  subscribeHostRsvps,
  type CloudRsvpEntry,
} from '../lib/rsvpCloudStore';
import {
  exportRsvpCsv,
  loadLocalRsvps,
  type RsvpEntry,
} from '../lib/rsvpStore';

interface RsvpLocalManagerProps {
  sheetUrl: string;
  onChangeSheetUrl: (url: string) => void;
}

type ConfirmAction =
  | { type: 'create' }
  | { type: 'enable-auto-sync' }
  | { type: 'sync-pending'; count: number }
  | { type: 'delete-entry'; entry: CloudRsvpEntry }
  | { type: 'clear-script' }
  | null;

/**
 * Host-only RSVP & Google Sheets manager inside Edit -> H7 RSVP:
 * - Reads ALL guest RSVPs in real time from Firestore (submitted from any guest's phone, no login needed for guests)
 * - Connects persistently to the host's Google Spreadsheet via /settings/host
 * - Auto-syncs new unsynced RSVPs to Google Sheets when signed in with Google & auto-sync is confirmed
 */
export const RsvpLocalManager: React.FC<RsvpLocalManagerProps> = ({
  sheetUrl,
  onChangeSheetUrl,
}) => {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [sheetInput, setSheetInput] = useState(sheetUrl);
  const [meta, setMeta] = useState<SpreadsheetMeta | null>(null);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const [scriptInput, setScriptInput] = useState('');
  const [savedScriptUrl, setSavedScriptUrl] = useState('');
  const [savingScript, setSavingScript] = useState(false);
  const [testingScript, setTestingScript] = useState(false);
  const [scriptMsg, setScriptMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [cloudEntries, setCloudEntries] = useState<CloudRsvpEntry[]>([]);
  const [localEntries, setLocalEntries] = useState<RsvpEntry[]>([]);
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  const syncingRef = useRef(false);
  const syncedIdsRef = useRef<Set<string>>(new Set());

  const isVerifiedHost = Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === HOST_ADMIN_EMAIL.toLowerCase()
  );

  useEffect(() => {
    setLocalEntries(loadLocalRsvps());
    let active = true;
    loadPublicAppsScriptUrl()
      .then((url) => {
        if (!active || !url) return;
        setSavedScriptUrl(url);
        setScriptInput((prev) => prev || url);
      })
      .catch(() => {
        // Ignore read error
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (sheetUrl && !sheetInput) {
      setSheetInput(sheetUrl);
    }
  }, [sheetUrl, sheetInput]);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      (signedInUser) => {
        setUser(signedInUser);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const handleUnauthorized = useCallback(() => {
    clearCachedToken();
    setToken(null);
    setNeedsAuth(true);
    setErrorMsg('Sesi Google Sheets berakhir. Silakan masuk kembali untuk menyambungkan spreadsheet.');
  }, []);

  // Load persisted Google Spreadsheet connection from Firestore once host is signed in
  useEffect(() => {
    if (!isVerifiedHost) {
      setSettingsLoaded(false);
      return;
    }
    let active = true;
    loadHostSettings()
      .then((settings) => {
        if (!active) return;
        if (settings) {
          if (settings.sheetUrl) {
            setSheetInput(settings.sheetUrl);
            onChangeSheetUrl(settings.sheetUrl);
          }
          if (settings.spreadsheetId && settings.sheetTitle) {
            setMeta({
              spreadsheetId: settings.spreadsheetId,
              title: settings.spreadsheetName || 'Google Spreadsheet',
              sheetTitle: settings.sheetTitle,
            });
          }
          setAutoSyncEnabled(Boolean(settings.autoSyncEnabled));
        }
        setSettingsLoaded(true);
      })
      .catch(() => {
        if (active) setSettingsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [isVerifiedHost]); // eslint-disable-line react-hooks/exhaustive-deps

  // Real-time Firestore listener for ALL guest RSVPs from any device
  useEffect(() => {
    if (!isVerifiedHost) {
      setCloudEntries([]);
      setLoadingCloud(false);
      return;
    }
    setLoadingCloud(true);
    const unsubscribe = subscribeHostRsvps(
      (entries) => {
        setCloudEntries(entries);
        setLoadingCloud(false);
      },
      (msg) => {
        setErrorMsg(msg);
        setLoadingCloud(false);
      }
    );
    return unsubscribe;
  }, [isVerifiedHost]);

  const syncPendingEntries = useCallback(
    async (
      activeToken: string,
      activeMeta: SpreadsheetMeta,
      pending: CloudRsvpEntry[],
      quiet = false
    ) => {
      const uniquePending = pending.filter(
        (e) => !e.syncedToSheet && !syncedIdsRef.current.has(e.id)
      );
      if (uniquePending.length === 0 || syncingRef.current) return;

      syncingRef.current = true;
      setSyncing(true);
      if (!quiet) {
        setErrorMsg(null);
        setSuccessMsg(null);
      }
      try {
        // Append oldest-first so chronological order reads naturally in the Sheet
        const ordered = [...uniquePending].reverse();
        await appendRsvpRows(activeToken, activeMeta.spreadsheetId, activeMeta.sheetTitle, ordered);
        for (const item of ordered) {
          syncedIdsRef.current.add(item.id);
          await markRsvpSyncedToSheet(item.id);
        }
        setSuccessMsg(`${ordered.length} RSVP otomatis tercatat ke Google Spreadsheet.`);
      } catch (err) {
        if (err instanceof SheetsApiError && err.status === 401) {
          handleUnauthorized();
        } else if (!quiet) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'Gagal menyinkronkan RSVP ke Google Sheets.'
          );
        }
      } finally {
        syncingRef.current = false;
        setSyncing(false);
      }
    },
    [handleUnauthorized]
  );

  // Automatic background sync when host is connected & confirmed auto-sync
  useEffect(() => {
    if (!settingsLoaded || !autoSyncEnabled || !token || !meta || !isVerifiedHost) return;
    const pending = cloudEntries.filter((e) => !e.syncedToSheet);
    if (pending.length > 0) {
      void syncPendingEntries(token, meta, pending, true);
    }
  }, [settingsLoaded, autoSyncEnabled, token, meta, isVerifiedHost, cloudEntries, syncPendingEntries]);

  const persistConnection = async (nextMeta: SpreadsheetMeta, nextAutoSync: boolean) => {
    const cleanUrl = buildSpreadsheetUrl(nextMeta.spreadsheetId);
    onChangeSheetUrl(cleanUrl);
    await saveHostSettings({
      sheetUrl: cleanUrl,
      spreadsheetId: nextMeta.spreadsheetId,
      spreadsheetName: nextMeta.title,
      sheetTitle: nextMeta.sheetTitle,
      autoSyncEnabled: nextAutoSync,
    });
  };

  const handleSignIn = async () => {
    setIsLoggingIn(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setToken(result.accessToken);
      setNeedsAuth(false);
      const id = extractSpreadsheetId(sheetInput);
      if (id) {
        setLoadingSheet(true);
        try {
          const verified = await getSpreadsheetMeta(result.accessToken, id);
          setMeta(verified);
        } catch {
          // Will surface if user clicks reconnect
        } finally {
          setLoadingSheet(false);
        }
      }
    } catch {
      setErrorMsg('Login Google dibatalkan atau pop-up diblokir. Izinkan pop-up lalu coba lagi.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setCloudEntries([]);
    setConfirmAction(null);
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  const handleConnectInput = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      handleUnauthorized();
      return;
    }
    const id = extractSpreadsheetId(sheetInput);
    if (!id) {
      setErrorMsg('Tempel link Google Spreadsheet yang valid (docs.google.com/spreadsheets/d/...).');
      return;
    }
    setLoadingSheet(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const fetchedMeta = await getSpreadsheetMeta(token, id);
      setMeta(fetchedMeta);
      const cleanUrl = buildSpreadsheetUrl(fetchedMeta.spreadsheetId);
      setSheetInput(cleanUrl);
      await persistConnection(fetchedMeta, autoSyncEnabled);
      setSuccessMsg(`Terhubung ke "${fetchedMeta.title}" (tab "${fetchedMeta.sheetTitle}").`);
    } catch (err) {
      if (err instanceof SheetsApiError && err.status === 401) {
        handleUnauthorized();
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Tidak dapat membaca Google Spreadsheet. Periksa link dan izin Anda.'
        );
      }
    } finally {
      setLoadingSheet(false);
    }
  };

  const handleToggleAutoSync = async (next: boolean) => {
    if (next) {
      setConfirmAction({ type: 'enable-auto-sync' });
      return;
    }
    setAutoSyncEnabled(false);
    if (meta) {
      await persistConnection(meta, false);
    }
  };

  const handleSaveScriptUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setScriptMsg(null);
    const cleanUrl = normalizeAppsScriptUrl(scriptInput);
    if (!cleanUrl) {
      setScriptMsg({
        type: 'err',
        text: 'Tempel URL Web App Google Apps Script yang berakhiran /exec.',
      });
      return;
    }
    if (!isValidAppsScriptUrl(cleanUrl)) {
      setScriptMsg({
        type: 'err',
        text: 'Format URL tidak valid. Gunakan link deploy berformat https://script.google.com/macros/s/.../exec',
      });
      return;
    }
    if (!isVerifiedHost) {
      setScriptMsg({
        type: 'err',
        text: `Silakan Sign in with Google (${HOST_ADMIN_EMAIL}) terlebih dahulu agar link Apps Script tersimpan untuk semua tamu.`,
      });
      return;
    }
    setSavingScript(true);
    try {
      const stored = await savePublicAppsScriptUrl(cleanUrl);
      setSavedScriptUrl(stored);
      setScriptInput(stored);
      // Turn off redundant OAuth auto-sync so rows are not duplicated in the same spreadsheet
      if (autoSyncEnabled && meta) {
        setAutoSyncEnabled(false);
        await persistConnection(meta, false);
      }
      setScriptMsg({
        type: 'ok',
        text: 'Link Apps Script tersimpan! Semua RSVP tamu dari link pendek kini otomatis terkirim langsung ke Spreadsheet Anda.',
      });
    } catch (err) {
      setScriptMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menyimpan link Apps Script.',
      });
    } finally {
      setSavingScript(false);
    }
  };

  const handleTestScript = async () => {
    const targetUrl = normalizeAppsScriptUrl(savedScriptUrl || scriptInput);
    if (!isValidAppsScriptUrl(targetUrl)) {
      setScriptMsg({
        type: 'err',
        text: 'Simpan URL Apps Script (/exec) yang valid terlebih dahulu.',
      });
      return;
    }
    setTestingScript(true);
    setScriptMsg(null);
    const ok = await sendRsvpViaAppsScript(targetUrl, {
      timestamp: new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Jakarta',
      }).format(new Date()),
      fullName: 'Tes Koneksi RSVP',
      status: 'Hadir',
      guestCount: 1,
      message: 'Tes kirim otomatis dari undangan Vilda & Bryan',
    });
    setTestingScript(false);
    if (ok) {
      setScriptMsg({
        type: 'ok',
        text: 'Permintaan tes dikirim! Cek baris paling bawah di Google Spreadsheet Anda.',
      });
    } else {
      setScriptMsg({
        type: 'err',
        text: 'Gagal mengirim ke Apps Script. Periksa URL /exec dan koneksi internet Anda.',
      });
    }
  };

  const handleConfirmExecute = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);
    setErrorMsg(null);
    setSuccessMsg(null);

    if (action.type === 'clear-script') {
      setSavingScript(true);
      setScriptMsg(null);
      try {
        await savePublicAppsScriptUrl('');
        setSavedScriptUrl('');
        setScriptInput('');
        setScriptMsg({
          type: 'ok',
          text: 'Link Apps Script dihapus. RSVP tamu tetap tersimpan di daftar cloud aplikasi ini.',
        });
      } catch {
        setScriptMsg({
          type: 'err',
          text: 'Gagal menghapus link Apps Script.',
        });
      } finally {
        setSavingScript(false);
      }
      return;
    }

    if (action.type === 'delete-entry') {
      try {
        await deleteRsvpCloud(action.entry.id);
        setSuccessMsg(`Data RSVP "${action.entry.fullName}" dihapus dari daftar cloud.`);
      } catch {
        setErrorMsg('Gagal menghapus data RSVP.');
      }
      return;
    }

    if (!token) {
      handleUnauthorized();
      return;
    }

    setLoadingSheet(true);
    try {
      if (action.type === 'create') {
        const created = await createRsvpSpreadsheet(token);
        const url = buildSpreadsheetUrl(created.spreadsheetId);
        setMeta(created);
        setSheetInput(url);
        setAutoSyncEnabled(true);
        await persistConnection(created, true);
        setSuccessMsg(`Spreadsheet "${created.title}" dibuat, terhubung, dan sinkron otomatis aktif!`);
      } else if (action.type === 'enable-auto-sync') {
        if (!meta) {
          setErrorMsg('Hubungkan atau buat Google Spreadsheet terlebih dahulu.');
          return;
        }
        setAutoSyncEnabled(true);
        await persistConnection(meta, true);
        const pending = cloudEntries.filter((e) => !e.syncedToSheet);
        if (pending.length > 0) {
          await syncPendingEntries(token, meta, pending, false);
        } else {
          setSuccessMsg('Sinkron otomatis ke Google Spreadsheet aktif.');
        }
      } else if (action.type === 'sync-pending') {
        if (!meta) {
          setErrorMsg('Hubungkan atau buat Google Spreadsheet terlebih dahulu.');
          return;
        }
        const pending = cloudEntries.filter((e) => !e.syncedToSheet);
        await syncPendingEntries(token, meta, pending, false);
      }
    } catch (err) {
      if (err instanceof SheetsApiError && err.status === 401) {
        handleUnauthorized();
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Gagal memproses tindakan Google Sheets. Silakan coba lagi.'
        );
      }
    } finally {
      setLoadingSheet(false);
    }
  };

  const pendingCount = cloudEntries.filter((e) => !e.syncedToSheet).length;
  const activeEntries: RsvpEntry[] = isVerifiedHost ? cloudEntries : localEntries;
  const attendingCount = activeEntries.filter((e) => e.status === 'Hadir').length;
  const totalGuests = activeEntries
    .filter((e) => e.status === 'Hadir')
    .reduce((sum, e) => sum + (Number(e.guestCount) || 1), 0);
  const absentCount = activeEntries.filter((e) => e.status === 'Tidak Hadir').length;

  return (
    <div className="space-y-4 border-t border-[#C99D47]/30 pt-4">
      {/* Google Apps Script Web App URL Card (Direct automatic write from ALL guest phones) */}
      <div className="space-y-3 rounded-xl border border-[#3E6247]/40 bg-[#F4F8F5] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[#3E6247]">
            <Link2 className="h-4 w-4 shrink-0" />
            <h3 className="font-display text-[11px] font-semibold tracking-[0.14em] uppercase">
              Link Deploy Apps Script
            </h3>
          </div>
          {savedScriptUrl && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#3E6247]/15 px-2 py-0.5 font-display text-[9px] font-semibold tracking-[0.08em] text-[#2E5238] uppercase">
              <CheckCircle2 className="h-3 w-3" />
              Aktif
            </span>
          )}
        </div>

        <p className="font-editorial text-[11px] leading-relaxed text-[#2E3A2F]">
          Tempel <strong>Web app URL</strong> hasil deploy Google Apps Script (berakhiran{' '}
          <code>/exec</code>). Setiap tamu yang mengisi RSVP dari link pendek akan otomatis langsung
          masuk ke Google Spreadsheet tanpa perlu login.
        </p>

        <form onSubmit={(e) => void handleSaveScriptUrl(e)} className="space-y-2">
          <input
            id="rsvpAppsScriptUrl"
            type="url"
            value={scriptInput}
            onChange={(e) => setScriptInput(e.target.value)}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="w-full rounded-lg border border-[#3E6247]/40 bg-white px-2.5 py-2 font-editorial text-xs text-[#2E3A2F] placeholder:opacity-55 focus:border-[#3E6247] focus:outline-none"
          />
          <div className="flex gap-1.5">
            <button
              type="submit"
              disabled={savingScript || testingScript}
              className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#3E6247] px-3 font-display text-[10px] font-semibold tracking-[0.1em] text-white uppercase hover:opacity-90 disabled:opacity-60"
            >
              {savingScript ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>Simpan Link Script</span>
              )}
            </button>
            {savedScriptUrl && (
              <>
                <button
                  type="button"
                  onClick={() => void handleTestScript()}
                  disabled={testingScript || savingScript}
                  className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-1 rounded-lg border border-[#3E6247]/45 bg-white px-2.5 font-display text-[9.5px] font-semibold tracking-[0.08em] text-[#3E6247] uppercase hover:bg-[#3E6247]/10 disabled:opacity-60"
                  title="Kirim 1 baris tes ke Spreadsheet"
                >
                  {testingScript ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Send className="h-3 w-3" />
                  )}
                  <span>Tes</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction({ type: 'clear-script' })}
                  disabled={savingScript || testingScript}
                  className="inline-flex min-h-[36px] w-[36px] shrink-0 items-center justify-center rounded-lg border border-[#B93753]/35 bg-white text-[#B93753] hover:bg-[#B93753]/10 disabled:opacity-60"
                  aria-label="Hapus link Apps Script"
                  title="Hapus link Apps Script"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </form>

        {confirmAction?.type === 'clear-script' && (
          <div
            role="dialog"
            aria-label="Konfirmasi hapus link Apps Script"
            className="space-y-2 rounded-lg border border-[#B93753]/40 bg-[#FDF2DA]/90 p-2.5"
          >
            <p className="font-editorial text-[11px] leading-relaxed text-[#4A1B27]">
              Hapus link Apps Script dari undangan ini? Pengiriman otomatis ke spreadsheet akan
              berhenti, namun data yang sudah masuk tidak berubah.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void handleConfirmExecute()}
                className="inline-flex min-h-[32px] flex-1 items-center justify-center rounded-md bg-[#B93753] px-2.5 font-display text-[9.5px] font-semibold tracking-[0.08em] text-white uppercase"
              >
                Ya, Hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="inline-flex min-h-[32px] items-center justify-center rounded-md border border-[#C99D47]/55 bg-white px-2.5 font-display text-[9.5px] font-semibold tracking-[0.08em] text-[#7D3B4B] uppercase"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {scriptMsg && (
          <div
            className={`flex items-start gap-2 rounded-lg px-2.5 py-2 text-[11px] ${
              scriptMsg.type === 'ok'
                ? 'bg-[#3E6247]/12 text-[#2E5238]'
                : 'bg-[#B93753]/12 text-[#8F223B]'
            }`}
          >
            {scriptMsg.type === 'ok' ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            )}
            <span className="font-editorial leading-snug">{scriptMsg.text}</span>
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border border-[#C99D47]/45 bg-white/90 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[#3E6247]">
            <FileSpreadsheet className="h-4 w-4 shrink-0" />
            <h3 className="font-display text-[11px] font-semibold tracking-[0.14em] uppercase">
              Google Sheets &amp; Cloud RSVP
            </h3>
          </div>
          {user && (
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-editorial text-[10.5px] text-[#7D3B4B] hover:bg-[#B93753]/10 hover:text-[#B93753]"
              title="Keluar dari Google"
            >
              <LogOut className="h-3 w-3" />
              <span>Keluar</span>
            </button>
          )}
        </div>

        {isCheckingAuth ? (
          <div className="flex items-center justify-center gap-2 py-5 text-xs text-[#7D3B4B]">
            <Loader2 className="h-4 w-4 animate-spin text-[#3E6247]" />
            <span className="font-editorial">Memeriksa koneksi Google...</span>
          </div>
        ) : needsAuth ? (
          <div className="space-y-3 rounded-xl border border-[#C99D47]/35 bg-[#FCF8F2] p-3.5 text-center">
            <p className="font-editorial text-[11.5px] leading-relaxed text-[#4A1B27]">
              Semua RSVP tamu dari <strong>link pendek</strong> otomatis tersimpan di cloud. Masuk dengan akun Google Anda (<strong>{HOST_ADMIN_EMAIL}</strong>) untuk melihat seluruh RSVP &amp; menyinkronkan otomatis ke <strong>Google Sheets</strong>.
            </p>
            <button
              type="button"
              onClick={() => void handleSignIn()}
              disabled={isLoggingIn}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2.5 rounded-md border border-[#747775] bg-white px-4 py-2 text-[13px] font-medium text-[#1F1F1F] shadow-sm transition-colors hover:bg-[#F8FAFD] disabled:opacity-65"
            >
              <svg
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                className="h-[18px] w-[18px] shrink-0"
                aria-hidden="true"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
              <span>{isLoggingIn ? 'Menghubungkan...' : 'Sign in with Google'}</span>
            </button>
          </div>
        ) : !isVerifiedHost ? (
          <div className="rounded-xl border border-[#B93753]/35 bg-[#B93753]/8 p-3 font-editorial text-xs text-[#8F223B]">
            Akun <strong>{user?.email}</strong> tidak memiliki izin pengelola. Silakan masuk dengan{' '}
            <strong>{HOST_ADMIN_EMAIL}</strong>.
          </div>
        ) : (
          <div className="space-y-3">
            <p className="truncate font-editorial text-[11px] text-[#3E6247]">
              Terhubung sebagai <strong>{user?.email}</strong>
            </p>

            <form onSubmit={(e) => void handleConnectInput(e)} className="space-y-2">
              <label
                htmlFor="rsvpSheetUrl"
                className="block font-display text-[10px] font-semibold tracking-[0.12em] text-[#B93753] uppercase"
              >
                Link Google Spreadsheet
              </label>
              <div className="flex gap-1.5">
                <input
                  id="rsvpSheetUrl"
                  type="text"
                  value={sheetInput}
                  onChange={(e) => setSheetInput(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="min-w-0 flex-1 rounded-lg border border-[#C99D47]/50 bg-[#FCFBF7] px-2.5 py-2 font-editorial text-xs text-[#2E3A2F] placeholder:opacity-55 focus:border-[#3E6247] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loadingSheet || syncing}
                  className="shrink-0 rounded-lg bg-[#3E6247] px-3 font-display text-[10px] font-semibold tracking-[0.1em] text-white uppercase hover:opacity-90 disabled:opacity-60"
                >
                  Pakai
                </button>
              </div>
            </form>

            <button
              type="button"
              onClick={() => setConfirmAction({ type: 'create' })}
              disabled={loadingSheet || syncing}
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#3E6247]/45 bg-[#3E6247]/8 px-3 py-1.5 font-display text-[10.5px] font-semibold tracking-[0.1em] text-[#3E6247] uppercase hover:bg-[#3E6247]/15 disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Buat Spreadsheet RSVP Baru</span>
            </button>

            {meta && (
              <div className="space-y-2.5 rounded-lg border border-[#3E6247]/25 bg-[#F4F8F5] p-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-editorial text-xs font-semibold text-[#2E3A2F]">
                      {meta.title}
                    </p>
                    <p className="font-editorial text-[10.5px] text-[#5F715B]">
                      Tab aktif: <strong>{meta.sheetTitle}</strong>
                    </p>
                  </div>
                  <a
                    href={buildSpreadsheetUrl(meta.spreadsheetId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#3E6247] px-2.5 py-1.5 font-display text-[9.5px] font-semibold tracking-[0.08em] text-[#FCFBF7] uppercase hover:opacity-90"
                  >
                    <ExternalLink className="h-3 w-3 text-[#E9CF8D]" />
                    <span>Buka</span>
                  </a>
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-md border border-[#3E6247]/20 bg-white/80 px-2.5 py-1.5">
                  <span className="font-editorial text-[11px] text-[#2E3A2F]">
                    Sinkron otomatis RSVP baru ke Sheet
                  </span>
                  <input
                    type="checkbox"
                    checked={autoSyncEnabled}
                    onChange={(e) => void handleToggleAutoSync(e.target.checked)}
                    className="h-4 w-4 shrink-0 accent-[#3E6247]"
                  />
                </label>

                {pendingCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setConfirmAction({ type: 'sync-pending', count: pendingCount })}
                    disabled={syncing || loadingSheet}
                    className="inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-md bg-[#B93753] px-3 py-1 font-display text-[10px] font-semibold tracking-[0.1em] text-white uppercase hover:opacity-90 disabled:opacity-60"
                  >
                    {syncing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <UploadCloud className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {syncing
                        ? 'Menyinkronkan...'
                        : `Sinkronkan ${pendingCount} RSVP ke Sheet`}
                    </span>
                  </button>
                )}
              </div>
            )}

            {confirmAction && confirmAction.type !== 'clear-script' && (
              <div
                role="dialog"
                aria-label="Konfirmasi tindakan RSVP & Google Sheets"
                className="space-y-2.5 rounded-xl border border-[#B93753]/40 bg-[#FDF2DA]/80 p-3"
              >
                <p className="font-editorial text-[11.5px] leading-relaxed text-[#4A1B27]">
                  {confirmAction.type === 'create' &&
                    'Buat file Google Spreadsheet baru bernama "RSVP Intimate Sangjit Vilda & Bryan" dan aktifkan sinkronisasi otomatis?'}
                  {confirmAction.type === 'enable-auto-sync' &&
                    `Aktifkan sinkronisasi otomatis agar setiap RSVP tamu langsung ditambahkan ke "${meta?.title}" (tab "${meta?.sheetTitle}") saat Anda masuk dengan Google?`}
                  {confirmAction.type === 'sync-pending' &&
                    `Tambahkan ${confirmAction.count} RSVP yang belum tercatat ke spreadsheet "${meta?.title}" (tab "${meta?.sheetTitle}")?`}
                  {confirmAction.type === 'delete-entry' &&
                    `Hapus data RSVP dari "${confirmAction.entry.fullName}" di daftar aplikasi ini? Baris yang sudah masuk di Google Sheets tidak berubah.`}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void handleConfirmExecute()}
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center rounded-lg bg-[#B93753] px-3 font-display text-[10px] font-semibold tracking-[0.1em] text-white uppercase"
                  >
                    Ya, Lanjutkan
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="inline-flex min-h-[34px] items-center justify-center rounded-lg border border-[#C99D47]/55 bg-white px-3 font-display text-[10px] font-semibold tracking-[0.1em] text-[#7D3B4B] uppercase"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-lg bg-[#B93753]/10 px-2.5 py-2 text-[11px] text-[#8F223B]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span className="font-editorial leading-snug">{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="flex items-start gap-2 rounded-lg bg-[#3E6247]/10 px-2.5 py-2 text-[11px] text-[#2E5238]">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span className="font-editorial leading-snug">{successMsg}</span>
          </div>
        )}
      </div>

      {/* Live RSVP List (Firestore real-time when host signed in) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[#B93753]">
            <Users className="h-4 w-4" />
            <h3 className="font-display text-[11px] font-semibold tracking-[0.14em] uppercase">
              {isVerifiedHost ? 'Daftar RSVP (Realtime Cloud)' : 'Daftar RSVP Lokal'}
            </h3>
          </div>
          {isVerifiedHost && token && meta && (
            <button
              type="button"
              onClick={() => {
                const pending = cloudEntries.filter((e) => !e.syncedToSheet);
                if (pending.length > 0) {
                  setConfirmAction({ type: 'sync-pending', count: pending.length });
                } else {
                  setSuccessMsg('Semua RSVP sudah tercatat di Google Spreadsheet.');
                }
              }}
              disabled={syncing || loadingCloud}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#7D3B4B] hover:bg-[#B93753]/10 hover:text-[#B93753] disabled:opacity-50"
              aria-label="Sinkronkan RSVP ke Google Sheets"
              title="Sinkronkan ke Google Sheets"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-[#C99D47]/35 bg-white/85 px-2 py-2">
            <p className="font-display text-base font-semibold text-[#3E6247]">{attendingCount}</p>
            <p className="font-editorial text-[10px] text-[#7D3B4B]">Hadir</p>
          </div>
          <div className="rounded-xl border border-[#C99D47]/35 bg-white/85 px-2 py-2">
            <p className="font-display text-base font-semibold text-[#B93753]">{totalGuests}</p>
            <p className="font-editorial text-[10px] text-[#7D3B4B]">Total Tamu</p>
          </div>
          <div className="rounded-xl border border-[#C99D47]/35 bg-white/85 px-2 py-2">
            <p className="font-display text-base font-semibold text-[#7D3B4B]">{absentCount}</p>
            <p className="font-editorial text-[10px] text-[#7D3B4B]">Berhalangan</p>
          </div>
        </div>

        {loadingCloud ? (
          <div className="space-y-2">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-14 animate-pulse rounded-xl border border-[#C99D47]/25 bg-white/60"
              />
            ))}
          </div>
        ) : activeEntries.length > 0 ? (
          <>
            <button
              type="button"
              onClick={() => exportRsvpCsv(activeEntries)}
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#C99D47]/55 bg-white px-3 py-1.5 font-display text-[10.5px] font-semibold tracking-[0.1em] text-[#B93753] uppercase hover:bg-[#F5E1E6]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Unduh CSV / Excel</span>
            </button>

            <div className="max-h-60 space-y-2 overflow-y-auto pr-0.5">
              {activeEntries.map((entry, idx) => {
                const cloud = 'id' in entry ? (entry as CloudRsvpEntry) : null;
                return (
                  <div
                    key={cloud ? cloud.id : `${entry.timestamp}-${entry.fullName}-${idx}`}
                    className="rounded-xl border border-[#C99D47]/30 bg-white/90 p-2.5 text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-editorial text-xs font-semibold text-[#4A1B27]">
                        {entry.fullName}
                      </p>
                      <div className="flex shrink-0 items-center gap-1">
                        <span
                          className={`rounded-full px-2 py-0.5 font-display text-[9.5px] font-semibold tracking-[0.06em] uppercase ${
                            entry.status === 'Hadir'
                              ? 'bg-[#3E6247]/12 text-[#3E6247]'
                              : 'bg-[#7D3B4B]/12 text-[#7D3B4B]'
                          }`}
                        >
                          {entry.status === 'Hadir' ? `Hadir · ${entry.guestCount}` : 'Tidak Hadir'}
                        </span>
                        {cloud && isVerifiedHost && (
                          <button
                            type="button"
                            onClick={() => setConfirmAction({ type: 'delete-entry', entry: cloud })}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#7D3B4B]/70 hover:bg-[#B93753]/10 hover:text-[#B93753]"
                            aria-label={`Hapus RSVP ${entry.fullName}`}
                            title="Hapus"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    {entry.message && (
                      <p className="mt-1 font-editorial text-[11.5px] italic text-[#5F4048]">
                        “{entry.message}”
                      </p>
                    )}
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p className="font-editorial text-[10px] text-[#7D3B4B]/75">
                        {entry.timestamp}
                      </p>
                      {cloud && (
                        <span
                          className={`font-editorial text-[10px] font-medium ${
                            cloud.syncedToSheet ? 'text-[#3E6247]' : 'text-[#A06B1C]'
                          }`}
                        >
                          {cloud.syncedToSheet ? '✓ Masuk Sheet' : 'Menunggu sync'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-[#C99D47]/45 bg-white/50 p-4 text-center font-editorial text-xs text-[#7D3B4B]">
            Belum ada konfirmasi RSVP yang tercatat.
          </div>
        )}
      </div>
    </div>
  );
};
