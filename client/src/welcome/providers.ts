import { appleUrl, type Query } from "@shared/music";
import { localMatches, search, type Track } from "./catalog";
export const playable = [
  { name: "Originals", find: async (q: string) => localMatches(q) },
  { name: "Audius", find: search },
];
export async function discover(term: string, signal: AbortSignal) {
  const results = await Promise.allSettled(
    playable.map((provider) => provider.find(term, signal)),
  );
  const seen = new Set<string>();
  const tracks: Track[] = [];
  const failed: string[] = [];
  results.forEach((r, i) => {
    if (r.status === "rejected") {
      failed.push(playable[i].name);
      return;
    }
    for (const t of r.value) {
      const id = normalize(t.artist) + "/" + normalize(t.title);
      if (!seen.has(id)) {
        tracks.push(t);
        seen.add(id);
      }
    }
  });
  return { tracks, failed };
}
export function normalize(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(new RegExp("[^\\p{L}\\p{N}]+", "gu"), " ")
    .trim();
}
export const destinations = {
  "Apple Music": (q: string, region: string) =>
    "https://music.apple.com/" + region.toLowerCase() + "/search?term=" + q,
  Spotify: (q: string) => "https://open.spotify.com/search/" + q,
  SoundCloud: (q: string) => "https://soundcloud.com/search?q=" + q,
  "YouTube Music": (q: string) => "https://music.youtube.com/search?q=" + q,
  Deezer: (q: string) => "https://www.deezer.com/search/" + q,
};
type Row = {
  wrapperType: string;
  artistName: string;
  artistId: number;
  artistLinkUrl?: string;
  artistViewUrl?: string;
  trackName?: string;
  collectionName?: string;
  trackId?: number;
  collectionId?: number;
  trackViewUrl?: string;
  collectionViewUrl?: string;
  releaseDate?: string;
  trackNumber?: number;
  discNumber?: number;
  trackExplicitness?: string;
  collectionExplicitness?: string;
  primaryGenreName?: string;
  trackTimeMillis?: number;
};
export function parseCatalog(rows: Row[], query: Query) {
  const { mode, clean, term } = query;
  const artist = mode === "artists";
  const album = mode === "albums" || mode === "releases";
  const seen = new Set<number>();
  const sorted = rows.flatMap((r) => {
    if (r.wrapperType !== (artist ? "artist" : album ? "collection" : "track"))
      return [];
    if (
      clean &&
      (r.trackExplicitness === "explicit" ||
        r.collectionExplicitness === "explicit")
    )
      return [];
    const id = artist ? r.artistId : album ? r.collectionId : r.trackId;
    const name = artist ? r.artistName : album ? r.collectionName : r.trackName;
    const link = artist
      ? r.artistLinkUrl || r.artistViewUrl
      : album
        ? r.collectionViewUrl
        : r.trackViewUrl;
    if (
      !id ||
      !name ||
      !r.artistName ||
      seen.has(id) ||
      !link ||
      !/^https:\/\/(music|itunes)\.apple\.com\//.test(link)
    )
      return [];
    if (
      mode === "features" &&
      (!normalize(r.trackName + " " + r.artistName).includes(normalize(term)) ||
        !/(?:\b(?:feat|ft|featuring|with|x)\b|&|,| × )/i.test(
          r.artistName + " " + r.trackName,
        ))
    )
      return [];
    seen.add(id);
    return [
      {
        id,
        name,
        link,
        artist: r.artistName,
        artistId: r.artistId,
        genre: r.primaryGenreName,
        albumId: r.collectionId,
        year: r.releaseDate?.slice(0, 4),
        date: r.releaseDate || "",
        seconds: r.trackTimeMillis ? Math.round(r.trackTimeMillis / 1000) : 0,
        order: (r.discNumber || 1) * 1000 + (r.trackNumber || 0),
      },
    ];
  });
  if (mode === "releases") sorted.sort((a, b) => b.date.localeCompare(a.date));
  if (mode === "tracks") sorted.sort((a, b) => a.order - b.order);
  if (artist)
    sorted.sort(
      (a, b) =>
        Number(normalize(b.name) === normalize(term)) -
        Number(normalize(a.name) === normalize(term)),
    );
  return sorted;
}
export async function directory(query: Query, signal: AbortSignal) {
  const url = appleUrl(query);
  let response: Response;
  try {
    response = await fetch(url, {
      signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
  } catch {
    if (signal.aborted) throw Error();
    const params = new URLSearchParams({
      ...query,
      clean: String(query.clean),
    });
    response = await fetch("/api/catalog?" + params, { signal });
  }
  if (!response.ok) throw Error(String(response.status));
  return parseCatalog((await response.json()).results, query);
}
