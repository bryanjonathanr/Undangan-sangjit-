import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Loader2,
  Send,
  Users,
} from 'lucide-react';
import { sendRsvpViaAppsScript } from '../lib/appsScript';
import { getAccessToken } from '../lib/googleAuth';
import {
  appendRsvpRows,
  extractSpreadsheetId,
  getSpreadsheetMeta,
} from '../lib/googleSheets';
import {
  loadPublicAppsScriptUrl,
  markRsvpSyncedToSheet,
  RSVP_MAX_MESSAGE,
  RSVP_MAX_NAME,
  sanitizeRsvpInput,
  submitGuestRsvpCloud,
} from '../lib/rsvpCloudStore';
import {
  saveLocalRsvp,
  type AttendanceStatus,
  type RsvpEntry,
} from '../lib/rsvpStore';
import { hexWithAlpha } from '../types/invitation';

interface RsvpSectionProps {
  heading: string;
  subheading: string;
  defaultGuestName?: string;
  sheetUrl?: string;
  accentColor: string;
  goldColor: string;
  textColor: string;
  mutedColor: string;
  bgColor: string;
  darkTheme: boolean;
}

function formatNowWib(): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Jakarta',
    }).format(new Date());
  } catch {
    return new Date().toLocaleString('id-ID');
  }
}

export const RsvpSection: React.FC<RsvpSectionProps> = ({
  heading,
  subheading,
  defaultGuestName = '',
  sheetUrl = '',
  accentColor,
  goldColor,
  textColor,
  mutedColor,
  bgColor,
  darkTheme,
}) => {
  const [fullName, setFullName] = useState(
    defaultGuestName && defaultGuestName !== '[Nama Tamu]' ? defaultGuestName : ''
  );
  const [status, setStatus] = useState<AttendanceStatus>('Hadir');
  const [guestCount, setGuestCount] = useState<1 | 2>(2);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim().slice(0, RSVP_MAX_NAME);
    if (!cleanName) {
      setSubmitError('Mohon isi Nama Lengkap terlebih dahulu.');
      return;
    }

    setSubmitError(null);
    setSubmitSuccess(null);
    setSubmitting(true);

    const entry: RsvpEntry = sanitizeRsvpInput({
      timestamp: formatNowWib(),
      fullName: cleanName,
      status,
      guestCount: status === 'Hadir' ? guestCount : 0,
      message: message.trim(),
    });

    try {
      // 1. Always save locally on guest device as instant backup
      saveLocalRsvp(entry);

      // 2. Always persist to Firestore so host sees ALL guest RSVPs in Edit -> H7 RSVP immediately
      let createdDocId: string | null = null;
      try {
        createdDocId = await submitGuestRsvpCloud(entry);
      } catch {
        setSubmitError('Gagal mengirim ke server RSVP. Periksa koneksi internet lalu coba lagi.');
        setSubmitting(false);
        return;
      }

      // 3. Also send straight to the host's deployed Google Apps Script Web App (/exec), if configured.
      // Works for ALL guests on the short link even without host login.
      const scriptUrl = await loadPublicAppsScriptUrl();
      if (scriptUrl) {
        await sendRsvpViaAppsScript(scriptUrl, entry);
      } else {
        // 4. Fallback: if host is actively signed into Google in this browser with a linked sheet, append directly
        const token = getAccessToken();
        const spreadsheetId = extractSpreadsheetId(sheetUrl);
        if (token && spreadsheetId && createdDocId) {
          try {
            const meta = await getSpreadsheetMeta(token, spreadsheetId);
            await appendRsvpRows(token, meta.spreadsheetId, meta.sheetTitle, [entry]);
            await markRsvpSyncedToSheet(createdDocId);
          } catch {
            // Entry stays safely queued in Firestore with syncedToSheet: false for next sync
          }
        }
      }

      setSubmitSuccess('Terima kasih! Konfirmasi kehadiran Anda telah kami terima.');
      setFullName('');
      setMessage('');
      setStatus('Hadir');
      setGuestCount(2);
    } catch {
      setSubmitError('Gagal menyimpan konfirmasi. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const cardSurface: React.CSSProperties = {
    backgroundColor: hexWithAlpha(darkTheme ? '#182436' : bgColor, darkTheme ? 0.84 : 0.82),
    borderColor: hexWithAlpha(goldColor, 0.62),
  };

  const inputStyle: React.CSSProperties = {
    backgroundColor: darkTheme ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.92)',
    borderColor: hexWithAlpha(goldColor, 0.55),
    color: textColor,
  };

  return (
    <div className="w-full space-y-4">
      <div className="text-center">
        <h2
          className="font-display text-xl font-semibold tracking-[0.14em] uppercase sm:text-[23px]"
          style={{ color: accentColor }}
        >
          {heading}
        </h2>
        <div className="my-3">
          <div className="crimson-rule mx-auto w-28" />
        </div>
        {subheading && (
          <p
            className="font-editorial mx-auto max-w-[34ch] text-[13px] leading-relaxed"
            style={{ color: mutedColor }}
          >
            {subheading}
          </p>
        )}
      </div>

      {/* Clean Guest-Facing RSVP Form — no Google Sheets links or admin controls shown */}
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-[370px] space-y-4 rounded-2xl border p-5 text-left shadow-[0_8px_28px_rgba(74,27,39,0.08)] backdrop-blur-[2px] sm:p-6"
        style={cardSurface}
        noValidate
      >
        <div>
          <label
            htmlFor="rsvp-full-name"
            className="font-display mb-1.5 block text-[10.5px] font-semibold tracking-[0.15em] uppercase"
            style={{ color: accentColor }}
          >
            Nama Lengkap<span className="ml-0.5">*</span>
          </label>
          <input
            id="rsvp-full-name"
            type="text"
            required
            maxLength={RSVP_MAX_NAME}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Masukkan nama lengkap Anda"
            style={inputStyle}
            className="font-editorial min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-sm placeholder:opacity-55 focus:outline-none focus:ring-2"
          />
        </div>

        <div>
          <span
            className="font-display mb-1.5 block text-[10.5px] font-semibold tracking-[0.15em] uppercase"
            style={{ color: accentColor }}
          >
            Status Kehadiran<span className="ml-0.5">*</span>
          </span>
          <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Status Kehadiran">
            {(['Hadir', 'Tidak Hadir'] as AttendanceStatus[]).map((opt) => {
              const selected = status === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setStatus(opt)}
                  className="font-display inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase transition-all active:scale-[0.98]"
                  style={
                    selected
                      ? {
                          backgroundColor: accentColor,
                          borderColor: goldColor,
                          color: darkTheme ? '#24140A' : '#FCF8F2',
                          boxShadow: '0 6px 16px rgba(185,55,83,0.22)',
                        }
                      : {
                          backgroundColor: darkTheme
                            ? 'rgba(255,255,255,0.06)'
                            : 'rgba(255,255,255,0.86)',
                          borderColor: hexWithAlpha(goldColor, 0.55),
                          color: textColor,
                        }
                  }
                >
                  {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`transition-opacity duration-200 ${
            status === 'Hadir' ? 'opacity-100' : 'opacity-45'
          }`}
        >
          <span
            className="font-display mb-1.5 block text-[10.5px] font-semibold tracking-[0.15em] uppercase"
            style={{ color: accentColor }}
          >
            Jumlah yang Hadir<span className="ml-0.5">*</span>
          </span>
          <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Jumlah yang Hadir">
            {([1, 2] as const).map((cnt) => {
              const selected = status === 'Hadir' && guestCount === cnt;
              return (
                <button
                  key={cnt}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={status !== 'Hadir'}
                  onClick={() => setGuestCount(cnt)}
                  className="font-display inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase transition-all active:scale-[0.98] disabled:cursor-not-allowed"
                  style={
                    selected
                      ? {
                          backgroundColor: accentColor,
                          borderColor: goldColor,
                          color: darkTheme ? '#24140A' : '#FCF8F2',
                          boxShadow: '0 6px 16px rgba(185,55,83,0.22)',
                        }
                      : {
                          backgroundColor: darkTheme
                            ? 'rgba(255,255,255,0.06)'
                            : 'rgba(255,255,255,0.86)',
                          borderColor: hexWithAlpha(goldColor, 0.55),
                          color: textColor,
                        }
                  }
                >
                  <Users className="h-3.5 w-3.5 shrink-0" />
                  <span>{cnt} Orang</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="rsvp-message"
            className="font-display mb-1.5 block text-[10.5px] font-semibold tracking-[0.15em] uppercase"
            style={{ color: accentColor }}
          >
            Ucapan &amp; Doa <span className="font-normal opacity-75 normal-case">(opsional)</span>
          </label>
          <textarea
            id="rsvp-message"
            rows={3}
            maxLength={RSVP_MAX_MESSAGE}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tuliskan ucapan hangat atau doa terbaik untuk Vilda & Bryan..."
            style={inputStyle}
            className="font-editorial w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm placeholder:opacity-55 focus:outline-none focus:ring-2"
          />
        </div>

        {submitError && (
          <p className="font-editorial rounded-lg bg-[#B93753]/12 px-3 py-2 text-xs text-[#8F223B]">
            {submitError}
          </p>
        )}

        {submitSuccess && (
          <div className="flex items-start gap-2 rounded-lg border border-[#0E6F7B]/30 bg-[#0E6F7B]/10 px-3 py-2.5 text-xs text-[#0E545E]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="font-editorial leading-relaxed">{submitSuccess}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="font-display inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border px-6 py-2.5 text-[11.5px] font-semibold tracking-[0.18em] uppercase shadow-[0_8px_20px_rgba(185,55,83,0.25)] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-65"
          style={{
            backgroundColor: darkTheme ? goldColor : accentColor,
            borderColor: darkTheme ? '#FFF0C2' : goldColor,
            color: darkTheme ? '#2A120A' : '#FCF8F2',
          }}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Mengirim...</span>
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              <span>Kirim Konfirmasi</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
