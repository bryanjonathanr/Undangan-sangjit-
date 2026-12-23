export type AttendanceStatus = 'Hadir' | 'Tidak Hadir';

export interface RsvpEntry {
  timestamp: string;
  fullName: string;
  status: AttendanceStatus;
  guestCount: number; // 0 when Tidak Hadir, 1 or 2 when Hadir
  message: string;
}

const LOCAL_RSVP_KEY = 'sangjit_bryan_vilda_rsvp_submitted_v1';
const RSVP_HEADERS = [
  'Waktu Konfirmasi',
  'Nama Lengkap',
  'Status Kehadiran',
  'Jumlah Hadir',
  'Ucapan & Doa',
];

export function loadLocalRsvps(): RsvpEntry[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_RSVP_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RsvpEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalRsvp(entry: RsvpEntry): RsvpEntry[] {
  const next = [entry, ...loadLocalRsvps()].slice(0, 200);
  try {
    window.localStorage.setItem(LOCAL_RSVP_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function clearLocalRsvps(): void {
  try {
    window.localStorage.removeItem(LOCAL_RSVP_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function exportRsvpCsv(
  entries: RsvpEntry[],
  filename = 'rsvp-sangjit-vilda-bryan.csv'
): void {
  const esc = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const lines = [
    RSVP_HEADERS.map(esc).join(','),
    ...entries.map((e) =>
      [e.timestamp, e.fullName, e.status, e.guestCount, e.message].map(esc).join(',')
    ),
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
