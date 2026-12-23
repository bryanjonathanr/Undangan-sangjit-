export type BackgroundMode = 'preset' | 'solid' | 'gradient' | 'image';
export type GradientDirection = '180deg' | '135deg' | '90deg' | 'radial';
export type FontPresetId = 'royal' | 'romantic' | 'editorial' | 'modern';
export type ImageFit = 'full' | 'stretch' | 'cover' | 'contain';

export interface DesignConfig {
  presetId: string;
  bgMode: BackgroundMode;
  bgColor: string;
  bgColor2: string;
  bgGradientDir: GradientDirection;
  bgImage: string; // URL, local asset path, or compressed data:image/jpeg;base64,...
  bgImageFit: ImageFit;
  bgOverlayColor: string;
  bgOverlayOpacity: number; // 0 to 0.9
  bgBlur: number; // 0 to 16 px
  bgApplyCover: boolean;
  bgApplyOpening: boolean;
  bgApplyCouple: boolean;
  bgApplyDetail: boolean;
  bgApplyCountdown: boolean;
  bgApplyInfo: boolean;
  bgApplyRsvp: boolean;
  bgApplyClosing: boolean;

  accentColor: string; // primary pinkish red / heading
  goldColor: string; // secondary metallic gold
  textColor: string; // body prose
  mutedColor: string; // captions / parents / subtle labels
  outerBgColor: string; // desktop ambient backdrop

  fontPreset: FontPresetId;

  showFrame: boolean;
  showBranches: boolean;
  showLanterns: boolean;
  showPeacocks: boolean;
  showPeonies: boolean;
  showMountains: boolean;
  showPetals: boolean;
  showShimmer: boolean;

  // Front ribbon cover customization
  showRibbonCover: boolean;
  ribbonColor: string; // empty = follow accentColor
  ribbonTrimColor: string; // empty = follow goldColor
  ribbonCardOpacity: number; // 0 to 0.95
  ribbonBgImage: string; // empty = follow bgImage
  coupleNameSize: number; // px size for "Vilda & Bryan" (16 to 44)
}

export interface InvitationData {
  // Halaman 1: Cover
  coverTitle: string;
  groomShort: string;
  brideShort: string;
  coverIntro: string;
  guestSalutation: string;
  guestNamePlaceholder: string;

  // Halaman 2: Kata Pembuka
  openingHeading: string;
  openingBody: string;

  // Halaman 3: Mempelai
  coupleHeading: string;
  groomFull: string;
  groomParents: string;
  brideFull: string;
  brideParents: string;

  // Halaman 4: Detail Acara
  detailHeading: string;
  eventTitle: string;
  eventDateISO: string; // YYYY-MM-DD
  eventStartTime: string; // HH:mm
  eventEndTime: string; // HH:mm
  eventTimeLabel: string;
  venueName: string;
  mapsUrl: string;
  calendarNote: string;

  // Halaman 5: Hitung Mundur
  countdownHeading: string;
  countdownSubheading: string;

  // Halaman 6: Informasi Tamu
  infoHeading: string;
  infoBody: string;

  // Halaman 7: RSVP
  rsvpHeading: string;
  rsvpSubheading: string;
  rsvpSheetUrl: string; // private host link to connected Google Spreadsheet

  // Halaman 8: Penutup
  closingHeading: string;
  closingBody: string;
  closingFamilyLabel: string;
  closingFamilyLine1: string;
  closingFamilyLine2: string;
  footerText: string;

  // Musik latar (YouTube / Synth bawaan)
  musicSource: string; // 'youtube' | 'synth'
  youtubeVideoId: string;

  // Cover Depan (Pita pembuka)
  ribbonTitle: string; // empty = follow coverTitle
  ribbonButtonText: string;
  ribbonShowTitleCard: string; // 'true' | 'false'
  ribbonShowSealGlyph: string;

  // Visual & background customization
  design: DesignConfig;
}

export interface ThemePreset {
  id: string;
  label: string;
  swatch: string;
  bgImage?: string;
  patch: Pick<
    DesignConfig,
    | 'bgColor'
    | 'bgColor2'
    | 'bgOverlayColor'
    | 'accentColor'
    | 'goldColor'
    | 'textColor'
    | 'mutedColor'
    | 'outerBgColor'
  >;
}

export const PEACOCK_GARDEN_BG_IMAGE =
  '/src/assets/images/peacock_garden_seamless_1797698726633.jpg';
export const IVORY_ROSE_BG_IMAGE = '/assets/aistudio/Latar_sangjit_8c455650.jpeg';

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'peacock-garden',
    label: 'Peacock Garden',
    swatch:
      'linear-gradient(135deg, #FCFBF7 0%, #FCFBF7 48%, #3E6247 48%, #3E6247 82%, #B59B62 82%, #B59B62 100%)',
    bgImage: PEACOCK_GARDEN_BG_IMAGE,
    patch: {
      bgColor: '#FCFBF7',
      bgColor2: '#E5ECE0',
      bgOverlayColor: '#FCFBF7',
      accentColor: '#3E6247',
      goldColor: '#B59B62',
      textColor: '#2E3A2F',
      mutedColor: '#5F715B',
      outerBgColor: '#DDE3D8',
    },
  },
  {
    id: 'ivory-rose',
    label: 'Ivory Rose',
    swatch:
      'linear-gradient(135deg, #FCF8F2 0%, #FCF8F2 55%, #B93753 55%, #B93753 90%, #C99D47 90%, #C99D47 100%)',
    bgImage: IVORY_ROSE_BG_IMAGE,
    patch: {
      bgColor: '#FCF8F2',
      bgColor2: '#F2CAD4',
      bgOverlayColor: '#FCF8F2',
      accentColor: '#B93753',
      goldColor: '#C99D47',
      textColor: '#4A1B27',
      mutedColor: '#7D3B4B',
      outerBgColor: '#EAC0CB',
    },
  },
  {
    id: 'imperial-red',
    label: 'Imperial Red',
    swatch: 'linear-gradient(135deg, #8F161D 0%, #5B0C12 65%, #E7CB8B 100%)',
    patch: {
      bgColor: '#7A1118',
      bgColor2: '#4A090E',
      bgOverlayColor: '#5B0C12',
      accentColor: '#F2D593',
      goldColor: '#D9AE57',
      textColor: '#FDF2DC',
      mutedColor: '#EBD3A7',
      outerBgColor: '#3D070B',
    },
  },
  {
    id: 'rose-quartz',
    label: 'Rose Quartz',
    swatch: 'linear-gradient(135deg, #FFF5F7 0%, #F4CBD6 60%, #9E3B56 100%)',
    patch: {
      bgColor: '#FFF5F7',
      bgColor2: '#F6D3DD',
      bgOverlayColor: '#FFF5F7',
      accentColor: '#9E3B56',
      goldColor: '#C99562',
      textColor: '#421E2A',
      mutedColor: '#7A4757',
      outerBgColor: '#ECC7D3',
    },
  },
  {
    id: 'jade-garden',
    label: 'Jade Garden',
    swatch: 'linear-gradient(135deg, #F3F8F5 0%, #D5E5DC 60%, #1F5B4F 100%)',
    patch: {
      bgColor: '#F4F8F5',
      bgColor2: '#DDEAE2',
      bgOverlayColor: '#F4F8F5',
      accentColor: '#1E5B4F',
      goldColor: '#C49A4A',
      textColor: '#1E352F',
      mutedColor: '#48685F',
      outerBgColor: '#D4E3DA',
    },
  },
  {
    id: 'champagne-gold',
    label: 'Champagne',
    swatch: 'linear-gradient(135deg, #FCF9F1 0%, #EDE2CA 60%, #8C6825 100%)',
    patch: {
      bgColor: '#FCF9F1',
      bgColor2: '#EFE4CE',
      bgOverlayColor: '#FCF9F1',
      accentColor: '#7C5A1E',
      goldColor: '#C69749',
      textColor: '#382B14',
      mutedColor: '#6E5A38',
      outerBgColor: '#E5D8BF',
    },
  },
  {
    id: 'midnight-gold',
    label: 'Midnight Gold',
    swatch: 'linear-gradient(135deg, #162338 0%, #0D1626 65%, #E7CB8B 100%)',
    patch: {
      bgColor: '#16243A',
      bgColor2: '#0D1625',
      bgOverlayColor: '#0D1625',
      accentColor: '#EED18E',
      goldColor: '#CFA24E',
      textColor: '#F5EFE0',
      mutedColor: '#D6CCB6',
      outerBgColor: '#09101C',
    },
  },
];

export const FONT_PRESETS: Record<
  FontPresetId,
  { label: string; display: string; body: string }
> = {
  royal: {
    label: 'Klasik Royal',
    display: "'Cinzel', Georgia, serif",
    body: "'Lora', Georgia, serif",
  },
  romantic: {
    label: 'Romantis Halus',
    display: "'Cormorant Garamond', Georgia, serif",
    body: "'Lora', Georgia, serif",
  },
  editorial: {
    label: 'Editorial Mewah',
    display: "'Playfair Display', Georgia, serif",
    body: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  modern: {
    label: 'Modern Bersih',
    display: "'Plus Jakarta Sans', system-ui, sans-serif",
    body: "'DM Sans', system-ui, sans-serif",
  },
};

export const DEFAULT_BG_IMAGE = PEACOCK_GARDEN_BG_IMAGE;

export const DEFAULT_DESIGN: DesignConfig = {
  presetId: 'peacock-garden',
  bgMode: 'image',
  bgColor: '#FCFBF7',
  bgColor2: '#E5ECE0',
  bgGradientDir: '180deg',
  bgImage: DEFAULT_BG_IMAGE,
  bgImageFit: 'full',
  bgOverlayColor: '#FCFBF7',
  bgOverlayOpacity: 0.06,
  bgBlur: 0,
  bgApplyCover: true,
  bgApplyOpening: true,
  bgApplyCouple: true,
  bgApplyDetail: true,
  bgApplyCountdown: true,
  bgApplyInfo: true,
  bgApplyRsvp: true,
  bgApplyClosing: true,

  accentColor: '#3E6247',
  goldColor: '#B59B62',
  textColor: '#2E3A2F',
  mutedColor: '#5F715B',
  outerBgColor: '#DDE3D8',

  fontPreset: 'royal',

  // Attached botanical peacock background already includes roses, sage leaves, diamond trellis & peacock
  showFrame: false,
  showBranches: false,
  showLanterns: false,
  showPeacocks: false,
  showPeonies: false,
  showMountains: false,
  showPetals: true,
  showShimmer: true,

  showRibbonCover: true,
  ribbonColor: '',
  ribbonTrimColor: '',
  ribbonCardOpacity: 0.68,
  ribbonBgImage: '',
  coupleNameSize: 26,
};

export const DEFAULT_INVITATION: InvitationData = {
  // Halaman 1: Cover
  coverTitle: 'THE INTIMATE SANGJIT OF',
  groomShort: 'Bryan',
  brideShort: 'Vilda',
  coverIntro:
    'Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara Sangjit kami yang bersifat intimate.',
  guestSalutation: 'Kepada Yth.',
  guestNamePlaceholder: '[Nama Tamu]',

  // Halaman 2: Kata Pembuka
  openingHeading: 'Dengan Penuh Sukacita',
  openingBody:
    'Puji dan syukur atas kasih karunia Tuhan Yang Maha Esa yang telah mempertemukan dan mempersatukan kami dalam ikatan kasih. Dengan penuh rasa syukur, keluarga kami mengundang Bapak/Ibu/Saudara/i untuk turut berbagi kebahagiaan dalam acara Intimate Sangjit kami.',

  // Halaman 3: Mempelai
  coupleHeading: 'Mempelai',
  groomFull: 'Bryan Jonathan',
  groomParents: 'Putra dari Mr. Rudy Ridwan (Oei Keng Liang) & Mrs. Wanytwaty Zebua',
  brideFull: 'Vilda',
  brideParents: 'Putri dari Mr. Phoeng Tet Kioe & Mrs. Johana',

  // Halaman 4: Detail Acara
  detailHeading: 'Detail Acara',
  eventTitle: 'Intimate Sangjit',
  eventDateISO: '2027-01-30',
  eventStartTime: '10:00',
  eventEndTime: '12:00',
  eventTimeLabel: '10.00 – 12.00 WIB',
  venueName: 'Hotel Ayola Palembang',
  mapsUrl: 'https://maps.app.goo.gl/Rb8hzNGeBo1sJey77',
  calendarNote: 'Simpan ke kalender manual',

  // Halaman 5: Hitung Mundur
  countdownHeading: 'Menuju Hari Bahagia',
  countdownSubheading: 'Hitung Mundur ke',

  // Halaman 6: Informasi Tamu
  infoHeading: 'Informasi Tamu',
  infoBody:
    'Acara ini bersifat intimate dengan jumlah tamu terbatas. Satu undangan berlaku untuk maksimal 2 (dua) orang. Mohon konfirmasi kehadiran melalui form di bawah.',

  // Halaman 7: RSVP
  rsvpHeading: 'Konfirmasi Kehadiran (RSVP)',
  rsvpSubheading: 'Mohon mengisi konfirmasi kehadiran Anda melalui formulir di bawah ini.',
  rsvpSheetUrl: '',

  // Halaman 8: Penutup
  closingHeading: 'Terima Kasih',
  closingBody:
    'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu pada hari bahagia kami.',
  closingFamilyLabel: 'Beserta Keluarga Besar',
  closingFamilyLine1: 'Mr. Phoeng Tet Kioe & Mrs. Johana',
  closingFamilyLine2: 'Mr. Rudy Ridwan (Oei Keng Liang) & Mrs. Wanytwaty Zebua',
  footerText: 'Dengan kasih dan syukur',

  // Musik latar tetap: You dian tian (有点甜) FingerStyle
  musicSource: 'youtube',
  youtubeVideoId: 'AAevz83jmaY',

  // Cover Depan (Pita pembuka saja — tanpa nama maupun teks lain)
  ribbonTitle: '',
  ribbonButtonText: '',
  ribbonShowTitleCard: 'false',
  ribbonShowSealGlyph: '囍',

  design: { ...DEFAULT_DESIGN },
};

const STORAGE_KEY = 'sangjit_bryan_vilda_invitation_v4';

const DAYS_EN = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const DAYS_EN_TITLE = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_EN_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];
const MONTHS_EN_TITLE = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const MONTHS_ID_LONG = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatInvitationDate(isoDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate || '');
  const year = match ? parseInt(match[1], 10) : 2027;
  const monthIdx = match ? Math.min(11, Math.max(0, parseInt(match[2], 10) - 1)) : 0;
  const day = match ? Math.min(31, Math.max(1, parseInt(match[3], 10))) : 30;

  const dateObj = new Date(year, monthIdx, day);
  const dow = dateObj.getDay();
  const dayNum = String(day).padStart(2, '0');

  return {
    dayEnUpper: DAYS_EN[dow],
    dayEnTitle: DAYS_EN_TITLE[dow],
    dayId: DAYS_ID[dow],
    dayNum,
    monthEnUpper: MONTHS_EN_SHORT[monthIdx],
    monthEnTitle: MONTHS_EN_TITLE[monthIdx],
    monthIdLong: MONTHS_ID_LONG[monthIdx],
    year: String(year),
    coverDateLabel: `${dayNum} ${MONTHS_EN_TITLE[monthIdx]} ${year}`,
    fullIdDate: `${DAYS_ID[dow]}, ${day} ${MONTHS_ID_LONG[monthIdx]} ${year}`,
    footerDate: `${day} ${MONTHS_ID_LONG[monthIdx]} ${year}`,
  };
}

export function buildTargetTimestampISO(isoDate: string, timeHHMM: string): string {
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(isoDate) ? isoDate : '2027-01-30';
  const validTime = /^\d{2}:\d{2}$/.test(timeHHMM) ? timeHHMM : '10:00';
  return `${validDate}T${validTime}:00+07:00`;
}

export function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function sanitizeImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(trimmed)) return trimmed;
  if (/^(javascript|vbscript):/i.test(trimmed)) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return trimmed;
  return '';
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '').trim();
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }
  return null;
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return `rgba(252, 248, 242, ${alpha})`;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Math.min(1, Math.max(0, alpha))})`;
}

export function isDarkColor(hex: string): boolean {
  const rgb = hexToRgb(hex);
  if (!rgb) return false;
  const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return lum < 0.45;
}

function decodeDataBase64(encoded: string): Partial<InvitationData> | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed === 'object') {
      return parsed as Partial<InvitationData>;
    }
    return null;
  } catch {
    return null;
  }
}

export function mergeDesignSafe(src: Partial<DesignConfig> | null | undefined): DesignConfig {
  const mergedDesign: DesignConfig = { ...DEFAULT_DESIGN };
  if (src && typeof src === 'object') {
    (Object.keys(DEFAULT_DESIGN) as Array<keyof DesignConfig>).forEach((key) => {
      const val = src[key];
      if (typeof val === typeof DEFAULT_DESIGN[key]) {
        (mergedDesign as unknown as Record<string, unknown>)[key] = val;
      }
    });
  }
  return mergedDesign;
}

function normalizeBrideFirstText(value: string): string {
  return value.replace(/\bBryan(\s*(?:&|dan|and)\s*)Vilda\b/gi, 'Vilda$1Bryan');
}

function enforceBrideFirstOrder(data: InvitationData): InvitationData {
  // Normalize short names if older saved data had Bryan in brideShort and Vilda in groomShort
  const bs = data.brideShort.trim().toLowerCase();
  const gs = data.groomShort.trim().toLowerCase();
  if (bs === 'bryan' && gs === 'vilda') {
    const tmp = data.brideShort;
    data.brideShort = data.groomShort;
    data.groomShort = tmp;
  }

  // Normalize full names and parents if older saved data had Bryan in brideFull and Vilda in groomFull
  const bf = data.brideFull.trim().toLowerCase();
  const gf = data.groomFull.trim().toLowerCase();
  if (bf.includes('bryan') && gf.includes('vilda')) {
    const tmpFull = data.brideFull;
    data.brideFull = data.groomFull;
    data.groomFull = tmpFull;

    const tmpParents = data.brideParents;
    data.brideParents = data.groomParents;
    data.groomParents = tmpParents;
  } else {
    const bp = data.brideParents.toLowerCase();
    const gp = data.groomParents.toLowerCase();
    if (
      (bp.includes('rudy') || bp.includes('wanytwaty')) &&
      (gp.includes('phoeng') || gp.includes('johana'))
    ) {
      const tmpParents = data.brideParents;
      data.brideParents = data.groomParents;
      data.groomParents = tmpParents;
    }
  }

  // Normalize closing family lines so Vilda's parents always appear first
  const l1 = data.closingFamilyLine1.toLowerCase();
  const l2 = data.closingFamilyLine2.toLowerCase();
  if (
    (l1.includes('rudy') || l1.includes('wanytwaty')) &&
    (l2.includes('phoeng') || l2.includes('johana'))
  ) {
    const tmpLine = data.closingFamilyLine1;
    data.closingFamilyLine1 = data.closingFamilyLine2;
    data.closingFamilyLine2 = tmpLine;
  }

  // Normalize any free-text mentions like "Bryan & Vilda"
  data.coverTitle = normalizeBrideFirstText(data.coverTitle);
  data.ribbonTitle = normalizeBrideFirstText(data.ribbonTitle);
  data.coverIntro = normalizeBrideFirstText(data.coverIntro);
  data.openingBody = normalizeBrideFirstText(data.openingBody);
  data.infoBody = normalizeBrideFirstText(data.infoBody);
  data.rsvpSubheading = normalizeBrideFirstText(data.rsvpSubheading);
  data.closingBody = normalizeBrideFirstText(data.closingBody);
  data.footerText = normalizeBrideFirstText(data.footerText);

  return data;
}

export function mergeInvitationSafe(partial: Partial<InvitationData> | null): InvitationData {
  if (!partial) {
    return { ...DEFAULT_INVITATION, design: { ...DEFAULT_DESIGN } };
  }
  const mergedDesign = mergeDesignSafe(partial.design);
  const merged: InvitationData = { ...DEFAULT_INVITATION, design: mergedDesign };
  (Object.keys(DEFAULT_INVITATION) as Array<keyof InvitationData>).forEach((key) => {
    if (key === 'design') return;
    const val = partial[key];
    if (typeof val === 'string') {
      (merged as unknown as Record<string, unknown>)[key] = val;
    }
  });
  // Enforce the single fixed background song regardless of older cached values
  merged.musicSource = 'youtube';
  merged.youtubeVideoId = DEFAULT_INVITATION.youtubeVideoId;
  return enforceBrideFirstOrder(merged);
}

export function getGuestNameFromUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const candidate = params.get('to') || params.get('tamu') || '';
    return candidate.trim().slice(0, 80);
  } catch {
    return '';
  }
}

function buildInvitationDiff(data: InvitationData): Partial<InvitationData> {
  const diff: Record<string, unknown> = {};
  (Object.keys(DEFAULT_INVITATION) as Array<keyof InvitationData>).forEach((key) => {
    if (
      key === 'design' ||
      key === 'musicSource' ||
      key === 'youtubeVideoId' ||
      key === 'rsvpSheetUrl'
    ) {
      return;
    }
    if (data[key] !== DEFAULT_INVITATION[key]) {
      diff[key] = data[key];
    }
  });

  const designDiff: Record<string, unknown> = {};
  (Object.keys(DEFAULT_DESIGN) as Array<keyof DesignConfig>).forEach((key) => {
    let val = data.design[key];
    if ((key === 'bgImage' || key === 'ribbonBgImage') && typeof val === 'string' && val.startsWith('data:')) {
      val = key === 'bgImage' ? DEFAULT_BG_IMAGE : '';
    }
    if (val !== DEFAULT_DESIGN[key]) {
      designDiff[key] = val;
    }
  });

  if (Object.keys(designDiff).length > 0) {
    diff.design = designDiff;
  }
  return diff as Partial<InvitationData>;
}

function encodeDiffBase64(diff: Partial<InvitationData>): string {
  const json = JSON.stringify(diff);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function isDevPreviewHost(): boolean {
  try {
    const host = window.location.hostname.toLowerCase();
    return host.startsWith('ais-dev-') || host === 'localhost' || host === '127.0.0.1';
  } catch {
    return false;
  }
}

export function loadInitialInvitation(): { data: InvitationData; isGuestMode: boolean } {
  try {
    const hash = window.location.hash || '';
    const params = new URLSearchParams(window.location.search);
    const forceGuest =
      params.has('tamu') ||
      params.has('guest') ||
      params.get('g') === '1' ||
      hash === '#tamu' ||
      hash === '#guest' ||
      hash === '#g';
    const forceEdit =
      params.has('edit') ||
      params.has('admin') ||
      params.get('mode') === 'edit' ||
      hash === '#edit';

    if (hash.startsWith('#g=')) {
      const decoded = decodeDataBase64(hash.slice(3));
      if (decoded) {
        return { data: mergeInvitationSafe(decoded), isGuestMode: true };
      }
      return {
        data: { ...DEFAULT_INVITATION, design: { ...DEFAULT_DESIGN } },
        isGuestMode: true,
      };
    }
    if (hash.startsWith('#u=')) {
      const decoded = decodeDataBase64(hash.slice(3));
      if (decoded) {
        return { data: mergeInvitationSafe(decoded), isGuestMode: false };
      }
    }

    const defaultGuestMode = forceGuest ? true : forceEdit ? false : !isDevPreviewHost();

    const rawV4 = window.localStorage.getItem(STORAGE_KEY);
    if (rawV4) {
      const parsed = JSON.parse(rawV4) as Partial<InvitationData>;
      const merged = mergeInvitationSafe(parsed);
      const THEME_FLAG = 'sangjit_theme_peacock_garden_applied_v1';
      if (!window.localStorage.getItem(THEME_FLAG)) {
        // Apply only the new background & matching botanical theme while keeping ALL user data intact
        merged.design = { ...DEFAULT_DESIGN };
        try {
          window.localStorage.setItem(THEME_FLAG, '1');
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // Ignore storage errors
        }
      }
      const BRIDE_FIRST_FLAG = 'sangjit_bride_first_family_v3';
      if (!window.localStorage.getItem(BRIDE_FIRST_FLAG)) {
        enforceBrideFirstOrder(merged);
        try {
          window.localStorage.setItem(BRIDE_FIRST_FLAG, '1');
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // Ignore storage errors
        }
      }
      const RIBBON_ONLY_FLAG = 'sangjit_ribbon_only_cover_v1';
      if (!window.localStorage.getItem(RIBBON_ONLY_FLAG)) {
        merged.ribbonShowTitleCard = 'false';
        merged.ribbonButtonText = '';
        try {
          window.localStorage.setItem(RIBBON_ONLY_FLAG, '1');
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // Ignore storage errors
        }
      }
      const COVER_INTRO_FLAG = 'sangjit_cover_intro_trimmed_v1';
      if (!window.localStorage.getItem(COVER_INTRO_FLAG)) {
        merged.coverIntro = merged.coverIntro
          .replace(
            /\s*Mengingat jumlah tamu terbatas,\s*satu undangan ini berlaku untuk maksimal 2\s*\(dua\)\s*orang\.?/gi,
            ''
          )
          .trim();
        try {
          window.localStorage.setItem(COVER_INTRO_FLAG, '1');
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // Ignore storage errors
        }
      }
      return { data: merged, isGuestMode: defaultGuestMode };
    }

    return {
      data: { ...DEFAULT_INVITATION, design: { ...DEFAULT_DESIGN } },
      isGuestMode: defaultGuestMode,
    };
  } catch {
    // Fallback cleanly to defaults
  }
  return {
    data: { ...DEFAULT_INVITATION, design: { ...DEFAULT_DESIGN } },
    isGuestMode: !isDevPreviewHost(),
  };
}

export function saveInvitationLocal(data: InvitationData): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearInvitationLocal() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem('sangjit_bryan_vilda_invitation_v3');
    window.localStorage.removeItem('sangjit_bryan_vilda_invitation_v2');
    window.localStorage.removeItem('sangjit_bryan_vilda_invitation_v1');
  } catch {
    // Ignore storage errors
  }
}

export const PUBLIC_GUEST_URL =
  'https://ais-pre-6sr47m2ra7fojfcvq2u3ym-23311214951.asia-northeast1.run.app';

export function buildShortGuestUrl(guestName?: string): string {
  const cleanGuest = guestName?.trim();
  if (!cleanGuest) return PUBLIC_GUEST_URL;
  const url = new URL(PUBLIC_GUEST_URL);
  url.searchParams.set('to', cleanGuest);
  return url.toString();
}

export function buildShortEditUrl(): string {
  return `${PUBLIC_GUEST_URL}?edit`;
}

export function buildShareUrl(
  data: InvitationData,
  guestMode: boolean,
  guestName?: string
): string {
  const url = new URL(PUBLIC_GUEST_URL);
  const cleanGuest = guestName?.trim();
  if (cleanGuest) {
    url.searchParams.set('to', cleanGuest);
  }
  const diff = buildInvitationDiff(data);
  const hasChanges = Object.keys(diff).length > 0;

  if (guestMode) {
    if (!hasChanges) {
      return url.toString();
    }
    return `${url.toString()}#g=${encodeDiffBase64(diff)}`;
  }

  if (!hasChanges) {
    return `${url.toString()}?edit`;
  }
  return `${url.toString()}#u=${encodeDiffBase64(diff)}`;
}

export function compressImageFile(file: File, maxDim = 1440, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser tidak mendukung pemrosesan gambar.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
