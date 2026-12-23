import type { AttendanceStatus, RsvpEntry } from './rsvpStore';

export const RSVP_SHEET_HEADERS = [
  'Waktu Konfirmasi',
  'Nama Lengkap',
  'Status Kehadiran',
  'Jumlah Hadir',
  'Ucapan & Doa',
];

export class SheetsApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'SheetsApiError';
    this.status = status;
  }
}

export interface SpreadsheetMeta {
  spreadsheetId: string;
  title: string;
  sheetTitle: string;
}

export function extractSpreadsheetId(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const match = /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/.exec(trimmed);
  if (match?.[1]) return match[1];
  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) return trimmed;
  return '';
}

export function buildSpreadsheetUrl(spreadsheetId: string): string {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  return cleanId ? `https://docs.google.com/spreadsheets/d/${cleanId}/edit` : '';
}

function escapeSheetTitle(sheetTitle: string): string {
  const safe = sheetTitle.replace(/'/g, "''");
  return `'${safe}'`;
}

async function parseError(res: Response): Promise<SheetsApiError> {
  let msg = `Permintaan ke Google Sheets gagal (${res.status}).`;
  try {
    const body = (await res.json()) as { error?: { message?: string } };
    if (body?.error?.message) {
      msg = body.error.message;
    }
  } catch {
    // Keep fallback message
  }
  return new SheetsApiError(msg, res.status);
}

/**
 * Fetch spreadsheet title and first real sheet tab name (never assumes "Sheet1").
 */
export async function getSpreadsheetMeta(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMeta> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  if (!cleanId) {
    throw new SheetsApiError('Link atau ID Google Spreadsheet tidak valid.', 400);
  }
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cleanId)}?fields=spreadsheetId,properties.title,sheets(properties(title,index))`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw await parseError(res);

  const data = (await res.json()) as {
    spreadsheetId?: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string; index?: number } }>;
  };

  const sortedSheets = [...(data.sheets || [])].sort(
    (a, b) => (a.properties?.index ?? 0) - (b.properties?.index ?? 0)
  );
  const firstTitle = sortedSheets[0]?.properties?.title;
  if (!firstTitle) {
    throw new SheetsApiError('Spreadsheet tidak memiliki tab yang dapat dibaca.', 400);
  }

  return {
    spreadsheetId: data.spreadsheetId || cleanId,
    title: data.properties?.title || 'Google Spreadsheet',
    sheetTitle: firstTitle,
  };
}

/**
 * Create a new RSVP Google Spreadsheet with pre-filled header row.
 */
export async function createRsvpSpreadsheet(
  accessToken: string,
  title = 'RSVP Intimate Sangjit Vilda & Bryan'
): Promise<SpreadsheetMeta> {
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        {
          properties: {
            title: 'RSVP',
            gridProperties: { frozenRowCount: 1 },
          },
        },
      ],
    }),
  });
  if (!createRes.ok) throw await parseError(createRes);

  const created = (await createRes.json()) as {
    spreadsheetId: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  };

  const spreadsheetId = created.spreadsheetId;
  const sheetTitle = created.sheets?.[0]?.properties?.title || 'RSVP';

  await writeHeaderRow(accessToken, spreadsheetId, sheetTitle);

  return {
    spreadsheetId,
    title: created.properties?.title || title,
    sheetTitle,
  };
}

async function writeHeaderRow(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string
): Promise<void> {
  const range = encodeURIComponent(`${escapeSheetTitle(sheetTitle)}!A1:E1`);
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [RSVP_SHEET_HEADERS] }),
    }
  );
  if (!res.ok) throw await parseError(res);
}

/**
 * Fetch all RSVP rows from the first sheet tab (skips header row).
 */
export async function fetchRsvpRows(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string
): Promise<RsvpEntry[]> {
  const range = encodeURIComponent(`${escapeSheetTitle(sheetTitle)}!A1:E500`);
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) throw await parseError(res);

  const data = (await res.json()) as { values?: string[][] };
  const rows = data.values || [];
  if (rows.length <= 1) return [];

  const entries: RsvpEntry[] = [];
  for (let i = rows.length - 1; i >= 1; i--) {
    const r = rows[i] || [];
    const name = String(r[1] || '').trim();
    if (!name) continue;
    const rawStatus = String(r[2] || '').toLowerCase();
    const status: AttendanceStatus = rawStatus.includes('tidak') ? 'Tidak Hadir' : 'Hadir';
    entries.push({
      timestamp: String(r[0] || ''),
      fullName: name,
      status,
      guestCount: status === 'Hadir' ? Number(r[3]) || 1 : 0,
      message: String(r[4] || ''),
    });
  }
  return entries;
}

/**
 * Ensure row 1 has RSVP headers if empty, then append rows.
 */
export async function appendRsvpRows(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  entries: RsvpEntry[]
): Promise<void> {
  if (entries.length === 0) return;

  const checkRange = encodeURIComponent(`${escapeSheetTitle(sheetTitle)}!A1:E1`);
  const checkRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${checkRange}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!checkRes.ok) throw await parseError(checkRes);

  const checkData = (await checkRes.json()) as { values?: string[][] };
  const hasHeader = Boolean(checkData.values?.[0]?.some((cell) => String(cell).trim().length > 0));
  if (!hasHeader) {
    await writeHeaderRow(accessToken, spreadsheetId, sheetTitle);
  }

  const appendRange = encodeURIComponent(`${escapeSheetTitle(sheetTitle)}!A:E`);
  const values = entries.map((e) => [
    e.timestamp,
    e.fullName,
    e.status,
    e.guestCount,
    e.message,
  ]);

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${appendRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    }
  );
  if (!res.ok) throw await parseError(res);
}
