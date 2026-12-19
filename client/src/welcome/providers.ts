import { audiomackSong } from "./audiomack";
import { appleUrl, type Query } from "@shared/music";
import { localMatches, search, type Track } from "./catalog";
export const playable = [
  { name: "Originals", find: async (q: string) => localMatches(q) },
  { name: "Audius", find: search },
];
export async function discover(term: string, signal: AbortSignal) {
  const results = await Promise.allSettled(
    playable.map((provider) => provider.find(artistQuery(term), signal)),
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
      const id = [
        normalize(t.artist),
        normalize(t.title),
        t.duration ?? t.id,
      ].join("/");
      if (!seen.has(id)) {
        tracks.push(t);
        seen.add(id);
      }
    }
  });
  tracks.sort(
    (a, b) =>
      relevance(term, b.title, b.artist) - relevance(term, a.title, a.artist),
  );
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
// Only expand complete artist queries. Leave partial names alone.
const aliases = new Map([
  ["wiz kid", "Wizkid"],
  ["big wiz", "Wizkid"],
  ["burnaboy", "Burna Boy"],
  ["ololade asake", "Asake"],
  ["buju bnxn", "BNXN"],
  ["bnxn fka buju", "BNXN"],
  ["ayrastarr", "Ayra Starr"],
  ["blacksherif", "Black Sherif"],
  ["unclewaffles", "Uncle Waffles"],
  ["theweeknd", "The Weeknd"],
]);
export function artistQuery(term: string) {
  return aliases.get(normalize(term)) ?? term.trim();
}

function relevance(term: string, name: string, credit: string) {
  const q = normalize(artistQuery(term));
  const title = normalize(name);
  const artist = normalize(credit);
  if (!q) return 0;
  if (artist + " " + title === q || title + " " + artist === q) return 6;
  if (title === q || title.replaceAll(" ", "") === q.replaceAll(" ", ""))
    return 5;
  if (artist === q) return 4;
  if (title.startsWith(q + " ")) return 3;
  if ((" " + artist + " ").includes(" " + q + " ")) return 2;
  return title.includes(q) ? 1 : 0;
}

function matchesCredit(artist: string, title: string, term: string) {
  const guest = title.match(/\b(?:feat|ft|featuring|with|x)\b(.+)/i)?.[1] ?? "";
  const q = normalize(artistQuery(term));
  return (
    !!q &&
    [artist, guest].some((value) =>
      (" " + normalize(value) + " ").includes(" " + q + " "),
    )
  );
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
  trackCount?: number;
  discNumber?: number;
  trackExplicitness?: string;
  collectionExplicitness?: string;
  primaryGenreName?: string;
  trackTimeMillis?: number;
  previewUrl?: string;
};
export function parseCatalog(rows: Row[], query: Query) {
  const { mode, clean, term } = query;
  const artist = mode === "artists";
  const album = mode === "albums" || mode === "releases";
  const seen = new Set<number>();
  const editions = new Set<string>();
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
      (!matchesCredit(r.artistName, name, term) ||
        !/(?:\b(?:feat|ft|featuring|with|x)\b|&|,| × )/i.test(
          r.artistName + " " + r.trackName,
        ))
    )
      return [];
    // Preserve separate profiles, editions and tracklist positions.
    if (
      !artist &&
      mode !== "tracks" &&
      r.collectionId &&
      !album &&
      r.trackTimeMillis
    ) {
      const key = JSON.stringify([
        r.collectionId,
        r.artistId,
        normalize(r.artistName),
        normalize(name),
        r.trackTimeMillis,
        r.trackExplicitness,
        r.trackNumber,
      ]);
      if (editions.has(key)) return [];
      editions.add(key);
    }
    seen.add(id);
    return [
      {
        id,
        name,
        link,
        artist: r.artistName,
        artistId: r.artistId,
        genre: r.primaryGenreName,
        preview: !!r.previewUrl,
        count: album ? r.trackCount : undefined,
        albumId: r.collectionId,
        year: r.releaseDate?.slice(0, 4),
        date: r.releaseDate || "",
        // Group exact song duplicates in discovery only. Album searches and
        // tracklists retain each release, and different versions stay separate.
        recordingKey:
          !artist &&
          !album &&
          mode !== "tracks" &&
          r.artistId &&
          r.trackTimeMillis &&
          r.trackExplicitness
            ? JSON.stringify([
                r.artistId,
                normalize(r.artistName),
                normalize(name),
                r.trackTimeMillis,
                r.trackExplicitness,
              ])
            : undefined,
        seconds: r.trackTimeMillis ? Math.round(r.trackTimeMillis / 1000) : 0,
        order: (r.discNumber || 1) * 1000 + (r.trackNumber || 0),
      },
    ];
  });
  if (mode === "releases") sorted.sort((a, b) => b.date.localeCompare(a.date));
  if (mode === "tracks") sorted.sort((a, b) => a.order - b.order);
  if (artist || mode === "songs" || mode === "albums")
    sorted.sort(
      (a, b) =>
        relevance(term, b.name, b.artist) - relevance(term, a.name, a.artist),
    );
  return sorted;
}
export function mergeRecordings(rows: ReturnType<typeof parseCatalog>) {
  const matches = new Map<string, number>();
  const merged: typeof rows = [];
  for (const row of rows) {
    const key = row.recordingKey;
    const index = key ? matches.get(key) : undefined;
    if (index === undefined) {
      if (key) matches.set(key, merged.length);
      merged.push(row);
    } else if (
      !audiomackSong(merged[index]) &&
      (audiomackSong(row) || (!merged[index].preview && row.preview))
    ) {
      merged[index] = row;
    }
  }
  return merged;
}
export async function directory(query: Query, signal: AbortSignal) {
  if (["artists", "features"].includes(query.mode))
    query = { ...query, term: artistQuery(query.term) };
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
  return mergeRecordings(parseCatalog((await response.json()).results, query));
}
