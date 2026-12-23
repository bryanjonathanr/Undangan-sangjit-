import React, { useState } from 'react';
import { Volume2, VolumeX, ChevronUp, ChevronDown, ExternalLink, Youtube } from 'lucide-react';
import { buildYouTubeWatchUrl, FIXED_YOUTUBE_TRACK } from '../lib/youtubeTracks';

interface MusicControlProps {
  isPlaying: boolean;
  volume: number;
  youtubeError: string | null;
  onTogglePlay: () => void;
  onChangeVolume: (vol: number) => void;
}

/**
 * Compact floating play/pause control & volume popover for the single fixed YouTube track.
 */
export const MusicControl: React.FC<MusicControlProps> = ({
  isPlaying,
  volume,
  youtubeError,
  onTogglePlay,
  onChangeVolume,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Compact volume & current fixed song popover */}
      {expanded && (
        <div
          className="w-[260px] rounded-2xl border p-3.5 shadow-[0_12px_32px_rgba(46,58,47,0.2)] backdrop-blur-md"
          style={{
            borderColor: 'color-mix(in srgb, var(--gold, #B59B62) 62%, transparent)',
            backgroundColor: 'color-mix(in srgb, var(--silk-ivory, #FCFBF7) 96%, white)',
            animation: 'seal-fade-up 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div
            className="mb-2.5 flex items-center justify-between border-b pb-2"
            style={{ borderColor: 'color-mix(in srgb, var(--gold, #B59B62) 32%, transparent)' }}
          >
            <span
              className="font-display text-[11px] font-semibold tracking-[0.15em] uppercase"
              style={{ color: 'var(--crimson, #3E6247)' }}
            >
              Musik Latar
            </span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-black/5"
              style={{ color: 'var(--ink-muted, #5F715B)' }}
              aria-label="Tutup pengaturan musik"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          <div
            className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--crimson, #3E6247) 10%, transparent)',
              color: 'var(--crimson, #3E6247)',
            }}
          >
            <div className="flex min-w-0 items-center gap-2">
              <Youtube className="h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <p className="font-editorial truncate text-xs font-semibold">
                  {FIXED_YOUTUBE_TRACK.title}
                </p>
                <p
                  className="font-editorial truncate text-[10.5px]"
                  style={{ color: 'var(--ink-muted, #5F715B)' }}
                >
                  {FIXED_YOUTUBE_TRACK.author}
                </p>
              </div>
            </div>
            <a
              href={buildYouTubeWatchUrl(FIXED_YOUTUBE_TRACK.videoId)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 w-7 shrink-0 items-center justify-center rounded-lg hover:bg-black/5"
              style={{ color: 'var(--ink-muted, #5F715B)' }}
              title="Buka di YouTube"
              aria-label="Buka lagu di YouTube"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {youtubeError && (
            <p className="font-editorial mt-2 rounded-lg bg-[#8F223B]/10 px-2.5 py-1.5 text-[10.5px] leading-snug text-[#8F223B]">
              {youtubeError}
            </p>
          )}

          <div
            className="mt-3 flex items-center gap-2 border-t pt-2.5"
            style={{ borderColor: 'color-mix(in srgb, var(--gold, #B59B62) 32%, transparent)' }}
          >
            <Volume2
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: 'var(--crimson, #3E6247)' }}
            />
            <input
              type="range"
              min={0.1}
              max={0.95}
              step={0.05}
              value={volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
              aria-label="Volume musik"
              className="h-1.5 w-full cursor-pointer"
              style={{ accentColor: 'var(--crimson, #3E6247)' }}
            />
          </div>
        </div>
      )}

      {/* Primary compact control row */}
      <div
        className="flex items-center gap-1.5 rounded-full border p-1 shadow-[0_8px_24px_rgba(46,58,47,0.2)] backdrop-blur-md"
        style={{
          borderColor: 'color-mix(in srgb, var(--gold, #B59B62) 72%, transparent)',
          backgroundColor: 'color-mix(in srgb, var(--silk-ivory, #FCFBF7) 94%, white)',
        }}
      >
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex h-10 w-9 items-center justify-center rounded-full transition-colors hover:bg-black/5 focus-visible:outline-2"
          style={{ color: 'var(--crimson, #3E6247)' }}
          aria-label="Pengaturan volume musik"
          title="Musik & volume"
        >
          {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#FCFBF7] shadow-inner transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            background: 'var(--crimson, #3E6247)',
          }}
          aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
          title={isPlaying ? 'Jeda musik' : 'Putar musik'}
        >
          {isPlaying && (
            <span
              className="pointer-events-none absolute -inset-1 rounded-full border animate-ping opacity-35 motion-reduce:hidden"
              style={{ borderColor: 'var(--gold, #B59B62)' }}
              aria-hidden="true"
            />
          )}
          {isPlaying ? (
            <div className="flex h-4 items-end gap-[2.5px]" aria-hidden="true">
              <span
                className="w-[2.5px] rounded-full bg-[#FCFBF7]"
                style={{ height: '14px', animation: 'eq-bar 0.9s ease-in-out infinite' }}
              />
              <span
                className="w-[2.5px] rounded-full bg-[#E9CF8D]"
                style={{ height: '16px', animation: 'eq-bar 0.7s ease-in-out infinite 0.2s' }}
              />
              <span
                className="w-[2.5px] rounded-full bg-[#FCFBF7]"
                style={{ height: '12px', animation: 'eq-bar 1.05s ease-in-out infinite 0.35s' }}
              />
            </div>
          ) : (
            <VolumeX className="h-[18px] w-[18px]" />
          )}
        </button>
      </div>
    </div>
  );
};
