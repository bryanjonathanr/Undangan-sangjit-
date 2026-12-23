import React, { useEffect, useId, useRef, useState } from 'react';
import {
  hexWithAlpha,
  isDarkColor,
  sanitizeImageUrl,
  type DesignConfig,
} from '../types/invitation';

interface RibbonCoverProps {
  coverTitle: string;
  ribbonTitle: string;
  ribbonButtonText: string;
  showTitleCard: boolean;
  sealGlyph: string;
  groomShort: string;
  brideShort: string;
  dateLabel: string;
  design: DesignConfig;
  safeBgImage: string;
  onStartOpen: () => void;
  onOpened: () => void;
}

type GateStage = 'sealed' | 'pulling' | 'releasing' | 'opening';

/**
 * Elegant silk-ribbon front cover without any guest name box.
 * Uses the exact same crisp unblurred cover image (or an optional custom cover photo),
 * wrapped in a slender couture satin ribbon & French bow customizable via EditorDrawer.
 */
export const RibbonCover: React.FC<RibbonCoverProps> = ({
  coverTitle,
  ribbonTitle,
  ribbonButtonText,
  showTitleCard,
  sealGlyph,
  groomShort,
  brideShort,
  dateLabel,
  design,
  safeBgImage,
  onStartOpen,
  onOpened,
}) => {
  const uid = useId().replace(/:/g, '');
  const [stage, setStage] = useState<GateStage>('sealed');
  const timersRef = useRef<number[]>([]);

  const darkTheme = isDarkColor(
    design.bgMode === 'image' ? design.bgOverlayColor : design.bgColor
  );
  const accent = design.accentColor;
  const gold = design.goldColor;
  const ribbonAccent = design.ribbonColor.trim() || accent;
  const ribbonGold = design.ribbonTrimColor.trim() || gold;
  const ivory = darkTheme ? '#162234' : design.bgColor;
  const effectiveCoverImage = sanitizeImageUrl(design.ribbonBgImage) || safeBgImage;
  const hasCustomCoverImage = Boolean(sanitizeImageUrl(design.ribbonBgImage));
  const useImageBg = hasCustomCoverImage || (design.bgMode === 'image' && Boolean(safeBgImage));
  const displayedTitle = ribbonTitle.trim() || coverTitle;
  const displayedButton = ribbonButtonText.trim();

  const cardOpacity = Math.min(0.95, Math.max(0, design.ribbonCardOpacity));
  const cardPanelStyle: React.CSSProperties = {
    backgroundColor: hexWithAlpha(darkTheme ? '#182436' : design.bgColor, cardOpacity),
    borderColor: hexWithAlpha(gold, cardOpacity > 0.08 ? 0.56 : 0),
    boxShadow: cardOpacity > 0.08 ? '0 10px 28px rgba(46,58,47,0.08)' : 'none',
  };

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const handleOpen = () => {
    if (stage !== 'sealed') return;
    onStartOpen();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setStage('opening');
      schedule(onOpened, 260);
      return;
    }

    setStage('pulling');
    schedule(() => {
      setStage('releasing');
    }, 520);
    schedule(() => {
      setStage('opening');
    }, 1120);
    schedule(() => {
      onOpened();
    }, 2200);
  };

  const isPulling = stage !== 'sealed';
  const isReleasing = stage === 'releasing' || stage === 'opening';
  const isOpening = stage === 'opening';

  const satinBandStyle: React.CSSProperties = {
    background: `linear-gradient(180deg,
      color-mix(in srgb, ${ribbonAccent} 80%, white) 0%,
      ${ribbonAccent} 18%,
      color-mix(in srgb, ${ribbonAccent} 62%, white) 36%,
      ${ribbonAccent} 58%,
      color-mix(in srgb, ${ribbonAccent} 76%, black) 88%,
      color-mix(in srgb, ${ribbonAccent} 88%, black) 100%)`,
    boxShadow: isReleasing
      ? '0 14px 26px rgba(0,0,0,0.14), inset 0 1px 0 rgba(255,255,255,0.34)'
      : '0 4px 12px rgba(24,32,25,0.22), inset 0 1px 0 rgba(255,255,255,0.34)',
  };

  const renderExactCoverHalf = (side: 'left' | 'right') => {
    const isSolid = !hasCustomCoverImage && design.bgMode === 'solid';
    const isGradient = !hasCustomCoverImage && design.bgMode === 'gradient';
    const gradientBg =
      design.bgGradientDir === 'radial'
        ? `radial-gradient(circle at 50% 35%, ${design.bgColor} 0%, ${design.bgColor2} 100%)`
        : `linear-gradient(${design.bgGradientDir}, ${design.bgColor} 0%, ${design.bgColor2} 100%)`;

    return (
      <div
        className={`pointer-events-none absolute inset-0 overflow-hidden ${
          !useImageBg && design.bgMode === 'preset' ? 'silk-paper' : ''
        }`}
        style={{
          backgroundColor: design.bgColor,
          backgroundImage: isGradient ? gradientBg : isSolid ? 'none' : undefined,
        }}
        aria-hidden="true"
      >
        {useImageBg && effectiveCoverImage && (
          <div
            className="absolute top-0 bottom-0 w-[200%]"
            style={{
              left: side === 'left' ? 0 : '-100%',
            }}
          >
            <img
              src={effectiveCoverImage}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
          </div>
        )}

        {useImageBg && effectiveCoverImage && (
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: hexWithAlpha(design.bgOverlayColor, design.bgOverlayOpacity),
            }}
          />
        )}

        <div
          className="absolute inset-y-0 w-8 transition-opacity duration-500"
          style={{
            [side === 'left' ? 'right' : 'left']: 0,
            background:
              side === 'left'
                ? 'linear-gradient(90deg, transparent, rgba(20,28,22,0.16))'
                : 'linear-gradient(270deg, transparent, rgba(20,28,22,0.16))',
            opacity: isOpening ? 1 : 0,
          }}
        />

        <div
          className="absolute inset-y-0 w-px transition-opacity duration-300"
          style={{
            [side === 'left' ? 'right' : 'left']: 0,
            backgroundColor: hexWithAlpha(ribbonGold, 0.72),
            opacity: isReleasing ? 0.9 : 0,
          }}
        />
      </div>
    );
  };

  const idLoopDark = `loopDark-${uid}`;
  const idLoopFront = `loopFront-${uid}`;
  const idTailSilk = `tailSilk-${uid}`;
  const idGoldCoin = `goldCoin-${uid}`;
  const idKnotSilk = `knotSilk-${uid}`;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Sampul undangan — ketuk pita untuk membuka"
      style={{ pointerEvents: isOpening ? 'none' : 'auto' }}
      onClick={handleOpen}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          backgroundColor: design.outerBgColor,
          opacity: isOpening ? 0 : 1,
        }}
        aria-hidden="true"
      />

      <div
        className="relative h-full w-full max-w-[520px] overflow-hidden shadow-[0_0_80px_rgba(30,40,32,0.28)]"
        style={isOpening ? { perspective: '1400px' } : undefined}
      >
        {/* LEFT FULL-COVER DOOR PANEL + SLENDER HORIZONTAL SILK RIBBON */}
        <div
          className="absolute inset-y-0 left-0 w-1/2"
          style={
            isOpening
              ? {
                  transformOrigin: 'left center',
                  transform: 'translate3d(-103%, 0, 0) rotateY(10deg)',
                  transition: 'transform 1.05s cubic-bezier(0.76, 0, 0.24, 1)',
                  backfaceVisibility: 'hidden',
                }
              : undefined
          }
        >
          {renderExactCoverHalf('left')}

          <div
            className="pointer-events-none absolute left-0 right-0 top-1/2 h-[22px] -translate-y-1/2 sm:h-[25px]"
            style={{
              ...satinBandStyle,
              transformOrigin: 'left center',
              transform: isReleasing
                ? 'translate3d(-104%, 14px, 0) rotate(-2.8deg)'
                : isPulling
                  ? 'translate3d(-4px, 0, 0) scaleY(0.92)'
                  : 'translate3d(0, 0, 0)',
              opacity: isOpening ? 0 : 1,
              transition: isReleasing
                ? 'transform 0.68s cubic-bezier(0.45, 0, 0.25, 1), box-shadow 0.4s ease, opacity 0.42s ease 0.26s'
                : 'transform 0.46s cubic-bezier(0.32, 0, 0.2, 1)',
            }}
            aria-hidden="true"
          >
            <div
              className="absolute inset-x-0 top-0 h-px opacity-85"
              style={{ backgroundColor: ribbonGold }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-px opacity-85"
              style={{ backgroundColor: ribbonGold }}
            />
            <div
              className="absolute inset-x-0 top-[4px] h-[5px] opacity-28"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.9), transparent)',
              }}
            />
          </div>
        </div>

        {/* RIGHT FULL-COVER DOOR PANEL + SLENDER HORIZONTAL SILK RIBBON */}
        <div
          className="absolute inset-y-0 right-0 w-1/2"
          style={
            isOpening
              ? {
                  transformOrigin: 'right center',
                  transform: 'translate3d(103%, 0, 0) rotateY(-10deg)',
                  transition: 'transform 1.05s cubic-bezier(0.76, 0, 0.24, 1)',
                  backfaceVisibility: 'hidden',
                }
              : undefined
          }
        >
          {renderExactCoverHalf('right')}

          <div
            className="pointer-events-none absolute left-0 right-0 top-1/2 h-[22px] -translate-y-1/2 sm:h-[25px]"
            style={{
              ...satinBandStyle,
              transformOrigin: 'right center',
              transform: isReleasing
                ? 'translate3d(104%, 14px, 0) rotate(2.8deg)'
                : isPulling
                  ? 'translate3d(4px, 0, 0) scaleY(0.92)'
                  : 'translate3d(0, 0, 0)',
              opacity: isOpening ? 0 : 1,
              transition: isReleasing
                ? 'transform 0.68s cubic-bezier(0.45, 0, 0.25, 1), box-shadow 0.4s ease, opacity 0.42s ease 0.26s'
                : 'transform 0.46s cubic-bezier(0.32, 0, 0.2, 1)',
            }}
            aria-hidden="true"
          >
            <div
              className="absolute inset-x-0 top-0 h-px opacity-85"
              style={{ backgroundColor: ribbonGold }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-px opacity-85"
              style={{ backgroundColor: ribbonGold }}
            />
            <div
              className="absolute inset-x-0 top-[4px] h-[5px] opacity-28"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.9), transparent)',
              }}
            />
          </div>
        </div>

        {/* UPPER COVER TITLE (optional via Editor Cover Depan) */}
        {showTitleCard && (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 bottom-1/2 z-20 flex flex-col items-center justify-end px-7 pb-[64px] text-center sm:pb-[74px]"
            style={{
              opacity: isPulling ? 0 : 1,
              transform: isPulling ? 'translate3d(0, -14px, 0)' : 'translate3d(0, 0, 0)',
              transition: 'opacity 0.42s ease, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <div
              className="w-full max-w-[330px] rounded-2xl border px-5 py-5 sm:px-6 sm:py-6"
              style={cardPanelStyle}
            >
              <p
                className="font-display text-[10.5px] font-semibold tracking-[0.26em] uppercase sm:text-[11px]"
                style={{ color: accent }}
              >
                {displayedTitle}
              </p>
              <h1
                className={`font-display mt-2.5 font-semibold leading-[1.16] tracking-[0.05em] ${
                  design.showShimmer ? 'gold-shimmer-text' : ''
                }`}
                style={{
                  fontSize: `${Math.min(44, Math.max(16, design.coupleNameSize || 26))}px`,
                  color: !design.showShimmer ? accent : undefined,
                }}
              >
                {brideShort}
                <span
                  className="font-editorial mx-1.5 font-normal italic"
                  style={{
                    fontSize: `${Math.round(Math.min(44, Math.max(16, design.coupleNameSize || 26)) * 0.78)}px`,
                    color: gold,
                  }}
                >
                  &amp;
                </span>
                {groomShort}
              </h1>
              <div className="mx-auto my-3 flex w-24 items-center gap-2">
                <span className="h-px flex-1 opacity-65" style={{ backgroundColor: gold }} />
                <span className="h-1 w-1 rotate-45" style={{ backgroundColor: gold }} />
                <span className="h-px flex-1 opacity-65" style={{ backgroundColor: gold }} />
              </div>
              <p
                className="font-display text-[11px] font-semibold tracking-[0.18em] uppercase sm:text-xs"
                style={{ color: accent }}
              >
                {dateLabel}
              </p>
            </div>
          </div>
        )}

        {/* OPTIONAL TAP BUTTON BELOW RIBBON (hidden when text is cleared) */}
        {displayedButton && (
          <div
            className="absolute inset-x-0 bottom-0 top-1/2 z-20 flex flex-col items-center justify-start px-7 pt-[112px] text-center sm:pt-[124px]"
            style={{
              opacity: isPulling ? 0 : 1,
              transform: isPulling ? 'translate3d(0, 14px, 0)' : 'translate3d(0, 0, 0)',
              transition: 'opacity 0.42s ease, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpen();
              }}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border px-5 py-2 font-display text-[10px] font-semibold tracking-[0.2em] uppercase shadow-[0_6px_18px_rgba(46,58,47,0.16)] transition-transform hover:scale-[1.03] active:scale-[0.97]"
              style={{
                backgroundColor: hexWithAlpha(ivory, 0.92),
                borderColor: hexWithAlpha(ribbonGold, 0.85),
                color: ribbonAccent,
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: ribbonGold }}
                aria-hidden="true"
              />
              <span>{displayedButton}</span>
            </button>
          </div>
        )}

        {/* CENTER COUTURE FRENCH SATIN BOW & REAL UNTYING STREAMS */}
        <div
          className="absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
          style={{ pointerEvents: isPulling ? 'none' : 'auto' }}
        >
          {isPulling && (
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 240 44"
                className="absolute right-0 -top-[16px] h-[36px] w-[220px] overflow-visible"
                style={{
                  transformOrigin: 'right center',
                  animation: 'ribbon-pull-left 0.96s cubic-bezier(0.22, 1, 0.36, 1) 0.14s both',
                  filter: 'drop-shadow(0 6px 10px rgba(20,28,22,0.22))',
                }}
              >
                <path
                  d="M240 20 C195 14, 145 30, 88 21 C54 16, 28 24, 4 27 L18 16 L0 9 C38 8, 76 11, 114 14 C162 18, 200 7, 240 12 Z"
                  fill={ribbonAccent}
                />
                <path
                  d="M240 12 C200 7, 162 18, 114 14 C76 11, 38 8, 0 9"
                  fill="none"
                  stroke={ribbonGold}
                  strokeWidth="0.8"
                  strokeOpacity="0.9"
                />
                <path
                  d="M240 20 C195 14, 145 30, 88 21 C54 16, 28 24, 4 27"
                  fill="none"
                  stroke={ribbonGold}
                  strokeWidth="0.7"
                  strokeOpacity="0.75"
                />
              </svg>

              <svg
                viewBox="0 0 240 44"
                className="absolute left-0 -top-[16px] h-[36px] w-[220px] overflow-visible"
                style={{
                  transformOrigin: 'left center',
                  animation: 'ribbon-pull-right 0.96s cubic-bezier(0.22, 1, 0.36, 1) 0.14s both',
                  filter: 'drop-shadow(0 6px 10px rgba(20,28,22,0.22))',
                }}
              >
                <path
                  d="M0 20 C45 14, 95 30, 152 21 C186 16, 212 24, 236 27 L222 16 L240 9 C202 8, 164 11, 126 14 C78 18, 40 7, 0 12 Z"
                  fill={ribbonAccent}
                />
                <path
                  d="M0 12 C40 7, 78 18, 126 14 C164 11, 202 8, 240 9"
                  fill="none"
                  stroke={ribbonGold}
                  strokeWidth="0.8"
                  strokeOpacity="0.9"
                />
                <path
                  d="M0 20 C45 14, 95 30, 152 21 C186 16, 212 24, 236 27"
                  fill="none"
                  stroke={ribbonGold}
                  strokeWidth="0.7"
                  strokeOpacity="0.75"
                />
              </svg>
            </div>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpen();
            }}
            aria-label={displayedButton}
            className="group relative flex cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4"
            style={{ outlineColor: ribbonGold }}
          >
            <svg
              viewBox="0 0 320 220"
              className={`h-[172px] w-[250px] overflow-visible drop-shadow-[0_8px_18px_rgba(24,32,25,0.28)] transition-transform duration-300 group-hover:scale-[1.03] group-active:scale-[0.98] sm:h-[188px] sm:w-[274px] ${
                stage === 'sealed' ? 'animate-bow-breathe' : ''
              }`}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={idLoopDark} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1A221B" stopOpacity="0.48" />
                  <stop offset="65%" stopColor={ribbonAccent} />
                  <stop offset="100%" stopColor="#1A221B" stopOpacity="0.28" />
                </linearGradient>
                <linearGradient id={idLoopFront} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
                  <stop offset="32%" stopColor="#FFFFFF" stopOpacity="0.08" />
                  <stop offset="68%" stopColor="#000000" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
                </linearGradient>
                <linearGradient id={idTailSilk} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0E140F" stopOpacity="0.32" />
                  <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.1" />
                  <stop offset="60%" stopColor="#000000" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#0E140F" stopOpacity="0.36" />
                </linearGradient>
                <linearGradient id={idKnotSilk} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0E140F" stopOpacity="0.35" />
                  <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.24" />
                  <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.08" />
                  <stop offset="80%" stopColor="#000000" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#0E140F" stopOpacity="0.36" />
                </linearGradient>
                <linearGradient id={idGoldCoin} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F5E5B8" />
                  <stop offset="38%" stopColor={ribbonGold} />
                  <stop offset="72%" stopColor="#FFF2CE" />
                  <stop offset="100%" stopColor={ribbonGold} />
                </linearGradient>
              </defs>

              {/* LEFT LONG DRAPED TAIL */}
              <g
                style={{
                  transformOrigin: '150px 109px',
                  animation:
                    stage === 'sealed' ? 'tail-sway-left 5.2s ease-in-out infinite' : 'none',
                }}
              >
                <g
                  style={{
                    transformOrigin: '150px 109px',
                    transform: isReleasing
                      ? 'translate(-88px, 68px) rotate(34deg) scaleY(1.1)'
                      : isPulling
                        ? 'translate(-30px, 24px) rotate(22deg) scaleY(1.06)'
                        : 'translate(0, 0)',
                    opacity: isReleasing ? 0 : 1,
                    transition: isReleasing
                      ? 'transform 0.56s cubic-bezier(0.45, 0, 0.25, 1), opacity 0.36s ease 0.16s'
                      : 'transform 0.48s cubic-bezier(0.32, 0, 0.2, 1)',
                  }}
                >
                  <path
                    d="M152 108 C142 134, 126 164, 102 198 L121 206 C140 171, 152 140, 160 112 Z"
                    fill={ribbonAccent}
                  />
                  <path
                    d="M152 108 C142 134, 126 164, 102 198 L121 206 C140 171, 152 140, 160 112 Z"
                    fill={`url(#${idTailSilk})`}
                  />
                  <path
                    d="M152 108 C142 134, 126 164, 102 198 M160 112 C152 140, 140 171, 121 206"
                    fill="none"
                    stroke={ribbonGold}
                    strokeWidth="0.7"
                    strokeOpacity="0.82"
                  />
                </g>
              </g>

              {/* RIGHT LONG DRAPED TAIL */}
              <g
                style={{
                  transformOrigin: '170px 109px',
                  animation:
                    stage === 'sealed' ? 'tail-sway-right 5.6s ease-in-out infinite' : 'none',
                }}
              >
                <g
                  style={{
                    transformOrigin: '170px 109px',
                    transform: isReleasing
                      ? 'translate(88px, 68px) rotate(-34deg) scaleY(1.1)'
                      : isPulling
                        ? 'translate(30px, 24px) rotate(-22deg) scaleY(1.06)'
                        : 'translate(0, 0)',
                    opacity: isReleasing ? 0 : 1,
                    transition: isReleasing
                      ? 'transform 0.56s cubic-bezier(0.45, 0, 0.25, 1), opacity 0.36s ease 0.16s'
                      : 'transform 0.48s cubic-bezier(0.32, 0, 0.2, 1)',
                  }}
                >
                  <path
                    d="M168 108 C178 136, 194 166, 219 201 L200 209 C180 173, 168 142, 160 112 Z"
                    fill={ribbonAccent}
                  />
                  <path
                    d="M168 108 C178 136, 194 166, 219 201 L200 209 C180 173, 168 142, 160 112 Z"
                    fill={`url(#${idTailSilk})`}
                  />
                  <path
                    d="M168 108 C178 136, 194 166, 219 201 M160 112 C168 142, 180 173, 200 209"
                    fill="none"
                    stroke={ribbonGold}
                    strokeWidth="0.7"
                    strokeOpacity="0.82"
                  />
                </g>
              </g>

              {/* LEFT FRENCH SILK LOOP */}
              <g
                style={{
                  transformOrigin: '150px 107px',
                  transform: isReleasing
                    ? 'translateX(4px) scaleX(0.08) scaleY(0.28) rotate(-4deg)'
                    : isPulling
                      ? 'translateX(6px) scaleX(0.38) scaleY(0.62) rotate(-5deg)'
                      : 'none',
                  opacity: isReleasing ? 0 : 1,
                  transition: isReleasing
                    ? 'transform 0.38s cubic-bezier(0.5, 0, 0.75, 0), opacity 0.24s ease 0.12s'
                    : 'transform 0.48s cubic-bezier(0.32, 0, 0.2, 1)',
                }}
              >
                <path
                  d="M150 105 C118 76, 54 68, 42 96 C34 114, 58 130, 148 112 Z"
                  fill={ribbonAccent}
                />
                <path
                  d="M150 105 C118 76, 54 68, 42 96 C34 114, 58 130, 148 112 Z"
                  fill={`url(#${idLoopDark})`}
                />
                <path
                  d="M149 102 C122 68, 56 58, 38 89 C32 99, 44 108, 72 108 C100 108, 128 106, 149 108 Z"
                  fill={ribbonAccent}
                />
                <path
                  d="M149 102 C122 68, 56 58, 38 89 C32 99, 44 108, 72 108 C100 108, 128 106, 149 108 Z"
                  fill={`url(#${idLoopFront})`}
                />
                <path
                  d="M142 103 C112 78, 66 72, 46 89"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.4"
                  strokeOpacity="0.28"
                  strokeLinecap="round"
                />
                <path
                  d="M142 106 C114 96, 82 95, 56 100"
                  fill="none"
                  stroke="#000000"
                  strokeWidth="1"
                  strokeOpacity="0.2"
                  strokeLinecap="round"
                />
                <path
                  d="M149 102 C122 68, 56 58, 38 89 C34 96, 39 104, 54 107"
                  fill="none"
                  stroke={ribbonGold}
                  strokeWidth="0.75"
                  strokeOpacity="0.86"
                />
              </g>

              {/* RIGHT FRENCH SILK LOOP */}
              <g
                style={{
                  transformOrigin: '170px 107px',
                  transform: isReleasing
                    ? 'translateX(-4px) scaleX(0.08) scaleY(0.28) rotate(4deg)'
                    : isPulling
                      ? 'translateX(-6px) scaleX(0.38) scaleY(0.62) rotate(5deg)'
                      : 'none',
                  opacity: isReleasing ? 0 : 1,
                  transition: isReleasing
                    ? 'transform 0.38s cubic-bezier(0.5, 0, 0.75, 0), opacity 0.24s ease 0.12s'
                    : 'transform 0.48s cubic-bezier(0.32, 0, 0.2, 1)',
                }}
              >
                <path
                  d="M170 105 C202 76, 266 68, 278 96 C286 114, 262 130, 172 112 Z"
                  fill={ribbonAccent}
                />
                <path
                  d="M170 105 C202 76, 266 68, 278 96 C286 114, 262 130, 172 112 Z"
                  fill={`url(#${idLoopDark})`}
                />
                <path
                  d="M171 102 C198 68, 264 58, 282 89 C288 99, 276 108, 248 108 C220 108, 192 106, 171 108 Z"
                  fill={ribbonAccent}
                />
                <path
                  d="M171 102 C198 68, 264 58, 282 89 C288 99, 276 108, 248 108 C220 108, 192 106, 171 108 Z"
                  fill={`url(#${idLoopFront})`}
                />
                <path
                  d="M178 103 C208 78, 254 72, 274 89"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.4"
                  strokeOpacity="0.28"
                  strokeLinecap="round"
                />
                <path
                  d="M178 106 C206 96, 238 95, 264 100"
                  fill="none"
                  stroke="#000000"
                  strokeWidth="1"
                  strokeOpacity="0.2"
                  strokeLinecap="round"
                />
                <path
                  d="M171 102 C198 68, 264 58, 282 89 C286 96, 281 104, 266 107"
                  fill="none"
                  stroke={ribbonGold}
                  strokeWidth="0.75"
                  strokeOpacity="0.86"
                />
              </g>

              {/* SLENDER PINCHED SILK KNOT WRAP */}
              <g
                style={{
                  transformOrigin: '160px 107px',
                  transform: isReleasing
                    ? 'scaleX(1.32) scaleY(0.22)'
                    : isPulling
                      ? 'scaleX(0.74) scaleY(1.06)'
                      : 'none',
                  opacity: isReleasing ? 0 : 1,
                  transition: isReleasing
                    ? 'transform 0.42s cubic-bezier(0.55, 0, 0.85, 0.35), opacity 0.28s ease 0.14s'
                    : 'transform 0.4s cubic-bezier(0.32, 0, 0.2, 1)',
                }}
              >
                <path
                  d="M148 92 Q160 89 172 92 L170 123 Q160 126 150 123 Z"
                  fill={ribbonAccent}
                  stroke={ribbonGold}
                  strokeWidth="0.7"
                  strokeOpacity="0.78"
                />
                <path
                  d="M148 92 Q160 89 172 92 L170 123 Q160 126 150 123 Z"
                  fill={`url(#${idKnotSilk})`}
                />
              </g>

              {/* PETITE GOLD-RIMMED SEAL CHARM */}
              {sealGlyph.trim() && (
                <g
                  style={{
                    transformOrigin: '160px 107px',
                    transform: isReleasing
                      ? 'translateY(-22px) scale(1.12) rotate(-6deg)'
                      : isPulling
                        ? 'scale(1.05)'
                        : 'none',
                    opacity: isReleasing ? 0 : 1,
                    transition: isReleasing
                      ? 'transform 0.44s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.34s ease 0.08s'
                      : 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <circle cx="160" cy="107" r="15.5" fill={`url(#${idGoldCoin})`} />
                  <circle
                    cx="160"
                    cy="107"
                    r="13.2"
                    fill={darkTheme ? '#182436' : '#FCFBF7'}
                    stroke={ribbonAccent}
                    strokeWidth="0.6"
                    strokeOpacity="0.45"
                  />
                  <text
                    x="160"
                    y={sealGlyph.trim().length > 1 ? '111' : '113'}
                    textAnchor="middle"
                    style={{
                      fontFamily:
                        sealGlyph.trim().length > 1
                          ? "var(--font-display, 'Cinzel', Georgia, serif)"
                          : "'Noto Serif SC', 'Songti SC', Georgia, serif",
                      fontSize: sealGlyph.trim().length > 1 ? '9px' : '15.5px',
                      fontWeight: sealGlyph.trim().length > 1 ? 600 : 300,
                      letterSpacing: sealGlyph.trim().length > 1 ? '0.04em' : undefined,
                      fill: ribbonAccent,
                    }}
                  >
                    {sealGlyph.trim().slice(0, 4)}
                  </text>
                </g>
              )}
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
