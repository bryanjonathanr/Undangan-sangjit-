import React, { useEffect, useRef } from 'react';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  setVolume: (volume: number) => void;
  loadVideoById: (args: { videoId: string; startSeconds?: number }) => void;
  cueVideoById: (args: { videoId: string; startSeconds?: number }) => void;
  destroy: () => void;
}

interface YTGlobal {
  Player: new (
    element: HTMLElement | string,
    options: {
      height: string | number;
      width: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
        onError?: (event: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTGlobal> | null = null;

function loadYouTubeIframeApi(): Promise<YTGlobal> {
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YTGlobal>((resolve, reject) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') prevCallback();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        reject(new Error('YouTube Player API gagal dimuat.'));
      }
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        apiPromise = null;
        reject(new Error('Tidak dapat memuat YouTube Player.'));
      };
      document.head.appendChild(script);
    }
  });

  return apiPromise;
}

interface YouTubeAudioPlayerProps {
  videoId: string;
  playing: boolean;
  volume: number; // 0 to 1
  onPlayingChange: (isPlaying: boolean) => void;
  onError: (message: string | null) => void;
}

/**
 * Offscreen visually-hidden YouTube IFrame API audio engine.
 * Keeps standard 200x113 dimensions (not display:none) so YouTube permits playback.
 */
export const YouTubeAudioPlayer: React.FC<YouTubeAudioPlayerProps> = ({
  videoId,
  playing,
  volume,
  onPlayingChange,
  onError,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const readyRef = useRef(false);
  const activeVideoRef = useRef<string>(videoId);
  const playingRef = useRef(playing);
  const volumeRef = useRef(volume);
  const onPlayingChangeRef = useRef(onPlayingChange);
  const onErrorRef = useRef(onError);

  playingRef.current = playing;
  volumeRef.current = volume;
  onPlayingChangeRef.current = onPlayingChange;
  onErrorRef.current = onError;

  useEffect(() => {
    let cancelled = false;
    if (!videoId || !containerRef.current) return;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !containerRef.current || playerRef.current) return;
        const playerEl = document.createElement('div');
        containerRef.current.innerHTML = '';
        containerRef.current.appendChild(playerEl);

        activeVideoRef.current = videoId;
        playerRef.current = new YT.Player(playerEl, {
          width: 200,
          height: 113,
          videoId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            loop: 1,
            playlist: videoId,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (ev) => {
              if (cancelled) return;
              readyRef.current = true;
              ev.target.setVolume(Math.round(volumeRef.current * 100));
              if (playingRef.current) {
                ev.target.playVideo();
              }
            },
            onStateChange: (ev) => {
              if (cancelled) return;
              if (ev.data === 0) {
                // Loop seamlessly when video ends
                ev.target.playVideo();
              } else if (ev.data === 1) {
                onErrorRef.current(null);
                onPlayingChangeRef.current(true);
              } else if (ev.data === 2) {
                onPlayingChangeRef.current(false);
              }
            },
            onError: () => {
              if (cancelled) return;
              onErrorRef.current(
                'Audio YouTube belum bisa diputar di halaman ini. Coba ketuk tombol putar atau buka langsung di YouTube.'
              );
              onPlayingChangeRef.current(false);
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          onErrorRef.current('Koneksi ke YouTube gagal. Periksa jaringan lalu coba lagi.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []); // Initialize YouTube player once

  // Handle track changes
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current || !videoId) return;
    if (activeVideoRef.current === videoId) return;
    activeVideoRef.current = videoId;
    onErrorRef.current(null);
    if (playingRef.current) {
      player.loadVideoById({ videoId, startSeconds: 0 });
    } else {
      player.cueVideoById({ videoId, startSeconds: 0 });
    }
  }, [videoId]);

  // Handle play / pause toggle
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    try {
      if (playing) {
        player.setVolume(Math.round(volumeRef.current * 100));
        player.playVideo();
      } else {
        player.pauseVideo();
      }
    } catch {
      // Ignore transient player errors
    }
  }, [playing]);

  // Handle volume updates
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    try {
      player.setVolume(Math.round(volume * 100));
    } catch {
      // Ignore transient volume errors
    }
  }, [volume]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore destroy errors
        }
        playerRef.current = null;
        readyRef.current = false;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed -bottom-[260px] -right-[260px] h-[113px] w-[200px] overflow-hidden opacity-0"
      aria-hidden="true"
    />
  );
};
