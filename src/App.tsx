/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarPlus,
  ChevronDown,
  ExternalLink,
  Pencil,
  Users,
} from 'lucide-react';
import {
  BlossomBranch,
  CeremonialFrame,
  CloudDivider,
  MistyMountains,
  PaifangGate,
  PeacockPair,
  PeonyGarden,
  ShuangXiCrest,
  SilkLantern,
} from './components/OrientalMotifs';
import { FloatingAtmosphere, type BloomBurst } from './components/FloatingAtmosphere';
import { CountdownTimer } from './components/CountdownTimer';
import { MusicControl } from './components/MusicControl';
import { YouTubeAudioPlayer } from './components/YouTubeAudioPlayer';
import { RibbonCover } from './components/RibbonCover';
import { EditorDrawer } from './components/EditorDrawer';
import { RsvpSection } from './components/RsvpSection';
import { testConnection } from './lib/firebaseClient';
import { DEFAULT_YOUTUBE_VIDEO_ID } from './lib/youtubeTracks';
import {
  buildTargetTimestampISO,
  clearInvitationLocal,
  DEFAULT_DESIGN,
  DEFAULT_INVITATION,
  FONT_PRESETS,
  formatInvitationDate,
  getGuestNameFromUrl,
  hexWithAlpha,
  isDarkColor,
  loadInitialInvitation,
  sanitizeImageUrl,
  sanitizeUrl,
  saveInvitationLocal,
  type InvitationData,
} from './types/invitation';

const SECTION_LINKS = [
  { id: 'cover', label: 'Cover' },
  { id: 'pembuka', label: 'Pembuka' },
  { id: 'mempelai', label: 'Mempelai' },
  { id: 'detail', label: 'Detail' },
  { id: 'countdown', label: 'Hitung' },
  { id: 'informasi', label: 'Info' },
  { id: 'rsvp', label: 'RSVP' },
  { id: 'penutup', label: 'Penutup' },
];

function downloadCalendarFile(data: InvitationData) {
  const datePart = /^\d{4}-\d{2}-\d{2}$/.test(data.eventDateISO)
    ? data.eventDateISO
    : '2027-01-30';
  const startPart = /^\d{2}:\d{2}$/.test(data.eventStartTime)
    ? data.eventStartTime
    : '10:00';
  const endPart = /^\d{2}:\d{2}$/.test(data.eventEndTime)
    ? data.eventEndTime
    : '12:00';

  const startLocal = new Date(`${datePart}T${startPart}:00+07:00`);
  const endLocal = new Date(`${datePart}T${endPart}:00+07:00`);
  const safeEnd =
    endLocal.getTime() > startLocal.getTime()
      ? endLocal
      : new Date(startLocal.getTime() + 2 * 60 * 60 * 1000);

  const toIcsUtc = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Intimate Sangjit Vilda Bryan//ID',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:sangjit-${datePart}@vilda-bryan`,
    `DTSTAMP:${toIcsUtc(new Date())}`,
    `DTSTART:${toIcsUtc(startLocal)}`,
    `DTEND:${toIcsUtc(safeEnd)}`,
    `SUMMARY:${data.eventTitle} — ${data.brideFull} & ${data.groomFull}`,
    `DESCRIPTION:${data.brideFull} (${data.brideParents}) & ${data.groomFull} (${data.groomParents}). Waktu: ${data.eventTimeLabel}. ${data.infoBody}`,
    `LOCATION:${data.venueName}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Sangjit-${data.brideShort}-${data.groomShort}-${datePart}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function App() {
  const initialState = useMemo(() => loadInitialInvitation(), []);
  const urlGuestName = useMemo(() => getGuestNameFromUrl(), []);
  const [invitation, setInvitation] = useState<InvitationData>(initialState.data);
  const isGuestMode = initialState.isGuestMode;
  const [editorOpen, setEditorOpen] = useState(false);
  const [coverOpened, setCoverOpened] = useState(false);
  const [invitationUnlocked, setInvitationUnlocked] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [youtubeError, setYoutubeError] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('cover');
  const [bursts, setBursts] = useState<BloomBurst[]>([]);
  const burstIdRef = useRef(0);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({
    cover: true,
  });

  const { design } = invitation;
  const activeYouTubeId = DEFAULT_YOUTUBE_VIDEO_ID;
  const fontPair = FONT_PRESETS[design.fontPreset] || FONT_PRESETS.royal;
  const darkTheme = isDarkColor(
    design.bgMode === 'image' ? design.bgOverlayColor : design.bgColor
  );
  const safeBgImage = useMemo(() => sanitizeImageUrl(design.bgImage), [design.bgImage]);
  const [bgAspectRatio, setBgAspectRatio] = useState<number | null>(null);

  useEffect(() => {
    if (!safeBgImage) {
      setBgAspectRatio(null);
      return;
    }
    let active = true;
    const probe = new Image();
    probe.referrerPolicy = 'no-referrer';
    probe.onload = () => {
      if (active && probe.naturalWidth > 0 && probe.naturalHeight > 0) {
        setBgAspectRatio(probe.naturalWidth / probe.naturalHeight);
      }
    };
    probe.src = safeBgImage;
    return () => {
      active = false;
    };
  }, [safeBgImage]);

  const dateInfo = useMemo(
    () => formatInvitationDate(invitation.eventDateISO),
    [invitation.eventDateISO]
  );
  const targetISO = useMemo(
    () => buildTargetTimestampISO(invitation.eventDateISO, invitation.eventStartTime),
    [invitation.eventDateISO, invitation.eventStartTime]
  );
  const safeMapsUrl = useMemo(
    () => sanitizeUrl(invitation.mapsUrl),
    [invitation.mapsUrl]
  );

  // Dynamic CSS custom properties propagate 55% Ivory / 35% Pinkish Red / 10% Gold across all motifs
  const themeVars = useMemo(
    () =>
      ({
        '--crimson': design.accentColor,
        '--gold': design.goldColor,
        '--silk-ivory': design.bgColor,
        '--ink': design.textColor,
        '--ink-muted': design.mutedColor,
        '--font-display': fontPair.display,
        '--font-editorial': fontPair.body,
        backgroundColor: design.outerBgColor,
        color: design.textColor,
      }) as React.CSSProperties,
    [design, fontPair]
  );

  const isUncroppedImageMode =
    design.bgMode === 'image' &&
    Boolean(safeBgImage) &&
    (design.bgImageFit === 'full' || design.bgImageFit === 'contain');

  const getSectionBackgroundStyle = (allowImage: boolean): React.CSSProperties => {
    if (design.bgMode === 'solid') {
      return { backgroundColor: design.bgColor, backgroundImage: 'none' };
    }
    if (design.bgMode === 'gradient') {
      const bgImg =
        design.bgGradientDir === 'radial'
          ? `radial-gradient(circle at 50% 35%, ${design.bgColor} 0%, ${design.bgColor2} 100%)`
          : `linear-gradient(${design.bgGradientDir}, ${design.bgColor} 0%, ${design.bgColor2} 100%)`;
      return { backgroundColor: design.bgColor, backgroundImage: bgImg };
    }
    if (design.bgMode === 'image' && safeBgImage && allowImage) {
      const style: React.CSSProperties = {
        backgroundColor: design.bgColor,
        backgroundImage: 'none',
      };
      if (isUncroppedImageMode && bgAspectRatio) {
        style.aspectRatio = `${bgAspectRatio}`;
      }
      return style;
    }
    return { backgroundColor: design.bgColor };
  };

  const renderImageLayer = (allowImage: boolean) => {
    if (design.bgMode !== 'image' || !safeBgImage || !allowImage) return null;
    const isUncropped =
      design.bgImageFit === 'full' || design.bgImageFit === 'contain';
    const fitClass =
      design.bgImageFit === 'stretch'
        ? 'object-fill'
        : isUncropped
          ? 'object-contain object-center'
          : 'object-cover object-center';
    return (
      <>
        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          <img
            src={safeBgImage}
            alt=""
            referrerPolicy="no-referrer"
            className={`relative h-full w-full ${fitClass}`}
            style={{
              filter: design.bgBlur > 0 ? `blur(${design.bgBlur}px)` : undefined,
              transform:
                design.bgBlur > 0 && design.bgImageFit === 'cover'
                  ? 'scale(1.06)'
                  : undefined,
            }}
          />
        </div>
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            backgroundColor: hexWithAlpha(design.bgOverlayColor, design.bgOverlayOpacity),
          }}
          aria-hidden="true"
        />
      </>
    );
  };

  // Translucent ivory panel lets the delicate watercolor lattice & artwork breathe while keeping text crisp
  const ivoryPanelStyle: React.CSSProperties = {
    backgroundColor: hexWithAlpha(
      darkTheme ? '#182436' : design.bgColor,
      darkTheme
        ? 0.78
        : design.bgMode === 'image'
          ? design.presetId === 'peacock-garden'
            ? 0.68
            : 0.76
          : 0.82
    ),
    borderColor: hexWithAlpha(design.goldColor, 0.56),
  };

  const primaryBtnStyle: React.CSSProperties = darkTheme
    ? {
        background: `linear-gradient(120deg, ${design.goldColor} 0%, #F4E0A8 55%, ${design.goldColor} 100%)`,
        color: '#2A120A',
        borderColor: '#FFF0C2',
      }
    : {
        backgroundColor: design.accentColor,
        color: '#FCF8F2',
        borderColor: hexWithAlpha(design.goldColor, 0.88),
      };

  const secondaryBtnStyle: React.CSSProperties = {
    borderColor: design.goldColor,
    color: design.accentColor,
    backgroundColor: hexWithAlpha(darkTheme ? '#182436' : design.bgColor, 0.9),
  };

  useEffect(() => {
    void testConnection();
  }, []);

  useEffect(() => {
    document.title = `${invitation.coverTitle} ${invitation.brideShort} & ${invitation.groomShort}`;
  }, [invitation.coverTitle, invitation.brideShort, invitation.groomShort]);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const ratio =
        docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setScrollProgress(ratio);

      for (let i = SECTION_LINKS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_LINKS[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.45) {
            setActiveSection(SECTION_LINKS[i].id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock page scrolling until guest clicks "Buka Undangan" on H1 Cover
  useEffect(() => {
    if (invitationUnlocked) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      return;
    }

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.scrollTo({ top: 0, behavior: 'auto' });

    const isInsideInteractivePanel = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(target.closest('[role="dialog"], aside'));
    };

    const preventScroll = (e: WheelEvent | TouchEvent) => {
      if (isInsideInteractivePanel(e.target)) return;
      e.preventDefault();
    };

    const preventScrollKeys = (e: KeyboardEvent) => {
      if (isInsideInteractivePanel(e.target)) return;
      const blocked = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'End', 'Home'];
      if (blocked.includes(e.code) || e.key === ' ') {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('keydown', preventScrollKeys, { passive: false });

    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('keydown', preventScrollKeys);
    };
  }, [invitationUnlocked]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-reveal');
            if (id) {
              setRevealedIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
            }
          }
        });
      },
      { threshold: 0.12 }
    );

    document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleUpdateInvitation = useCallback((next: InvitationData) => {
    setInvitation(next);
    const saved = saveInvitationLocal(next);
    setStorageWarning(!saved);
  }, []);

  const handleResetInvitation = useCallback(() => {
    clearInvitationLocal();
    setInvitation({ ...DEFAULT_INVITATION, design: { ...DEFAULT_DESIGN } });
    setStorageWarning(false);
    if (window.location.hash.startsWith('#u=')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  const startMusicIfPaused = useCallback(async () => {
    if (isPlaying) return;
    setYoutubeError(null);
    setIsPlaying(true);
  }, [isPlaying]);

  const handleTogglePlay = useCallback(async () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      setYoutubeError(null);
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const handleChangeVolume = useCallback((val: number) => {
    setVolume(val);
  }, []);

  const handleTapBloom = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, textarea, label, [role="dialog"]')) return;
    const id = ++burstIdRef.current;
    setBursts((prev) => [...prev.slice(-5), { id, x: e.clientX, y: e.clientY }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id));
    }, 950);
  }, []);

  const scrollToSection = useCallback(
    async (id: string) => {
      if (id === 'pembuka' || id === 'rsvp') {
        await startMusicIfPaused();
      }
      if (!invitationUnlocked && id !== 'cover') {
        setInvitationUnlocked(true);
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        window.requestAnimationFrame(() => {
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [invitationUnlocked, startMusicIfPaused]
  );

  const renderSectionDivider = () =>
    design.bgMode === 'image' && safeBgImage ? (
      <div
        className="relative z-20 h-[2px] w-full"
        style={{
          background: `linear-gradient(90deg, transparent, ${design.goldColor}, transparent)`,
        }}
        aria-hidden="true"
      />
    ) : (
      <div
        className="relative z-20 flex items-center justify-center py-3.5"
        style={{
          backgroundColor: hexWithAlpha(design.accentColor, darkTheme ? 0.25 : 0.14),
        }}
        aria-hidden="true"
      >
        <CloudDivider />
      </div>
    );

  // Subtle decorative helpers when user opts to re-enable SVG overlays
  const renderOptionalOrnaments = (flipBranch = false, withPeacocks = false) => (
    <>
      {design.showMountains && (
        <MistyMountains className="absolute bottom-4 left-0 right-0 z-[1] h-52 w-full opacity-55" />
      )}
      {design.showBranches && (
        <BlossomBranch
          side={flipBranch ? 'left' : 'right'}
          className={`absolute -top-4 z-10 w-[215px] opacity-85 sm:w-[245px] ${
            flipBranch ? '-left-12' : '-right-8'
          }`}
        />
      )}
      {design.showLanterns && (
        <SilkLantern
          size="sm"
          className={`absolute top-0 z-10 sm:opacity-95 ${
            flipBranch ? 'right-6' : 'left-6'
          }`}
          delay={flipBranch ? 0.9 : 0.3}
          alt={flipBranch}
        />
      )}
      {withPeacocks && design.showPeacocks && (
        <PeacockPair className="absolute -left-2 bottom-4 z-10 w-[170px] opacity-95 sm:w-[200px]" />
      )}
      {design.showPeonies && (
        <PeonyGarden className="absolute bottom-0 left-0 right-0 z-10 h-[78px] w-full sm:h-[92px]" />
      )}
    </>
  );

  // Inner safe zone keeps text cleanly inside the open floral canopy and above the bottom peacock & roses.
  const pageFramePadding =
    design.bgMode === 'image' && safeBgImage
      ? design.presetId === 'peacock-garden'
        ? 'px-8 pt-24 pb-44 sm:px-11 sm:pt-28 sm:pb-52'
        : 'px-9 pt-16 pb-36 sm:px-12 sm:pt-20 sm:pb-44'
      : 'px-7 py-20 sm:px-10 sm:py-24';

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-clip transition-[padding,background-color] duration-300 ${
        editorOpen ? 'lg:pr-[410px]' : ''
      }`}
      style={themeVars}
      onClick={handleTapBloom}
    >
      {/* Top slender scroll progress hairline */}
      <div
        className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[3px]"
        style={{ backgroundColor: hexWithAlpha(design.accentColor, 0.14) }}
        aria-hidden="true"
      >
        <div
          className="h-full origin-left transition-transform duration-150"
          style={{
            transform: `scaleX(${scrollProgress})`,
            background: `linear-gradient(90deg, ${design.accentColor}, ${design.goldColor}, ${design.accentColor})`,
          }}
        />
      </div>

      {/* Discreet floating Edit trigger */}
      {!isGuestMode && !editorOpen && coverOpened && (
        <button
          type="button"
          onClick={() => setEditorOpen(true)}
          style={{
            borderColor: hexWithAlpha(design.goldColor, 0.78),
            backgroundColor: hexWithAlpha(darkTheme ? '#182436' : design.bgColor, 0.94),
            color: design.accentColor,
          }}
          className="fixed right-3.5 top-3.5 z-40 inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-3.5 py-2 font-display text-[11px] font-semibold tracking-[0.14em] shadow-[0_6px_18px_rgba(46,58,47,0.16)] backdrop-blur-md transition-all hover:brightness-95 active:scale-95 sm:right-5 sm:top-5"
          aria-label="Edit undangan 8 halaman dan background"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span className="whitespace-nowrap">Edit</span>
        </button>
      )}

      {/* Desktop quiet vertical 8-page rail (shown after clicking Buka Undangan) */}
      {invitationUnlocked && (
        <nav
          aria-label="Navigasi 8 halaman undangan"
          className="fixed left-7 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 lg:flex"
        >
          {SECTION_LINKS.map((item, idx) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="group flex items-center gap-2.5 text-left transition-opacity"
              >
                <span
                  className={`h-px transition-all duration-300 ${
                    active ? 'w-8' : 'w-3.5 group-hover:w-6'
                  }`}
                  style={{
                    backgroundColor: active
                      ? design.accentColor
                      : hexWithAlpha(design.goldColor, 0.78),
                  }}
                />
                <span
                  className={`font-display text-[10.5px] tracking-[0.18em] transition-colors ${
                    active ? 'font-semibold' : 'opacity-72 group-hover:opacity-100'
                  }`}
                  style={{
                    color: active ? design.accentColor : design.mutedColor,
                  }}
                >
                  0{idx + 1}. {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Ambient floating petals & tap-bloom bursts */}
      <FloatingAtmosphere bursts={bursts} showAmbient={design.showPetals} />

      {/* Main 8-page vertical scrolling mobile-first invitation */}
      <main className="relative z-20 mx-auto w-full max-w-[520px] shadow-[0_0_80px_rgba(74,27,39,0.2)] lg:my-6 lg:overflow-hidden lg:rounded-sm">
        {/* ============================================================ */}
        {/* HALAMAN 1 — COVER                                            */}
        {/* ============================================================ */}
        <section
          id="cover"
          aria-label="Halaman 1 — Cover"
          className={`relative flex flex-col justify-between overflow-hidden ${
            isUncroppedImageMode && design.bgApplyCover ? '' : 'min-h-[100svh]'
          } ${design.bgMode === 'preset' ? 'silk-paper' : ''}`}
          style={getSectionBackgroundStyle(design.bgApplyCover)}
        >
          {renderImageLayer(design.bgApplyCover)}
          {renderOptionalOrnaments(false, true)}

          <CeremonialFrame
            showFrame={design.showFrame}
            className={`flex flex-1 flex-col justify-center ${pageFramePadding}`}
          >
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div
                className="mb-4 sm:mb-5"
                style={{ animation: 'seal-fade-up 0.85s cubic-bezier(0.16, 1, 0.3, 1) both' }}
              >
                <ShuangXiCrest size="lg" withHalo />
              </div>

              <div
                className="w-full max-w-[360px] rounded-2xl border px-5 py-6 shadow-[0_10px_30px_rgba(74,27,39,0.08)] backdrop-blur-[2px] sm:px-6 sm:py-7"
                style={{
                  ...ivoryPanelStyle,
                  animation: 'seal-fade-up 0.95s cubic-bezier(0.16, 1, 0.3, 1) 0.12s both',
                }}
              >
                <p
                  className="font-display mb-3 text-[11px] font-semibold tracking-[0.26em] uppercase sm:text-xs"
                  style={{ color: design.accentColor }}
                >
                  {invitation.coverTitle}
                </p>

                <h1
                  className={`font-display font-semibold tracking-[0.05em] leading-[1.16] ${
                    design.showShimmer ? 'gold-shimmer-text' : ''
                  }`}
                  style={{
                    fontSize: `${Math.min(44, Math.max(16, design.coupleNameSize || 26))}px`,
                    color: !design.showShimmer ? design.accentColor : undefined,
                  }}
                >
                  {invitation.brideShort}
                  <span
                    className="font-editorial mx-1.5 font-normal italic"
                    style={{
                      fontSize: `${Math.round(Math.min(44, Math.max(16, design.coupleNameSize || 26)) * 0.78)}px`,
                      color: design.goldColor,
                    }}
                  >
                    &amp;
                  </span>
                  {invitation.groomShort}
                </h1>

                <div className="my-4">
                  <CloudDivider />
                </div>

                <p
                  className="font-display text-xs font-semibold tracking-[0.18em] uppercase sm:text-[13px]"
                  style={{ color: design.accentColor }}
                >
                  {dateInfo.fullIdDate}
                </p>

                <p
                  className="font-editorial mx-auto mt-4 max-w-[32ch] text-[13px] leading-[1.78] sm:text-[13.5px]"
                  style={{ color: design.textColor }}
                >
                  {invitation.coverIntro}
                </p>
              </div>

              <button
                type="button"
                onClick={() => scrollToSection('pembuka')}
                style={{
                  ...primaryBtnStyle,
                  animation: 'seal-fade-up 1s cubic-bezier(0.16, 1, 0.3, 1) 0.25s both',
                }}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full border px-6 py-2.5 font-display text-[11px] font-semibold tracking-[0.2em] uppercase shadow-[0_8px_20px_rgba(185,55,83,0.24)] transition-all hover:brightness-105 active:scale-[0.98]"
              >
                <span>Buka Undangan</span>
                <ChevronDown className="animate-gentle-bob h-4 w-4" />
              </button>
            </div>
          </CeremonialFrame>
        </section>

        {renderSectionDivider()}

        {/* ============================================================ */}
        {/* HALAMAN 2 — KATA PEMBUKA                                     */}
        {/* ============================================================ */}
        <section
          id="pembuka"
          data-reveal="pembuka"
          aria-label="Halaman 2 — Kata Pembuka"
          className={`relative flex flex-col justify-between overflow-hidden ${
            isUncroppedImageMode && design.bgApplyOpening ? '' : 'min-h-[82svh]'
          } ${design.bgMode === 'preset' ? 'silk-paper' : ''}`}
          style={getSectionBackgroundStyle(design.bgApplyOpening)}
        >
          {renderImageLayer(design.bgApplyOpening)}
          {renderOptionalOrnaments(true, false)}

          <CeremonialFrame
            showFrame={design.showFrame}
            className={`flex flex-1 flex-col justify-center ${pageFramePadding}`}
          >
            <div
              className={`reveal-base relative z-10 text-center ${
                revealedIds.pembuka ? 'reveal-visible' : ''
              }`}
            >
              <div className="mb-4 flex justify-center">
                <ShuangXiCrest size="sm" withHalo={false} />
              </div>

              <div
                className="mx-auto max-w-[360px] rounded-2xl border px-6 py-8 shadow-[0_10px_30px_rgba(74,27,39,0.08)] backdrop-blur-[2px] sm:px-7 sm:py-10"
                style={ivoryPanelStyle}
              >
                <h2
                  className="font-display text-xl font-semibold tracking-[0.14em] uppercase sm:text-[23px]"
                  style={{ color: design.accentColor }}
                >
                  {invitation.openingHeading}
                </h2>

                <div className="my-5">
                  <CloudDivider />
                </div>

                <p
                  className="font-editorial text-[14.5px] leading-[1.9] sm:text-[15px]"
                  style={{ color: design.textColor }}
                >
                  {invitation.openingBody}
                </p>
              </div>
            </div>
          </CeremonialFrame>
        </section>

        {renderSectionDivider()}

        {/* ============================================================ */}
        {/* HALAMAN 3 — MEMPELAI                                         */}
        {/* ============================================================ */}
        <section
          id="mempelai"
          data-reveal="mempelai"
          aria-label="Halaman 3 — Mempelai"
          className={`relative flex flex-col justify-between overflow-hidden ${
            isUncroppedImageMode && design.bgApplyCouple ? '' : 'min-h-[88svh]'
          } ${design.bgMode === 'preset' ? 'silk-paper' : ''}`}
          style={getSectionBackgroundStyle(design.bgApplyCouple)}
        >
          {renderImageLayer(design.bgApplyCouple)}
          {renderOptionalOrnaments(false, false)}

          <CeremonialFrame
            showFrame={design.showFrame}
            className={`flex flex-1 flex-col justify-center ${pageFramePadding}`}
          >
            <div
              className={`reveal-base relative z-10 text-center ${
                revealedIds.mempelai ? 'reveal-visible' : ''
              }`}
            >
              <div
                className="mx-auto max-w-[360px] rounded-2xl border px-5 py-8 shadow-[0_10px_30px_rgba(74,27,39,0.08)] backdrop-blur-[2px] sm:px-7 sm:py-9"
                style={ivoryPanelStyle}
              >
                <p
                  className="font-display text-[11px] font-semibold tracking-[0.26em] uppercase"
                  style={{ color: design.goldColor }}
                >
                  {invitation.coupleHeading}
                </p>
                <h2
                  className="font-display mt-1 font-semibold tracking-[0.07em]"
                  style={{
                    fontSize: `${Math.max(16, Math.round(Math.min(44, Math.max(16, design.coupleNameSize || 26)) * 0.85))}px`,
                    color: design.accentColor,
                  }}
                >
                  {invitation.brideShort} &amp; {invitation.groomShort}
                </h2>

                <div className="my-5">
                  <div className="crimson-rule mx-auto w-28" />
                </div>

                {/* Mempelai Wanita */}
                <div>
                  <h3
                    className="font-display text-[22px] font-semibold tracking-[0.06em] sm:text-[25px]"
                    style={{ color: design.accentColor }}
                  >
                    {invitation.brideFull}
                  </h3>
                  <p
                    className="font-editorial mx-auto mt-2 max-w-[31ch] text-[13.5px] leading-[1.72]"
                    style={{ color: design.textColor }}
                  >
                    {invitation.brideParents}
                  </p>
                </div>

                {/* Connector */}
                <div className="my-5 flex items-center justify-center gap-3">
                  <span
                    className="h-px w-10 opacity-65"
                    style={{ backgroundColor: design.goldColor }}
                  />
                  <span
                    className="font-editorial text-2xl italic"
                    style={{ color: design.goldColor }}
                  >
                    &amp;
                  </span>
                  <span
                    className="h-px w-10 opacity-65"
                    style={{ backgroundColor: design.goldColor }}
                  />
                </div>

                {/* Mempelai Pria */}
                <div>
                  <h3
                    className="font-display text-[22px] font-semibold tracking-[0.06em] sm:text-[25px]"
                    style={{ color: design.accentColor }}
                  >
                    {invitation.groomFull}
                  </h3>
                  <p
                    className="font-editorial mx-auto mt-2 max-w-[31ch] text-[13.5px] leading-[1.72]"
                    style={{ color: design.textColor }}
                  >
                    {invitation.groomParents}
                  </p>
                </div>
              </div>
            </div>
          </CeremonialFrame>
        </section>

        {renderSectionDivider()}

        {/* ============================================================ */}
        {/* HALAMAN 4 — DETAIL ACARA                                     */}
        {/* ============================================================ */}
        <section
          id="detail"
          data-reveal="detail"
          aria-label="Halaman 4 — Detail Acara"
          className={`relative flex flex-col justify-between overflow-hidden ${
            isUncroppedImageMode && design.bgApplyDetail ? '' : 'min-h-[85svh]'
          } ${design.bgMode === 'preset' ? 'silk-paper' : ''}`}
          style={getSectionBackgroundStyle(design.bgApplyDetail)}
        >
          {renderImageLayer(design.bgApplyDetail)}
          {renderOptionalOrnaments(true, false)}

          <CeremonialFrame
            showFrame={design.showFrame}
            className={`flex flex-1 flex-col justify-center ${pageFramePadding}`}
          >
            <div
              className={`reveal-base relative z-10 text-center ${
                revealedIds.detail ? 'reveal-visible' : ''
              }`}
            >
              <div className="mb-4 flex justify-center">
                <ShuangXiCrest size="sm" withHalo={false} />
              </div>

              <div
                className="mx-auto max-w-[360px] rounded-2xl border px-5 py-7 shadow-[0_10px_30px_rgba(74,27,39,0.08)] backdrop-blur-[2px] sm:px-6 sm:py-8"
                style={ivoryPanelStyle}
              >
                <h2
                  className="font-display text-xl font-semibold tracking-[0.16em] uppercase sm:text-[23px]"
                  style={{ color: design.accentColor }}
                >
                  {invitation.detailHeading}
                </h2>

                <div className="my-4">
                  <div className="crimson-rule mx-auto w-28" />
                </div>

                {/* Clean 2-column detail table matching user format */}
                <dl className="mx-auto mt-5 space-y-3 text-left font-editorial text-[13.5px] sm:text-[14px]">
                  {[
                    { label: 'Acara', value: invitation.eventTitle },
                    { label: 'Hari/Tanggal', value: dateInfo.fullIdDate },
                    { label: 'Waktu', value: invitation.eventTimeLabel },
                    { label: 'Lokasi', value: invitation.venueName },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="grid grid-cols-[106px_10px_1fr] items-baseline border-b pb-2.5 last:border-b-0 last:pb-0"
                      style={{ borderColor: hexWithAlpha(design.goldColor, 0.3) }}
                    >
                      <dt
                        className="font-display text-[10.5px] font-semibold tracking-[0.08em] uppercase"
                        style={{ color: design.mutedColor }}
                      >
                        {item.label}
                      </dt>
                      <span style={{ color: design.goldColor }}>:</span>
                      <dd
                        className="font-medium leading-snug"
                        style={{
                          color:
                            item.label === 'Lokasi' || item.label === 'Acara'
                              ? design.accentColor
                              : design.textColor,
                        }}
                      >
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-6 flex flex-col items-center gap-2.5">
                  {safeMapsUrl && (
                    <a
                      href={safeMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={primaryBtnStyle}
                      className="inline-flex min-h-[44px] w-full max-w-[250px] items-center justify-center gap-2 rounded-full border px-5 py-2.5 font-display text-[11px] font-semibold tracking-[0.16em] uppercase shadow-[0_8px_20px_rgba(185,55,83,0.22)] transition-all hover:brightness-105 active:scale-[0.98]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span className="whitespace-nowrap">Buka Google Maps</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => downloadCalendarFile(invitation)}
                    style={secondaryBtnStyle}
                    className="inline-flex min-h-[42px] w-full max-w-[250px] items-center justify-center gap-2 rounded-full border px-5 py-2 font-display text-[10.5px] font-semibold tracking-[0.14em] uppercase transition-all hover:opacity-85 active:scale-[0.98]"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    <span className="whitespace-nowrap">Simpan Kalender</span>
                  </button>
                </div>

                {invitation.calendarNote && (
                  <p
                    className="font-editorial mt-3 text-[11.5px] italic"
                    style={{ color: design.mutedColor }}
                  >
                    ({invitation.calendarNote})
                  </p>
                )}
              </div>
            </div>
          </CeremonialFrame>
        </section>

        {renderSectionDivider()}

        {/* ============================================================ */}
        {/* HALAMAN 5 — HITUNG MUNDUR                                    */}
        {/* ============================================================ */}
        <section
          id="countdown"
          data-reveal="countdown"
          aria-label="Halaman 5 — Hitung Mundur"
          className={`relative flex flex-col justify-between overflow-hidden ${
            isUncroppedImageMode && design.bgApplyCountdown ? '' : 'min-h-[82svh]'
          } ${design.bgMode === 'preset' ? 'silk-paper' : ''}`}
          style={getSectionBackgroundStyle(design.bgApplyCountdown)}
        >
          {renderImageLayer(design.bgApplyCountdown)}
          {renderOptionalOrnaments(false, false)}

          <CeremonialFrame
            showFrame={design.showFrame}
            className={`flex flex-1 flex-col justify-center ${pageFramePadding}`}
          >
            <div
              className={`reveal-base relative z-10 text-center ${
                revealedIds.countdown ? 'reveal-visible' : ''
              }`}
            >
              <div
                className="mx-auto max-w-[365px] rounded-2xl border px-5 py-8 shadow-[0_10px_30px_rgba(74,27,39,0.08)] backdrop-blur-[2px] sm:px-6 sm:py-10"
                style={ivoryPanelStyle}
              >
                <div className="mb-4 flex justify-center">
                  <ShuangXiCrest size="sm" withHalo={false} />
                </div>

                <h2
                  className="font-display text-xl font-semibold tracking-[0.14em] uppercase sm:text-[23px]"
                  style={{ color: design.accentColor }}
                >
                  {invitation.countdownHeading}
                </h2>

                <div className="my-4">
                  <CloudDivider />
                </div>

                <p
                  className="font-editorial text-xs italic tracking-wide"
                  style={{ color: design.mutedColor }}
                >
                  {invitation.countdownSubheading}
                </p>
                <p
                  className="font-display mt-1 mb-6 text-xs font-semibold tracking-[0.14em] uppercase sm:text-[13px]"
                  style={{ color: design.accentColor }}
                >
                  {dateInfo.fullIdDate} • {invitation.eventStartTime.replace(':', '.')} WIB
                </p>

                <CountdownTimer targetISO={targetISO} />
              </div>
            </div>
          </CeremonialFrame>
        </section>

        {renderSectionDivider()}

        {/* ============================================================ */}
        {/* HALAMAN 6 — INFORMASI TAMU                                   */}
        {/* ============================================================ */}
        <section
          id="informasi"
          data-reveal="informasi"
          aria-label="Halaman 6 — Informasi Tamu"
          className={`relative flex flex-col justify-between overflow-hidden ${
            isUncroppedImageMode && design.bgApplyInfo ? '' : 'min-h-[82svh]'
          } ${design.bgMode === 'preset' ? 'silk-paper' : ''}`}
          style={getSectionBackgroundStyle(design.bgApplyInfo)}
        >
          {renderImageLayer(design.bgApplyInfo)}
          {renderOptionalOrnaments(true, false)}

          <CeremonialFrame
            showFrame={design.showFrame}
            className={`flex flex-1 flex-col justify-center ${pageFramePadding}`}
          >
            <div
              className={`reveal-base relative z-10 text-center ${
                revealedIds.informasi ? 'reveal-visible' : ''
              }`}
            >
              <div
                className="mx-auto max-w-[360px] rounded-2xl border px-6 py-9 shadow-[0_10px_30px_rgba(74,27,39,0.08)] backdrop-blur-[2px] sm:px-7 sm:py-10"
                style={ivoryPanelStyle}
              >
                <div
                  className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border"
                  style={{
                    borderColor: design.goldColor,
                    color: design.accentColor,
                    backgroundColor: hexWithAlpha(design.bgColor, 0.9),
                  }}
                >
                  <Users className="h-5 w-5" aria-hidden="true" />
                </div>

                <h2
                  className="font-display text-xl font-semibold tracking-[0.16em] uppercase sm:text-[23px]"
                  style={{ color: design.accentColor }}
                >
                  {invitation.infoHeading}
                </h2>

                <div className="my-5">
                  <div className="crimson-rule mx-auto w-28" />
                </div>

                <p
                  className="font-editorial text-[14.5px] leading-[1.88] sm:text-[15px]"
                  style={{ color: design.textColor }}
                >
                  {invitation.infoBody}
                </p>

                <button
                  type="button"
                  onClick={() => scrollToSection('rsvp')}
                  style={secondaryBtnStyle}
                  className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-full border px-5 py-2 font-display text-[10.5px] font-semibold tracking-[0.16em] uppercase transition-all hover:opacity-85 active:scale-[0.98]"
                >
                  <span>Isi Form RSVP</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </CeremonialFrame>
        </section>

        {renderSectionDivider()}

        {/* ============================================================ */}
        {/* HALAMAN 7 — RSVP                                           */}
        {/* ============================================================ */}
        <section
          id="rsvp"
          data-reveal="rsvp"
          aria-label="Halaman 7 — Konfirmasi Kehadiran RSVP"
          className={`relative flex flex-col justify-between overflow-hidden ${
            isUncroppedImageMode && design.bgApplyRsvp ? '' : 'min-h-[92svh]'
          } ${design.bgMode === 'preset' ? 'silk-paper' : ''}`}
          style={getSectionBackgroundStyle(design.bgApplyRsvp)}
        >
          {renderImageLayer(design.bgApplyRsvp)}
          {renderOptionalOrnaments(false, false)}

          <CeremonialFrame
            showFrame={design.showFrame}
            className={`flex flex-1 flex-col justify-center ${
              design.bgMode === 'image' && safeBgImage
                ? 'px-8 pt-16 pb-36 sm:px-11 sm:pt-20 sm:pb-44'
                : 'px-6 py-20 sm:px-10 sm:py-24'
            }`}
          >
            <div
              className={`reveal-base relative z-10 ${
                revealedIds.rsvp ? 'reveal-visible' : ''
              }`}
            >
              <RsvpSection
                heading={invitation.rsvpHeading}
                subheading={invitation.rsvpSubheading}
                defaultGuestName={urlGuestName}
                sheetUrl={invitation.rsvpSheetUrl}
                accentColor={design.accentColor}
                goldColor={design.goldColor}
                textColor={design.textColor}
                mutedColor={design.mutedColor}
                bgColor={design.bgColor}
                darkTheme={darkTheme}
              />
            </div>
          </CeremonialFrame>
        </section>

        {renderSectionDivider()}

        {/* ============================================================ */}
        {/* HALAMAN 8 — PENUTUP + ILUSTRASI GERBANG PAIFANG CHINESE      */}
        {/* ============================================================ */}
        <section
          id="penutup"
          data-reveal="penutup"
          aria-label="Halaman 8 — Penutup"
          className={`relative flex flex-col justify-between overflow-hidden ${
            isUncroppedImageMode && design.bgApplyClosing ? '' : 'min-h-[90svh]'
          } ${design.bgMode === 'preset' ? 'silk-paper' : ''}`}
          style={getSectionBackgroundStyle(design.bgApplyClosing)}
        >
          {renderImageLayer(design.bgApplyClosing)}
          {renderOptionalOrnaments(false, true)}

          <CeremonialFrame
            showFrame={design.showFrame}
            className={`flex flex-1 flex-col justify-center ${pageFramePadding}`}
          >
            <div
              className={`reveal-base relative z-10 text-center ${
                revealedIds.penutup ? 'reveal-visible' : ''
              }`}
            >
              <div
                className="mx-auto max-w-[365px] rounded-2xl border px-5 py-7 shadow-[0_10px_30px_rgba(74,27,39,0.08)] backdrop-blur-[2px] sm:px-6 sm:py-8"
                style={ivoryPanelStyle}
              >
                <h2
                  className="font-display text-2xl font-semibold tracking-[0.16em] uppercase sm:text-[26px]"
                  style={{ color: design.accentColor }}
                >
                  {invitation.closingHeading}
                </h2>

                <div className="my-4">
                  <div className="crimson-rule mx-auto w-28" />
                </div>

                <p
                  className="font-editorial text-[14px] leading-[1.82]"
                  style={{ color: design.textColor }}
                >
                  {invitation.closingBody}
                </p>

                <div className="my-5">
                  <CloudDivider />
                </div>

                <p
                  className="font-display font-semibold tracking-[0.1em]"
                  style={{
                    fontSize: `${Math.max(15, Math.round(Math.min(44, Math.max(16, design.coupleNameSize || 26)) * 0.78))}px`,
                    color: design.accentColor,
                  }}
                >
                  {invitation.brideShort} &amp; {invitation.groomShort}
                </p>

                <div className="mt-4 space-y-1 font-editorial text-xs leading-relaxed sm:text-[12.5px]">
                  <p
                    className="font-display text-[10.5px] font-semibold tracking-[0.16em] uppercase"
                    style={{ color: design.goldColor }}
                  >
                    {invitation.closingFamilyLabel}
                  </p>
                  <p style={{ color: design.textColor }}>{invitation.closingFamilyLine1}</p>
                  <p style={{ color: design.textColor }}>{invitation.closingFamilyLine2}</p>
                </div>

                {/* Inline SVG Traditional Chinese Paifang Gate Illustration */}
                <div className="mx-auto mt-5 w-full max-w-[260px] sm:max-w-[285px]">
                  <PaifangGate className="h-auto w-full drop-shadow-[0_6px_14px_rgba(74,27,39,0.12)]" />
                </div>
              </div>
            </div>
          </CeremonialFrame>
        </section>

        {/* Quiet ceremonial footer */}
        <footer
          className="px-6 py-5 text-center"
          style={{
            backgroundColor: darkTheme ? '#0A101B' : design.accentColor,
            color: '#FCF8F2',
          }}
        >
          <p className="font-display text-[11px] tracking-[0.26em] uppercase">
            {invitation.brideShort} &amp; {invitation.groomShort}
          </p>
          <p className="font-editorial mt-1 text-xs italic" style={{ color: '#F0D79A' }}>
            {dateInfo.footerDate} · {invitation.footerText}
          </p>
        </footer>
      </main>

      {/* Always-mounted offscreen YouTube audio engine so music continues while editing */}
      <YouTubeAudioPlayer
        videoId={activeYouTubeId}
        playing={isPlaying}
        volume={volume}
        onPlayingChange={setIsPlaying}
        onError={setYoutubeError}
      />

      {/* Compact floating music control */}
      {!editorOpen && coverOpened && (
        <MusicControl
          isPlaying={isPlaying}
          volume={volume}
          youtubeError={youtubeError}
          onTogglePlay={handleTogglePlay}
          onChangeVolume={handleChangeVolume}
        />
      )}

      {/* Interactive silk ribbon front cover (tap to untie & enter invitation) */}
      {design.showRibbonCover && !coverOpened && (
        <RibbonCover
          coverTitle={invitation.coverTitle}
          ribbonTitle={invitation.ribbonTitle}
          ribbonButtonText={invitation.ribbonButtonText}
          showTitleCard={invitation.ribbonShowTitleCard !== 'false'}
          sealGlyph={invitation.ribbonShowSealGlyph}
          groomShort={invitation.groomShort}
          brideShort={invitation.brideShort}
          dateLabel={dateInfo.fullIdDate}
          design={design}
          safeBgImage={safeBgImage}
          onStartOpen={() => {
            window.scrollTo({ top: 0, behavior: 'auto' });
            void startMusicIfPaused();
          }}
          onOpened={() => setCoverOpened(true)}
        />
      )}

      {/* Full live self-editing drawer */}
      <EditorDrawer
        open={editorOpen}
        data={invitation}
        storageWarning={storageWarning}
        onChange={handleUpdateInvitation}
        onReset={handleResetInvitation}
        onClose={() => setEditorOpen(false)}
        onJumpSection={scrollToSection}
        onPreviewCover={() => {
          setEditorOpen(false);
          setCoverOpened(false);
        }}
      />
    </div>
  );
}
