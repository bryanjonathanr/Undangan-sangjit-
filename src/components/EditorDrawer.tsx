import React, { useRef, useState } from 'react';
import {
  X,
  Check,
  Copy,
  Download,
  Upload,
  RotateCcw,
  Share2,
  Eye,
  Link2,
  ImagePlus,
  Trash2,
} from 'lucide-react';
import {
  buildShareUrl,
  buildShortEditUrl,
  buildShortGuestUrl,
  compressImageFile,
  DEFAULT_BG_IMAGE,
  DEFAULT_DESIGN,
  FONT_PRESETS,
  mergeInvitationSafe,
  THEME_PRESETS,
  type BackgroundMode,
  type DesignConfig,
  type FontPresetId,
  type GradientDirection,
  type InvitationData,
  type ThemePreset,
} from '../types/invitation';
import { RsvpLocalManager } from './RsvpLocalManager';

type EditorTab =
  | 'cover'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'h7'
  | 'h8'
  | 'desain'
  | 'bagikan';

interface EditorDrawerProps {
  open: boolean;
  data: InvitationData;
  storageWarning: boolean;
  onChange: (next: InvitationData) => void;
  onReset: () => void;
  onClose: () => void;
  onJumpSection: (sectionId: string) => void;
  onPreviewCover: () => void;
}

const TABS: Array<{ id: EditorTab; label: string; section?: string }> = [
  { id: 'cover', label: 'Cover Depan' },
  { id: 'h1', label: 'H1 Cover', section: 'cover' },
  { id: 'h2', label: 'H2 Pembuka', section: 'pembuka' },
  { id: 'h3', label: 'H3 Mempelai', section: 'mempelai' },
  { id: 'h4', label: 'H4 Detail', section: 'detail' },
  { id: 'h5', label: 'H5 Hitung', section: 'countdown' },
  { id: 'h6', label: 'H6 Info', section: 'informasi' },
  { id: 'h7', label: 'H7 RSVP', section: 'rsvp' },
  { id: 'h8', label: 'H8 Penutup', section: 'penutup' },
  { id: 'desain', label: 'Desain' },
  { id: 'bagikan', label: 'Bagikan' },
];

const BG_MODES: Array<{ id: BackgroundMode; label: string }> = [
  { id: 'preset', label: 'Tema' },
  { id: 'solid', label: 'Polos' },
  { id: 'gradient', label: 'Gradasi' },
  { id: 'image', label: 'Foto' },
];

const GRADIENT_DIRS: Array<{ id: GradientDirection; label: string }> = [
  { id: '180deg', label: 'Atas–Bawah' },
  { id: '135deg', label: 'Diagonal' },
  { id: '90deg', label: 'Kiri–Kanan' },
  { id: 'radial', label: 'Radial' },
];

const ORNAMENT_TOGGLES: Array<{ key: keyof DesignConfig; label: string }> = [
  { key: 'showFrame', label: 'Bingkai Ornamen' },
  { key: 'showBranches', label: 'Ranting Bunga Plum' },
  { key: 'showLanterns', label: 'Lampion Berayun' },
  { key: 'showPeacocks', label: 'Sepasang Merak' },
  { key: 'showPeonies', label: 'Taman Peony' },
  { key: 'showMountains', label: 'Pegunungan Berkabut' },
  { key: 'showPetals', label: 'Kelopak & Debu Emas' },
  { key: 'showShimmer', label: 'Kilau Emas Nama' },
];

const PAGE_BG_SCOPES: Array<{
  key:
    | 'bgApplyCover'
    | 'bgApplyOpening'
    | 'bgApplyCouple'
    | 'bgApplyDetail'
    | 'bgApplyCountdown'
    | 'bgApplyInfo'
    | 'bgApplyRsvp'
    | 'bgApplyClosing';
  label: string;
}> = [
  { key: 'bgApplyCover', label: 'H1' },
  { key: 'bgApplyOpening', label: 'H2' },
  { key: 'bgApplyCouple', label: 'H3' },
  { key: 'bgApplyDetail', label: 'H4' },
  { key: 'bgApplyCountdown', label: 'H5' },
  { key: 'bgApplyInfo', label: 'H6' },
  { key: 'bgApplyRsvp', label: 'H7' },
  { key: 'bgApplyClosing', label: 'H8' },
];

export const EditorDrawer: React.FC<EditorDrawerProps> = ({
  open,
  data,
  storageWarning,
  onChange,
  onReset,
  onClose,
  onJumpSection,
  onPreviewCover,
}) => {
  const [tab, setTab] = useState<EditorTab>('cover');
  const [copiedShortGuest, setCopiedShortGuest] = useState(false);
  const [copiedGuest, setCopiedGuest] = useState(false);
  const [copiedEdit, setCopiedEdit] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [coverUploadStatus, setCoverUploadStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);
  const coverBgFileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const { design } = data;

  const updateField = <K extends keyof InvitationData>(
    key: K,
    value: InvitationData[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateDesign = <K extends keyof DesignConfig>(
    key: K,
    value: DesignConfig[K]
  ) => {
    onChange({ ...data, design: { ...design, [key]: value } });
  };

  const applyPreset = (preset: ThemePreset) => {
    onChange({
      ...data,
      design: {
        ...design,
        ...preset.patch,
        presetId: preset.id,
        bgMode: preset.bgImage
          ? 'image'
          : design.bgMode === 'image'
            ? 'image'
            : 'preset',
        bgImage: preset.bgImage ?? design.bgImage,
        bgImageFit: preset.bgImage ? 'full' : design.bgImageFit,
        bgOverlayOpacity:
          preset.id === 'peacock-garden'
            ? 0.06
            : preset.id === 'ivory-rose'
              ? 0.24
              : design.bgOverlayOpacity,
      },
    });
  };

  const handleTabChange = (nextTab: EditorTab, section?: string) => {
    setTab(nextTab);
    setConfirmReset(false);
    setImportStatus(null);
    if (section) onJumpSection(section);
  };

  const copyText = async (text: string, onSuccess: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    onSuccess();
  };

  const handleCopyShortGuestLink = () => {
    copyText(buildShortGuestUrl(), () => {
      setCopiedShortGuest(true);
      window.setTimeout(() => setCopiedShortGuest(false), 2600);
    });
  };

  const handleCopyGuestLink = () => {
    copyText(buildShareUrl(data, true), () => {
      setCopiedGuest(true);
      window.setTimeout(() => setCopiedGuest(false), 2600);
    });
  };

  const handleCopyEditLink = () => {
    copyText(buildShortEditUrl(), () => {
      setCopiedEdit(true);
      window.setTimeout(() => setCopiedEdit(false), 2600);
    });
  };

  const handleUploadBgImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadStatus('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    setUploading(true);
    setUploadStatus(null);
    try {
      const compressed = await compressImageFile(file, 1440, 0.82);
      onChange({
        ...data,
        design: {
          ...design,
          bgMode: 'image',
          bgImage: compressed,
          bgImageFit: 'full',
        },
      });
      setUploadStatus('Foto background berhasil dipasang.');
    } catch (err) {
      setUploadStatus(
        err instanceof Error ? err.message : 'Gagal memuat foto background.'
      );
    } finally {
      setUploading(false);
      if (bgFileInputRef.current) bgFileInputRef.current.value = '';
    }
  };

  const handleUploadCoverBgImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setCoverUploadStatus('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    setUploadingCover(true);
    setCoverUploadStatus(null);
    try {
      const compressed = await compressImageFile(file, 1440, 0.82);
      updateDesign('ribbonBgImage', compressed);
      setCoverUploadStatus('Foto cover depan berhasil dipasang.');
    } catch (err) {
      setCoverUploadStatus(
        err instanceof Error ? err.message : 'Gagal memuat foto cover depan.'
      );
    } finally {
      setUploadingCover(false);
      if (coverBgFileInputRef.current) coverBgFileInputRef.current.value = '';
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `undangan-sangjit-${data.brideShort.toLowerCase()}-${data.groomShort.toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<InvitationData>;
        onChange(mergeInvitationSafe(parsed));
        setImportStatus('Data & desain berhasil dimuat.');
      } catch {
        setImportStatus('File JSON tidak valid. Gunakan file cadangan dari undangan ini.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const isLocalUploadedImage = design.bgImage.startsWith('data:');

  const inputClass =
    'w-full rounded-lg border border-[#C99D47]/45 bg-white/95 px-3 py-2 font-editorial text-sm text-[#4A1B27] placeholder:text-[#7D3B4B]/50 transition-colors focus:border-[#B93753] focus:outline-none focus:ring-2 focus:ring-[#B93753]/15';
  const labelClass =
    'mb-1 block font-display text-[10.5px] font-semibold tracking-[0.14em] text-[#B93753] uppercase';
  const sectionHeadingClass =
    'mb-2.5 font-display text-[11px] font-semibold tracking-[0.16em] text-[#B93753] uppercase';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/35 backdrop-blur-[2px] lg:pointer-events-none lg:items-stretch lg:bg-transparent lg:backdrop-blur-none"
      onClick={onClose}
    >
      <aside
        className="pointer-events-auto flex max-h-[84vh] w-full flex-col rounded-t-3xl border border-[#C99D47]/55 bg-[#FCF8F2] shadow-[0_-16px_48px_rgba(74,27,39,0.28)] lg:h-screen lg:max-h-screen lg:w-[410px] lg:rounded-none lg:border-y-0 lg:border-r-0 lg:border-l lg:shadow-[-16px_0_48px_rgba(74,27,39,0.2)]"
        onClick={(e) => e.stopPropagation()}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        role="dialog"
        aria-label="Edit Undangan 8 Halaman dan Desain"
      >
        <div className="mx-auto mt-2.5 h-1.5 w-11 rounded-full bg-[#C99D47]/40 lg:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#C99D47]/35 px-5 py-3">
          <div>
            <h2 className="font-display text-sm font-semibold tracking-[0.16em] text-[#B93753] uppercase">
              Edit Undangan (8 Hal)
            </h2>
            <p className="font-editorial text-xs text-[#7D3B4B]">
              {storageWarning
                ? 'Ukuran foto cukup besar — unduh JSON untuk cadangan'
                : 'Ubah cover depan, isi, latar, warna, & ornamen'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#7D3B4B] transition-colors hover:bg-[#B93753]/10 hover:text-[#B93753]"
            aria-label="Tutup panel edit"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable 8-page tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-[#C99D47]/25 bg-[#F5E1E6] p-1.5">
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(item.id, item.section)}
                className={`min-h-[38px] shrink-0 rounded-lg px-2.5 py-1.5 font-display text-[10.5px] font-medium tracking-[0.04em] whitespace-nowrap transition-all ${
                  active
                    ? 'bg-white text-[#B93753] shadow-sm'
                    : 'text-[#7D3B4B] hover:text-[#B93753]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {tab === 'cover' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#C99D47]/45 bg-white/85 p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-[11px] font-semibold tracking-[0.12em] text-[#B93753] uppercase">
                      Aktifkan Cover Pita
                    </p>
                    <p className="font-editorial text-[11.5px] text-[#7D3B4B]">
                      Tampilkan cover depan berpita sebelum masuk undangan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateDesign('showRibbonCover', !design.showRibbonCover)}
                    className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                      design.showRibbonCover ? 'bg-[#B93753]' : 'bg-[#C99D47]/40'
                    }`}
                    aria-label="Aktifkan cover depan berpita"
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        design.showRibbonCover ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {design.showRibbonCover && (
                  <button
                    type="button"
                    onClick={onPreviewCover}
                    className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#B93753] px-4 py-2 font-display text-[11px] font-medium tracking-[0.14em] text-[#FCF8F2] transition-opacity hover:opacity-90"
                  >
                    <Eye className="h-4 w-4 text-[#E9CF8D]" />
                    <span>Lihat / Uji Cover Depan</span>
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#C99D47]/35 bg-white/75 px-3.5 py-2.5">
                <span className="font-editorial text-xs font-medium text-[#4A1B27]">
                  Tampilkan kotak judul di cover depan
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      'ribbonShowTitleCard',
                      data.ribbonShowTitleCard === 'false' ? 'true' : 'false'
                    )
                  }
                  className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                    data.ribbonShowTitleCard !== 'false' ? 'bg-[#B93753]' : 'bg-[#C99D47]/40'
                  }`}
                  aria-label="Tampilkan kotak judul di cover depan"
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      data.ribbonShowTitleCard !== 'false' ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div>
                <label className={labelClass} htmlFor="ribbonTitle">
                  Judul Atas Cover Depan
                </label>
                <input
                  id="ribbonTitle"
                  type="text"
                  className={inputClass}
                  value={data.ribbonTitle}
                  placeholder={data.coverTitle}
                  onChange={(e) => updateField('ribbonTitle', e.target.value)}
                />
                <p className="mt-1 font-editorial text-[11px] text-[#7D3B4B]">
                  Kosongkan untuk mengikuti judul Halaman 1.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass} htmlFor="coverBrideShort">
                    Nama Wanita
                  </label>
                  <input
                    id="coverBrideShort"
                    type="text"
                    className={inputClass}
                    value={data.brideShort}
                    onChange={(e) => updateField('brideShort', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="coverGroomShort">
                    Nama Pria
                  </label>
                  <input
                    id="coverGroomShort"
                    type="text"
                    className={inputClass}
                    value={data.groomShort}
                    onChange={(e) => updateField('groomShort', e.target.value)}
                  />
                </div>
              </div>

              <NameSizeControl
                value={design.coupleNameSize || 26}
                label={`Ukuran Nama "${data.brideShort} & ${data.groomShort}"`}
                onChange={(v) => updateDesign('coupleNameSize', v)}
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass} htmlFor="ribbonButtonText">
                    Teks Tombol Buka Pita
                  </label>
                  <input
                    id="ribbonButtonText"
                    type="text"
                    className={inputClass}
                    value={data.ribbonButtonText}
                    onChange={(e) => updateField('ribbonButtonText', e.target.value)}
                    placeholder="Ketuk pita untuk membuka"
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="ribbonShowSealGlyph">
                    Simbol Segel Pita
                  </label>
                  <input
                    id="ribbonShowSealGlyph"
                    type="text"
                    className={inputClass}
                    value={data.ribbonShowSealGlyph}
                    maxLength={4}
                    onChange={(e) => updateField('ribbonShowSealGlyph', e.target.value)}
                    placeholder="囍 atau B&V"
                  />
                </div>
              </div>

              <section className="border-t border-[#C99D47]/25 pt-4">
                <h3 className={sectionHeadingClass}>Warna Pita &amp; Kotak Judul</h3>
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {([
                    { label: 'Ikut Tema', color: '', trim: '' },
                    { label: 'Sage', color: '#3E6247', trim: '#B59B62' },
                    { label: 'Rose', color: '#B93753', trim: '#C99D47' },
                    { label: 'Champagne', color: '#B59B62', trim: '#F4DFAC' },
                    { label: 'Navy', color: '#1E324B', trim: '#D4AF6A' },
                  ] as const).map((sw) => {
                    const selected = design.ribbonColor === sw.color;
                    return (
                      <button
                        key={sw.label}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...data,
                            design: {
                              ...design,
                              ribbonColor: sw.color,
                              ribbonTrimColor: sw.trim,
                            },
                          })
                        }
                        className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-editorial ${
                          selected
                            ? 'border-[#B93753] bg-white font-semibold text-[#B93753]'
                            : 'border-[#C99D47]/40 bg-white/75 text-[#4A1B27]'
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-black/15"
                          style={{ backgroundColor: sw.color || design.accentColor }}
                        />
                        <span>{sw.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <ColorField
                    label="Warna Pita"
                    value={design.ribbonColor || design.accentColor}
                    onChange={(v) => updateDesign('ribbonColor', v)}
                  />
                  <ColorField
                    label="Warna Tepi Emas"
                    value={design.ribbonTrimColor || design.goldColor}
                    onChange={(v) => updateDesign('ribbonTrimColor', v)}
                  />
                </div>

                <div className="mt-3.5">
                  <div className="mb-1 flex items-center justify-between">
                    <span className={labelClass + ' mb-0'}>Kepekatan Kotak Judul</span>
                    <span className="font-editorial tabular-nums text-xs text-[#7D3B4B]">
                      {Math.round(design.ribbonCardOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.95}
                    step={0.05}
                    value={design.ribbonCardOpacity}
                    onChange={(e) =>
                      updateDesign('ribbonCardOpacity', parseFloat(e.target.value))
                    }
                    className="h-1.5 w-full cursor-pointer accent-[#B93753]"
                  />
                </div>
              </section>

              <section className="border-t border-[#C99D47]/25 pt-4">
                <h3 className={sectionHeadingClass}>Foto Khusus Cover Depan (Opsional)</h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => coverBgFileInputRef.current?.click()}
                    disabled={uploadingCover}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#C99D47]/55 bg-white px-3 py-2 font-display text-[11px] font-medium tracking-[0.08em] text-[#B93753] hover:bg-[#F5E1E6] disabled:opacity-60"
                  >
                    <ImagePlus className="h-4 w-4 text-[#C99D47]" />
                    <span>{uploadingCover ? 'Memproses...' : 'Pilih Foto Cover Depan'}</span>
                  </button>
                  {design.ribbonBgImage && (
                    <button
                      type="button"
                      onClick={() => {
                        updateDesign('ribbonBgImage', '');
                        setCoverUploadStatus('Kembali memakai latar utama.');
                      }}
                      className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#C99D47]/50 bg-white px-3 text-[#B93753] hover:bg-[#B93753]/10"
                      aria-label="Hapus foto khusus cover depan"
                      title="Gunakan latar utama"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <input
                  ref={coverBgFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadCoverBgImage}
                  className="hidden"
                />
                {coverUploadStatus && (
                  <p className="mt-1.5 font-editorial text-xs text-[#0E6F7B]">
                    {coverUploadStatus}
                  </p>
                )}
                <p className="mt-1.5 font-editorial text-[11px] text-[#7D3B4B]">
                  Kosongkan agar cover depan memakai gambar latar yang sama dengan halaman dalam.
                </p>
              </section>
            </div>
          )}

          {tab === 'h1' && (
            <div className="space-y-4">
              <div>
                <label className={labelClass} htmlFor="coverTitle">
                  Judul Cover
                </label>
                <input
                  id="coverTitle"
                  type="text"
                  className={inputClass}
                  value={data.coverTitle}
                  onChange={(e) => updateField('coverTitle', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass} htmlFor="brideShort">
                    Nama Wanita
                  </label>
                  <input
                    id="brideShort"
                    type="text"
                    className={inputClass}
                    value={data.brideShort}
                    onChange={(e) => updateField('brideShort', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="groomShort">
                    Nama Pria
                  </label>
                  <input
                    id="groomShort"
                    type="text"
                    className={inputClass}
                    value={data.groomShort}
                    onChange={(e) => updateField('groomShort', e.target.value)}
                  />
                </div>
              </div>
              <NameSizeControl
                value={design.coupleNameSize || 26}
                label={`Ukuran Nama "${data.brideShort} & ${data.groomShort}"`}
                onChange={(v) => updateDesign('coupleNameSize', v)}
              />
              <div>
                <label className={labelClass} htmlFor="coverIntro">
                  Teks Pengantar Undangan
                </label>
                <textarea
                  id="coverIntro"
                  rows={4}
                  className={inputClass}
                  value={data.coverIntro}
                  onChange={(e) => updateField('coverIntro', e.target.value)}
                />
              </div>
            </div>
          )}

          {tab === 'h2' && (
            <div className="space-y-4">
              <div>
                <label className={labelClass} htmlFor="openingHeading">
                  Judul Kata Pembuka
                </label>
                <input
                  id="openingHeading"
                  type="text"
                  className={inputClass}
                  value={data.openingHeading}
                  onChange={(e) => updateField('openingHeading', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="openingBody">
                  Isi Kata Pembuka
                </label>
                <textarea
                  id="openingBody"
                  rows={6}
                  className={inputClass}
                  value={data.openingBody}
                  onChange={(e) => updateField('openingBody', e.target.value)}
                />
              </div>
            </div>
          )}

          {tab === 'h3' && (
            <div className="space-y-4">
              <div>
                <label className={labelClass} htmlFor="coupleHeading">
                  Judul Halaman
                </label>
                <input
                  id="coupleHeading"
                  type="text"
                  className={inputClass}
                  value={data.coupleHeading}
                  onChange={(e) => updateField('coupleHeading', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass} htmlFor="h3BrideShort">
                    Nama Panggilan Wanita
                  </label>
                  <input
                    id="h3BrideShort"
                    type="text"
                    className={inputClass}
                    value={data.brideShort}
                    onChange={(e) => updateField('brideShort', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="h3GroomShort">
                    Nama Panggilan Pria
                  </label>
                  <input
                    id="h3GroomShort"
                    type="text"
                    className={inputClass}
                    value={data.groomShort}
                    onChange={(e) => updateField('groomShort', e.target.value)}
                  />
                </div>
              </div>
              <NameSizeControl
                value={design.coupleNameSize || 26}
                label={`Ukuran Nama "${data.brideShort} & ${data.groomShort}"`}
                onChange={(v) => updateDesign('coupleNameSize', v)}
              />
              <div>
                <label className={labelClass} htmlFor="brideFull">
                  Nama Lengkap Wanita
                </label>
                <input
                  id="brideFull"
                  type="text"
                  className={inputClass}
                  value={data.brideFull}
                  onChange={(e) => updateField('brideFull', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="brideParents">
                  Orang Tua Wanita
                </label>
                <textarea
                  id="brideParents"
                  rows={2}
                  className={inputClass}
                  value={data.brideParents}
                  onChange={(e) => updateField('brideParents', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="groomFull">
                  Nama Lengkap Pria
                </label>
                <input
                  id="groomFull"
                  type="text"
                  className={inputClass}
                  value={data.groomFull}
                  onChange={(e) => updateField('groomFull', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="groomParents">
                  Orang Tua Pria
                </label>
                <textarea
                  id="groomParents"
                  rows={2}
                  className={inputClass}
                  value={data.groomParents}
                  onChange={(e) => updateField('groomParents', e.target.value)}
                />
              </div>
            </div>
          )}

          {tab === 'h4' && (
            <div className="space-y-4">
              <div>
                <label className={labelClass} htmlFor="detailHeading">
                  Judul Halaman
                </label>
                <input
                  id="detailHeading"
                  type="text"
                  className={inputClass}
                  value={data.detailHeading}
                  onChange={(e) => updateField('detailHeading', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="eventTitle">
                  Nama Acara
                </label>
                <input
                  id="eventTitle"
                  type="text"
                  className={inputClass}
                  value={data.eventTitle}
                  onChange={(e) => updateField('eventTitle', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="eventDateISO">
                  Tanggal Acara
                </label>
                <input
                  id="eventDateISO"
                  type="date"
                  className={inputClass}
                  value={data.eventDateISO}
                  onChange={(e) => updateField('eventDateISO', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass} htmlFor="eventStartTime">
                    Jam Mulai
                  </label>
                  <input
                    id="eventStartTime"
                    type="time"
                    className={inputClass}
                    value={data.eventStartTime}
                    onChange={(e) => updateField('eventStartTime', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="eventEndTime">
                    Jam Selesai
                  </label>
                  <input
                    id="eventEndTime"
                    type="time"
                    className={inputClass}
                    value={data.eventEndTime}
                    onChange={(e) => updateField('eventEndTime', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass} htmlFor="eventTimeLabel">
                  Teks Waktu Acara
                </label>
                <input
                  id="eventTimeLabel"
                  type="text"
                  className={inputClass}
                  value={data.eventTimeLabel}
                  onChange={(e) => updateField('eventTimeLabel', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="venueName">
                  Lokasi Acara
                </label>
                <input
                  id="venueName"
                  type="text"
                  className={inputClass}
                  value={data.venueName}
                  onChange={(e) => updateField('venueName', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="mapsUrl">
                  Link Google Maps
                </label>
                <input
                  id="mapsUrl"
                  type="url"
                  className={inputClass}
                  value={data.mapsUrl}
                  onChange={(e) => updateField('mapsUrl', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="calendarNote">
                  Catatan Kalender
                </label>
                <input
                  id="calendarNote"
                  type="text"
                  className={inputClass}
                  value={data.calendarNote}
                  onChange={(e) => updateField('calendarNote', e.target.value)}
                />
              </div>
            </div>
          )}

          {tab === 'h5' && (
            <div className="space-y-4">
              <div>
                <label className={labelClass} htmlFor="countdownHeading">
                  Judul Hitung Mundur
                </label>
                <input
                  id="countdownHeading"
                  type="text"
                  className={inputClass}
                  value={data.countdownHeading}
                  onChange={(e) => updateField('countdownHeading', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="countdownSubheading">
                  Subjudul
                </label>
                <input
                  id="countdownSubheading"
                  type="text"
                  className={inputClass}
                  value={data.countdownSubheading}
                  onChange={(e) => updateField('countdownSubheading', e.target.value)}
                />
              </div>
              <p className="font-editorial text-xs leading-relaxed text-[#7D3B4B]">
                Waktu hitung mundur mengikuti tanggal &amp; jam mulai di tab <strong>H4 Detail</strong>.
              </p>
            </div>
          )}

          {tab === 'h6' && (
            <div className="space-y-4">
              <div>
                <label className={labelClass} htmlFor="infoHeading">
                  Judul Informasi Tamu
                </label>
                <input
                  id="infoHeading"
                  type="text"
                  className={inputClass}
                  value={data.infoHeading}
                  onChange={(e) => updateField('infoHeading', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="infoBody">
                  Isi Informasi Tamu
                </label>
                <textarea
                  id="infoBody"
                  rows={5}
                  className={inputClass}
                  value={data.infoBody}
                  onChange={(e) => updateField('infoBody', e.target.value)}
                />
              </div>
            </div>
          )}

          {tab === 'h7' && (
            <div className="space-y-4">
              <div>
                <label className={labelClass} htmlFor="rsvpHeading">
                  Judul Formulir RSVP
                </label>
                <input
                  id="rsvpHeading"
                  type="text"
                  className={inputClass}
                  value={data.rsvpHeading}
                  onChange={(e) => updateField('rsvpHeading', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="rsvpSubheading">
                  Subjudul RSVP
                </label>
                <textarea
                  id="rsvpSubheading"
                  rows={2}
                  className={inputClass}
                  value={data.rsvpSubheading}
                  onChange={(e) => updateField('rsvpSubheading', e.target.value)}
                />
              </div>
              <RsvpLocalManager
                sheetUrl={data.rsvpSheetUrl}
                onChangeSheetUrl={(url) => updateField('rsvpSheetUrl', url)}
              />
            </div>
          )}

          {tab === 'h8' && (
            <div className="space-y-4">
              <div>
                <label className={labelClass} htmlFor="closingHeading">
                  Judul Penutup
                </label>
                <input
                  id="closingHeading"
                  type="text"
                  className={inputClass}
                  value={data.closingHeading}
                  onChange={(e) => updateField('closingHeading', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="closingBody">
                  Ucapan Terima Kasih
                </label>
                <textarea
                  id="closingBody"
                  rows={4}
                  className={inputClass}
                  value={data.closingBody}
                  onChange={(e) => updateField('closingBody', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="closingFamilyLabel">
                  Label Keluarga Besar
                </label>
                <input
                  id="closingFamilyLabel"
                  type="text"
                  className={inputClass}
                  value={data.closingFamilyLabel}
                  onChange={(e) => updateField('closingFamilyLabel', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="closingFamilyLine1">
                  Keluarga Mempelai Wanita
                </label>
                <input
                  id="closingFamilyLine1"
                  type="text"
                  className={inputClass}
                  value={data.closingFamilyLine1}
                  onChange={(e) => updateField('closingFamilyLine1', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="closingFamilyLine2">
                  Keluarga Mempelai Pria
                </label>
                <input
                  id="closingFamilyLine2"
                  type="text"
                  className={inputClass}
                  value={data.closingFamilyLine2}
                  onChange={(e) => updateField('closingFamilyLine2', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="footerText">
                  Teks Footer Bawah
                </label>
                <input
                  id="footerText"
                  type="text"
                  className={inputClass}
                  value={data.footerText}
                  onChange={(e) => updateField('footerText', e.target.value)}
                />
              </div>
            </div>
          )}

          {tab === 'desain' && (
            <div className="space-y-6">
              <section>
                <h3 className={sectionHeadingClass}>Tema Warna Siap Pakai</h3>
                <div className="grid grid-cols-3 gap-2">
                  {THEME_PRESETS.map((preset) => {
                    const selected = design.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 text-center transition-all ${
                          selected
                            ? 'border-[#B93753] bg-white shadow-sm ring-1 ring-[#B93753]/25'
                            : 'border-[#C99D47]/35 bg-white/65 hover:border-[#B93753]/50'
                        }`}
                      >
                        <span
                          className="h-8 w-full rounded-lg border border-black/10"
                          style={{ background: preset.swatch }}
                        />
                        <span className="font-editorial text-[11px] font-medium whitespace-nowrap text-[#4A1B27]">
                          {preset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="border-t border-[#C99D47]/25 pt-5">
                <h3 className={sectionHeadingClass}>Background / Latar Belakang</h3>
                <div className="mb-3 grid grid-cols-4 gap-1 rounded-lg bg-[#F1DFE4] p-1">
                  {BG_MODES.map((m) => {
                    const active = design.bgMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => updateDesign('bgMode', m.id)}
                        className={`min-h-[34px] rounded-md px-1 font-display text-[11px] font-medium whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-white text-[#B93753] shadow-sm'
                            : 'text-[#7D3B4B] hover:text-[#B93753]'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                {(design.bgMode === 'solid' || design.bgMode === 'gradient') && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <ColorField
                        label={design.bgMode === 'solid' ? 'Warna Latar' : 'Warna Awal'}
                        value={design.bgColor}
                        onChange={(v) => updateDesign('bgColor', v)}
                      />
                      {design.bgMode === 'gradient' && (
                        <ColorField
                          label="Warna Akhir"
                          value={design.bgColor2}
                          onChange={(v) => updateDesign('bgColor2', v)}
                        />
                      )}
                    </div>

                    {design.bgMode === 'gradient' && (
                      <div>
                        <p className={labelClass}>Arah Gradasi</p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {GRADIENT_DIRS.map((dir) => (
                            <button
                              key={dir.id}
                              type="button"
                              onClick={() => updateDesign('bgGradientDir', dir.id)}
                              className={`min-h-[36px] rounded-lg border px-2 font-editorial text-xs transition-colors ${
                                design.bgGradientDir === dir.id
                                  ? 'border-[#B93753] bg-[#B93753]/10 font-semibold text-[#B93753]'
                                  : 'border-[#C99D47]/40 bg-white/80 text-[#4A1B27]'
                              }`}
                            >
                              {dir.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {design.bgMode === 'image' && (
                  <div className="space-y-3.5">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => bgFileInputRef.current?.click()}
                        disabled={uploading}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#B93753] bg-[#B93753] px-3 py-2 font-display text-[11px] font-medium tracking-[0.1em] text-[#FCF8F2] transition-colors hover:opacity-90 disabled:opacity-60"
                      >
                        <ImagePlus className="h-4 w-4 text-[#E9CF8D]" />
                        <span>{uploading ? 'Memproses...' : 'Upload Foto Baru'}</span>
                      </button>

                      {design.bgImage !== DEFAULT_BG_IMAGE && (
                        <button
                          type="button"
                          onClick={() => {
                            updateDesign('bgImage', DEFAULT_BG_IMAGE);
                            setUploadStatus('Latar default dipulihkan.');
                          }}
                          className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#C99D47]/50 bg-white px-3 text-[#7D3B4B] hover:text-[#B93753]"
                          aria-label="Gunakan latar bawaan"
                          title="Gunakan latar bawaan"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                      )}

                      {design.bgImage && (
                        <button
                          type="button"
                          onClick={() => {
                            updateDesign('bgImage', '');
                            setUploadStatus(null);
                          }}
                          className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#C99D47]/50 bg-white px-3 text-[#B93753] hover:bg-[#B93753]/10"
                          aria-label="Hapus foto background"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <input
                      ref={bgFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleUploadBgImage}
                      className="hidden"
                    />

                    {uploadStatus && (
                      <p className="font-editorial text-xs text-[#0E6F7B]">{uploadStatus}</p>
                    )}

                    <div>
                      <label className={labelClass} htmlFor="bgImageUrl">
                        Atau Tempel Link Foto (URL)
                      </label>
                      <input
                        id="bgImageUrl"
                        type="url"
                        className={inputClass}
                        value={isLocalUploadedImage ? '' : design.bgImage}
                        onChange={(e) => updateDesign('bgImage', e.target.value)}
                        placeholder={
                          isLocalUploadedImage
                            ? 'Foto dari perangkat sedang dipakai'
                            : 'https://contoh.com/background.jpg'
                        }
                      />
                    </div>

                    {design.bgImage && (
                      <div
                        className="relative h-32 w-full overflow-hidden rounded-lg border border-[#C99D47]/50"
                        style={{ backgroundColor: design.bgColor }}
                      >
                        <img
                          src={design.bgImage}
                          alt="Pratinjau background"
                          referrerPolicy="no-referrer"
                          className={`h-full w-full ${
                            design.bgImageFit === 'stretch'
                              ? 'object-fill'
                              : design.bgImageFit === 'cover'
                                ? 'object-cover'
                                : 'object-contain'
                          }`}
                          style={{
                            filter: design.bgBlur > 0 ? `blur(${design.bgBlur}px)` : undefined,
                          }}
                        />
                        <div
                          className="absolute inset-0"
                          style={{
                            backgroundColor: design.bgOverlayColor,
                            opacity: design.bgOverlayOpacity,
                          }}
                        />
                      </div>
                    )}

                    <div>
                      <p className={labelClass}>Ukuran Foto per Halaman</p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {([
                          { id: 'full', label: 'Utuh Penuh' },
                          { id: 'stretch', label: 'Regang 100%' },
                          { id: 'cover', label: 'Potong Isi' },
                        ] as const).map((fit) => (
                          <button
                            key={fit.id}
                            type="button"
                            onClick={() => updateDesign('bgImageFit', fit.id)}
                            className={`min-h-[38px] rounded-md border px-1.5 font-editorial text-[11.5px] whitespace-nowrap transition-colors ${
                              design.bgImageFit === fit.id ||
                              (fit.id === 'full' && design.bgImageFit === 'contain')
                                ? 'border-[#B93753] bg-[#B93753]/10 font-semibold text-[#B93753]'
                                : 'border-[#C99D47]/40 bg-white text-[#4A1B27]'
                            }`}
                          >
                            {fit.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <ColorField
                      label="Warna Overlay"
                      value={design.bgOverlayColor}
                      onChange={(v) => updateDesign('bgOverlayColor', v)}
                    />

                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <span className={labelClass + ' mb-0'}>Kepekatan Overlay Ivory</span>
                        <span className="font-editorial tabular-nums text-xs text-[#7D3B4B]">
                          {Math.round(design.bgOverlayOpacity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={0.9}
                        step={0.02}
                        value={design.bgOverlayOpacity}
                        onChange={(e) =>
                          updateDesign('bgOverlayOpacity', parseFloat(e.target.value))
                        }
                        className="h-1.5 w-full cursor-pointer accent-[#B93753]"
                      />
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <span className={labelClass + ' mb-0'}>Blur Background</span>
                        <span className="font-editorial tabular-nums text-xs text-[#7D3B4B]">
                          {design.bgBlur}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={16}
                        step={1}
                        value={design.bgBlur}
                        onChange={(e) =>
                          updateDesign('bgBlur', parseInt(e.target.value, 10))
                        }
                        className="h-1.5 w-full cursor-pointer accent-[#B93753]"
                      />
                    </div>

                    <div>
                      <p className={labelClass}>Tampilkan Latar di Halaman</p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {PAGE_BG_SCOPES.map((scope) => (
                          <label
                            key={scope.key}
                            className={`flex min-h-[34px] cursor-pointer items-center justify-center rounded-lg border px-1 font-display text-[11px] font-medium ${
                              design[scope.key]
                                ? 'border-[#B93753] bg-[#B93753]/10 text-[#B93753]'
                                : 'border-[#C99D47]/35 bg-white text-[#7D3B4B]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={design[scope.key]}
                              onChange={(e) => updateDesign(scope.key, e.target.checked)}
                              className="sr-only"
                            />
                            <span>{scope.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-3.5">
                  <ColorField
                    label="Warna Latar Luar (Desktop)"
                    value={design.outerBgColor}
                    onChange={(v) => updateDesign('outerBgColor', v)}
                  />
                </div>
              </section>

              <section className="border-t border-[#C99D47]/25 pt-5">
                <h3 className={sectionHeadingClass}>Warna Teks &amp; Aksen (55 / 35 / 10)</h3>
                <div className="grid grid-cols-2 gap-3">
                  <ColorField
                    label="Pinkish Red (35%)"
                    value={design.accentColor}
                    onChange={(v) => updateDesign('accentColor', v)}
                  />
                  <ColorField
                    label="Aksen Emas (10%)"
                    value={design.goldColor}
                    onChange={(v) => updateDesign('goldColor', v)}
                  />
                  <ColorField
                    label="Teks Utama"
                    value={design.textColor}
                    onChange={(v) => updateDesign('textColor', v)}
                  />
                  <ColorField
                    label="Teks Keterangan"
                    value={design.mutedColor}
                    onChange={(v) => updateDesign('mutedColor', v)}
                  />
                </div>
              </section>

              <section className="border-t border-[#C99D47]/25 pt-5">
                <h3 className={sectionHeadingClass}>Gaya Huruf</h3>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(FONT_PRESETS) as FontPresetId[]).map((fid) => {
                    const fp = FONT_PRESETS[fid];
                    const selected = design.fontPreset === fid;
                    return (
                      <button
                        key={fid}
                        type="button"
                        onClick={() => updateDesign('fontPreset', fid)}
                        className={`rounded-xl border p-2.5 text-left transition-all ${
                          selected
                            ? 'border-[#B93753] bg-white shadow-sm ring-1 ring-[#B93753]/20'
                            : 'border-[#C99D47]/35 bg-white/70 hover:border-[#B93753]/45'
                        }`}
                      >
                        <p
                          className="text-sm font-semibold text-[#B93753]"
                          style={{ fontFamily: fp.display }}
                        >
                          Vilda &amp; Bryan
                        </p>
                        <p className="mt-0.5 font-editorial text-[11px] text-[#7D3B4B]">
                          {fp.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="border-t border-[#C99D47]/25 pt-5">
                <h3 className={sectionHeadingClass}>Ornamen Tambahan &amp; Animasi</h3>
                <div className="grid grid-cols-2 gap-2">
                  {ORNAMENT_TOGGLES.map((item) => {
                    const enabled = Boolean(design[item.key]);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          updateDesign(item.key, !enabled as DesignConfig[typeof item.key])
                        }
                        className={`flex min-h-[40px] items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left font-editorial text-xs transition-colors ${
                          enabled
                            ? 'border-[#B93753]/60 bg-[#B93753]/10 text-[#B93753]'
                            : 'border-[#C99D47]/35 bg-white/60 text-[#7D3B4B]'
                        }`}
                      >
                        <span className="truncate">{item.label}</span>
                        <span
                          className={`inline-block h-4 w-7 shrink-0 rounded-full p-0.5 transition-colors ${
                            enabled ? 'bg-[#B93753]' : 'bg-[#C99D47]/40'
                          }`}
                          aria-hidden="true"
                        >
                          <span
                            className={`block h-3 w-3 rounded-full bg-white transition-transform ${
                              enabled ? 'translate-x-3' : 'translate-x-0'
                            }`}
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <div className="border-t border-[#C99D47]/25 pt-3">
                <button
                  type="button"
                  onClick={() => onChange({ ...data, design: { ...DEFAULT_DESIGN } })}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg font-editorial text-xs text-[#7D3B4B] hover:bg-[#B93753]/10 hover:text-[#B93753]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset desain ke bawaan</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'bagikan' && (
            <div className="space-y-4">
              {isLocalUploadedImage && (
                <div className="rounded-xl border border-[#C99D47]/50 bg-[#FDF2DA]/70 p-3.5 font-editorial text-xs leading-relaxed text-[#5C3D12]">
                  Foto custom dari perangkat tersimpan di browser ini saja. Link berbagi akan memakai latar bawaan <em>Latar sangjit</em> atau URL publik Anda.
                </div>
              )}

              <div className="rounded-xl border border-[#C99D47]/45 bg-white/90 p-4">
                <div className="mb-2 flex items-center gap-2 text-[#B93753]">
                  <Share2 className="h-4 w-4" />
                  <h3 className="font-display text-xs font-semibold tracking-[0.14em] uppercase">
                    Link Pendek untuk Tamu
                  </h3>
                </div>
                <p className="mb-2.5 font-editorial text-xs leading-relaxed text-[#7D3B4B]">
                  Salin link pendek ini untuk dibagikan ke tamu. Tombol <strong>Edit</strong> otomatis tersembunyi.
                </p>
                <input
                  type="text"
                  readOnly
                  value={buildShortGuestUrl()}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label="Link pendek tamu"
                  className="mb-2.5 w-full rounded-lg border border-[#C99D47]/45 bg-[#FCF8F2] px-2.5 py-2 font-mono text-[11px] text-[#4A1B27] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyShortGuestLink}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#B93753] px-4 py-2.5 font-display text-[11px] font-medium tracking-[0.16em] text-[#FCF8F2] transition-opacity hover:opacity-90"
                >
                  {copiedShortGuest ? (
                    <>
                      <Check className="h-4 w-4 text-[#E9CF8D]" />
                      <span>Link Pendek Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#E9CF8D]" />
                      <span>Salin Link Pendek Tamu</span>
                    </>
                  )}
                </button>
              </div>

              {buildShareUrl(data, true) !== buildShortGuestUrl() && (
                <div className="rounded-xl border border-[#C99D47]/35 bg-white/75 p-4">
                  <div className="mb-1.5 flex items-center gap-2 text-[#3E6247]">
                    <Link2 className="h-4 w-4" />
                    <h3 className="font-display text-[11px] font-semibold tracking-[0.14em] uppercase">
                      Link Custom (Dengan Perubahan Lokal)
                    </h3>
                  </div>
                  <p className="mb-2.5 font-editorial text-[11.5px] leading-relaxed text-[#7D3B4B]">
                    Link pendek hanya memakai tampilan &amp; pengaturan default. Gunakan link ini jika Anda baru mengubah teks/tampilan atau URL Apps Script di browser ini.
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyGuestLink}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full border border-[#3E6247]/45 bg-[#FCFBF7] px-4 py-2 font-display text-[10.5px] font-semibold tracking-[0.14em] text-[#3E6247] uppercase hover:bg-[#3E6247]/8"
                  >
                    {copiedGuest ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Link Custom Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Salin Link Custom</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <div className="rounded-xl border border-[#C99D47]/40 bg-white/85 p-4">
                <div className="mb-2 flex items-center gap-2 text-[#B93753]">
                  <Link2 className="h-4 w-4" />
                  <h3 className="font-display text-xs font-semibold tracking-[0.14em] uppercase">
                    Link untuk Diedit Lagi
                  </h3>
                </div>
                <p className="mb-2.5 font-editorial text-xs leading-relaxed text-[#7D3B4B]">
                  Simpan link ini khusus Anda untuk membuka tombol <strong>Edit</strong> dari perangkat lain.
                </p>
                <input
                  type="text"
                  readOnly
                  value={buildShortEditUrl()}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label="Link edit pemilik"
                  className="mb-2.5 w-full rounded-lg border border-[#C99D47]/45 bg-[#FCF8F2] px-2.5 py-2 font-mono text-[11px] text-[#4A1B27] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyEditLink}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#C99D47] bg-[#FCF8F2] px-4 py-2.5 font-display text-[11px] font-medium tracking-[0.16em] text-[#B93753] transition-colors hover:bg-[#B93753]/10"
                >
                  {copiedEdit ? (
                    <>
                      <Check className="h-4 w-4 text-[#0E6F7B]" />
                      <span>Link Edit Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#C99D47]" />
                      <span>Salin Link Edit</span>
                    </>
                  )}
                </button>
              </div>

              <div className="rounded-xl border border-[#C99D47]/35 bg-white/75 p-4">
                <h3 className="mb-3 font-display text-xs font-semibold tracking-[0.14em] text-[#B93753] uppercase">
                  Cadangan File JSON
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#C99D47]/50 bg-white px-3 py-2 font-editorial text-xs font-medium text-[#4A1B27] hover:bg-[#F5E1E6]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#B93753]" />
                    <span>Unduh JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#C99D47]/50 bg-white px-3 py-2 font-editorial text-xs font-medium text-[#4A1B27] hover:bg-[#F5E1E6]"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#B93753]" />
                    <span>Muat JSON</span>
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
                {importStatus && (
                  <p className="mt-2 font-editorial text-xs text-[#0E6F7B]">
                    {importStatus}
                  </p>
                )}
              </div>

              <div className="border-t border-[#C99D47]/30 pt-3">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg font-editorial text-xs text-[#7D3B4B] transition-colors hover:bg-[#B93753]/10 hover:text-[#B93753]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Kembalikan semua ke awal</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-[#B93753]/30 bg-[#B93753]/5 p-2.5">
                    <span className="font-editorial text-xs text-[#B93753]">
                      Yakin reset semua?
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-md px-2.5 py-1.5 font-editorial text-xs text-[#7D3B4B] hover:bg-white"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onReset();
                          setConfirmReset(false);
                        }}
                        className="rounded-md bg-[#B93753] px-2.5 py-1.5 font-editorial text-xs font-medium text-white hover:opacity-90"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-[#C99D47]/35 bg-[#F5E1E6] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#B93753]/25 bg-white px-4 py-2.5 font-display text-[11px] font-semibold tracking-[0.18em] text-[#B93753] transition-colors hover:bg-[#B93753] hover:text-[#FCF8F2]"
          >
            <Eye className="h-4 w-4" />
            <span>Lihat Pratinjau</span>
          </button>
        </div>
      </aside>
    </div>
  );
};

interface NameSizeControlProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

const NameSizeControl: React.FC<NameSizeControlProps> = ({ label, value, onChange }) => (
  <div className="rounded-xl border border-[#C99D47]/35 bg-white/75 p-3">
    <div className="mb-1.5 flex items-center justify-between gap-2">
      <span className="font-display text-[10px] font-semibold tracking-[0.12em] text-[#B93753] uppercase truncate">
        {label}
      </span>
      <span className="font-editorial shrink-0 tabular-nums text-xs font-semibold text-[#7D3B4B]">
        {value}px
      </span>
    </div>
    <input
      type="range"
      min={16}
      max={44}
      step={1}
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value, 10))}
      className="h-1.5 w-full cursor-pointer accent-[#B93753]"
    />
    <div className="mt-2 grid grid-cols-3 gap-1.5">
      {([
        { text: 'Kecil', size: 22 },
        { text: 'Sedang', size: 26 },
        { text: 'Besar', size: 32 },
      ] as const).map((preset) => (
        <button
          key={preset.text}
          type="button"
          onClick={() => onChange(preset.size)}
          className={`min-h-[30px] rounded-lg border text-[11px] font-editorial transition-colors ${
            value === preset.size
              ? 'border-[#B93753] bg-[#B93753]/10 font-semibold text-[#B93753]'
              : 'border-[#C99D47]/35 bg-white text-[#7D3B4B]'
          }`}
        >
          {preset.text} ({preset.size})
        </button>
      ))}
    </div>
  </div>
);

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

const ColorField: React.FC<ColorFieldProps> = ({ label, value, onChange }) => (
  <label className="block">
    <span className="mb-1 block font-display text-[10px] font-semibold tracking-[0.1em] text-[#B93753] uppercase">
      {label}
    </span>
    <div className="flex min-h-[38px] items-center gap-2 rounded-lg border border-[#C99D47]/45 bg-white/95 px-2 py-1">
      <input
        type="color"
        value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#B93753'}
        onChange={(e) => onChange(e.target.value)}
        className="h-6 w-7 shrink-0 cursor-pointer rounded border border-black/10 bg-transparent p-0"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-0 bg-transparent font-mono text-[11px] text-[#4A1B27] uppercase focus:outline-none"
        maxLength={7}
      />
    </div>
  </label>
);
