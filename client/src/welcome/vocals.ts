// Only add mastered releases cleared for public playback. Keep IDs stable.
export type VocalRelease = {
  id: string;
  title: string;
  artist: string;
  genre: string;
  mood?: string;
  duration: number; // whole seconds
  audio: `/records/${string}.mp3`;
  art: `/records/${string}.${"jpg" | "webp" | "png"}`;
  lyrics: string;
  credits: string;
};

export const vocalReleases: VocalRelease[] = [];
