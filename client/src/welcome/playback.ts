import { originals, search, type Track } from "./catalog";
import { artistQuery, normalize } from "./providers";

type Song = { artist: string; name: string; seconds: number };
export function isPreview(title: string) {
  return /\b(preview|snippet|teaser)\b/i.test(title);
}

// The directory provides metadata, not a streaming license. Never substitute a
// fuzzy search hit, shortened clip or a remix for a requested recording.
export function bestMatch(song: Song, candidates: Track[]) {
  const artist = normalize(artistQuery(song.artist));
  const title = normalize(song.name);
  if (!artist || !title || !song.seconds) return;
  let best: Track | undefined;
  let score = -Infinity;
  for (const t of candidates) {
    if (!t.duration || isPreview(t.title) || t.derivative) continue;
    const delta = Math.abs(t.duration - song.seconds);
    if (delta > Math.min(6, song.seconds * 0.05)) continue;
    const name = normalize(t.title);
    const direct = normalize(t.artist) === artist;
    if (
      !(direct && title === name) &&
      name !== artist + " " + title &&
      name !== title + " " + artist
    )
      continue;
    const priority =
      (!t.link ? 40 : direct && t.verifiedUploader ? 30 : direct ? 20 : 10) -
      delta;
    if (priority > score) {
      score = priority;
      best = t;
    }
  }
  return best;
}

export async function resolveSong(song: Song, signal: AbortSignal) {
  const local = bestMatch(song, originals);
  if (local) return local;
  const uploads = await search(
    artistQuery(song.artist) + " " + song.name,
    signal,
  );
  const match = bestMatch(song, uploads);
  return match && { ...match, catalogArtist: song.artist };
}
