import { originals, search, source, type Track } from "./catalog";
import { artistQuery, normalize } from "./providers";

type Song = { artist: string; name: string; seconds: number };
export function isPreview(title: string) {
  return /\b(preview|snippet|teaser)\b/i.test(title);
}

function credits(value: string) {
  return value
    .split(/\s*(?:,|&|×|\b(?:featuring|feat|ft)\.?\s+|\s+x\s+)\s*/i)
    .map((s) => normalize(artistQuery(s)))
    .filter(Boolean);
}
function parts(song: Song) {
  const split = song.name.split(/\s*[(\[]?(?:\bfeat(?:uring)?|\bft)\.?\s+/i);
  return {
    title: normalize(split[0]),
    names: Array.from(
      new Set([
        ...credits(song.artist),
        ...credits(split.slice(1).join(",")).map((s) => s.trim()),
      ]),
    ),
  };
}

// Preserve version and guest credits. Only discard technical suffixes, never
// labels such as cover, live, sped up, instrumental or remix.
function rank(song: Song, candidates: Track[]) {
  const { title, names } = parts(song);
  if (!names.length || !title || !song.seconds) return [];
  const artists = names.join(" ");
  const reversed = [...names].reverse().join(" ");
  const expected = new Set([
    artists + " " + title,
    title + " " + artists,
    reversed + " " + title,
    title + " " + reversed,
    [names[0], title, ...names.slice(1)].join(" "),
  ]);
  // Uploaders put guests before or after the title. Match complete credits
  // without dropping version labels, guest names or changing the title.
  for (const separator of [" x ", " and "]) {
    const group = names.join(separator);
    expected.add(group + " " + title);
    expected.add(title + " " + group);
    if (names.length > 1)
      expected.add(
        names[0] + " " + title + " " + names.slice(1).join(separator),
      );
  }
  return candidates
    .flatMap((t) => {
      if (!t.duration || isPreview(t.title) || t.derivative) return [];
      const delta = Math.abs(t.duration - song.seconds);
      if (delta > Math.min(6, song.seconds * 0.05)) return [];
      const raw = t.title.replace(
        /\s*\((?:320(?:kbps)?|official audio|lyrics?)\)\s*$/i,
        "",
      );
      const name = normalize(raw)
        .replace(/(?:^| )(?:feat(?:uring)?|ft) /g, " ")
        .trim();
      const direct = credits(t.artist).join(" ") === artists;
      const lead = normalize(artistQuery(t.artist)) === names[0];
      if (
        !(direct && title === name) &&
        !expected.has(name) &&
        !(lead && expected.has(names[0] + " " + name))
      )
        return [];
      const priority =
        (!t.link
          ? 40
          : (direct || lead) && t.verifiedUploader
            ? 30
            : direct
              ? 20
              : 10) - delta;
      return [{ t, priority }];
    })
    .sort((a, b) => b.priority - a.priority)
    .map((x) => x.t);
}
export function bestMatch(song: Song, candidates: Track[]) {
  return rank(song, candidates)[0];
}

export function queries(song: Song) {
  const { names, title } = parts(song);
  return Array.from(
    new Set([
      artistQuery(song.artist) + " " + song.name,
      names[0] + " " + title,
      names[0],
    ]),
  )
    .filter(
      (q, i) =>
        i === 0 || normalize(q) !== normalize(song.artist + " " + song.name),
    )
    .slice(0, 3);
}

const cache = new Map<string, { until: number; tracks: Track[] }>();
async function lookup(q: string, signal: AbortSignal) {
  const hit = cache.get(q);
  if (hit && hit.until > Date.now()) return hit.tracks;
  const tracks = await search(q, signal, 75);
  if (cache.size >= 60) cache.delete(cache.keys().next().value!);
  cache.set(q, { until: Date.now() + 120000, tracks });
  return tracks;
}

// Confirm the browser can load media, without starting playback or retaining
// signed URLs. Metadata alone from the catalog cannot establish this.
export function canLoad(t: Track, signal: AbortSignal) {
  if (signal.aborted) return Promise.resolve(false);
  return new Promise<boolean>((resolve) => {
    const audio = new Audio();
    const cancel = () => finish(false);
    const timer = setTimeout(cancel, 6500);
    function finish(ok: boolean) {
      clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
      audio.onloadedmetadata = audio.onerror = null;
      audio.removeAttribute("src");
      audio.load();
      resolve(ok);
    }
    signal.addEventListener("abort", cancel, { once: true });
    audio.preload = "metadata";
    audio.onloadedmetadata = () =>
      finish(
        Number.isFinite(audio.duration) &&
          !!t.duration &&
          Math.abs(audio.duration - t.duration) < 4,
      );
    audio.onerror = cancel;
    audio.src = source(t);
  });
}

// A matching title on a fan account is not enough to replace a provider
// player. Keep those uploads available for deliberate selection in Records.
export function preferredMatches(song: Song, tracks: Track[]) {
  const lead = parts(song).names[0];
  return rank(song, tracks).filter(
    (t) =>
      !t.link ||
      (t.verifiedUploader &&
        credits(t.artist)[0] === lead &&
        !/\b(cover|lyrics?|karaoke|remix|instrumental|sped up|slowed)\b/i.test(
          t.title,
        )),
  );
}

export async function resolveSong(
  song: Song,
  signal: AbortSignal,
  automatic = false,
) {
  const local = bestMatch(song, originals);
  if (local && (await canLoad(local, signal))) return local;
  // Rank the combined results so a third-party upload from the first query
  // cannot preempt a verified artist match from an alias or artist search.
  const results = await Promise.allSettled(
    queries(song).map((q) =>
      lookup(q, AbortSignal.any([signal, AbortSignal.timeout(3500)])),
    ),
  );
  signal.throwIfAborted();
  if (results.every((r) => r.status === "rejected"))
    throw Error("Search unavailable");
  const tracks = results.flatMap((r) =>
    r.status === "fulfilled" ? r.value : [],
  );
  const tried = new Set<string>();
  for (const track of automatic
    ? preferredMatches(song, tracks)
    : rank(song, tracks)) {
    signal.throwIfAborted();
    if (tried.has(track.id)) continue;
    tried.add(track.id);
    if (await canLoad(track, signal))
      return { ...track, catalogArtist: song.artist };
  }
  signal.throwIfAborted();
  return undefined;
}
