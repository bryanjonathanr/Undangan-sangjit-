export interface YouTubeTrack {
  videoId: string;
  title: string;
  subtitle: string;
  author: string;
}

/**
 * Single fixed background track (verified embeddable via YouTube oEmbed).
 */
export const FIXED_YOUTUBE_TRACK: YouTubeTrack = {
  videoId: 'AAevz83jmaY',
  title: 'You dian tian (有点甜) FingerStyle',
  subtitle: 'Lagu latar tetap',
  author: 'FingerStory',
};

export const DEFAULT_YOUTUBE_VIDEO_ID = FIXED_YOUTUBE_TRACK.videoId;

export function buildYouTubeWatchUrl(videoId: string): string {
  return /^[a-zA-Z0-9_-]{11}$/.test(videoId)
    ? `https://www.youtube.com/watch?v=${videoId}`
    : '';
}
