import type { RsvpEntry } from './rsvpStore';

// Synced verbatim with firebase-blueprint.json & firestore.rules
export const APPS_SCRIPT_MAX_URL = 300;
export const APPS_SCRIPT_URL_REGEX =
  /^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/;

export function normalizeAppsScriptUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // Strip any query string/hash pasted accidentally after /exec
  return trimmed.split(/[?#]/)[0].trim();
}

export function isValidAppsScriptUrl(raw: string): boolean {
  const clean = normalizeAppsScriptUrl(raw);
  if (!clean) return false;
  return clean.length <= APPS_SCRIPT_MAX_URL && APPS_SCRIPT_URL_REGEX.test(clean);
}

/**
 * Send an RSVP entry straight to a deployed Google Apps Script Web App (/exec).
 * Uses text/plain + no-cors so browsers send the JSON body to doPost(e) without a CORS preflight block.
 */
export async function sendRsvpViaAppsScript(
  scriptUrl: string,
  entry: RsvpEntry
): Promise<boolean> {
  const cleanUrl = normalizeAppsScriptUrl(scriptUrl);
  if (!isValidAppsScriptUrl(cleanUrl)) return false;

  try {
    await fetch(cleanUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        timestamp: entry.timestamp,
        fullName: entry.fullName,
        status: entry.status,
        guestCount: entry.guestCount,
        message: entry.message,
      }),
    });
    return true;
  } catch {
    return false;
  }
}
