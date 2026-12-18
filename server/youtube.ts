import type { RequestHandler } from "express";
import { regions } from "../shared/music.js";

type Song = { artistName: string; trackName: string; trackTimeMillis: number };
type Video = {
  id: string;
  snippet: {
    title: string;
    channelTitle: string;
    liveBroadcastContent: string;
    categoryId: string;
  };
  contentDetails: {
    duration: string;
    regionRestriction?: { allowed?: string[]; blocked?: string[] };
    contentRating?: { ytRating?: string };
  };
  status: { embeddable: boolean; privacyStatus: string; uploadStatus: string };
};

function normalize(s: string) {
  return s
    .normalize("NFD")
    .replace(new RegExp("\\p{M}", "gu"), "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(new RegExp("[^\\p{L}\\p{N}]+", "gu"), " ")
    .trim();
}
function names(s: string) {
  return s
    .split(/\s*(?:,|&|×|\s+x\s+|\b(?:feat(?:uring)?|ft)\.?\s+)\s*/i)
    .map(normalize)
    .filter(Boolean);
}
function seconds(value: string) {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value);
  return m
    ? Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0)
    : 0;
}

// Require a complete edition and credit match. A channel name is a signal,
// never proof of artist ownership. Do not label results as verified.
type Stage =
  | "catalog"
  | "search"
  | "eligibility"
  | "region"
  | "channel"
  | "credits"
  | "duration";
export function matchVideo(
  song: Song,
  country: string,
  videos: Video[],
  progress?: (stage: Stage) => void,
) {
  const [base, ...guests] = song.trackName.split(
    /\s*[(\[]?\b(?:feat(?:uring)?|ft)\.?\s+/i,
  );
  const artists = Array.from(
    new Set([...names(song.artistName), ...names(guests.join(","))]),
  );
  const title = normalize(base);
  const duration = song.trackTimeMillis / 1000;
  if (!artists.length || !title || !Number.isFinite(duration) || duration <= 0)
    return;
  const credit = artists.join(" ");
  const expected = new Set([
    credit + " " + title,
    title + " " + credit,
    [artists[0], title, ...artists.slice(1)].join(" "),
  ]);
  let best: string | undefined,
    difference = Infinity;
  for (const v of videos) {
    const { snippet: s, contentDetails: c, status } = v;
    if (
      !/^[\w-]{11}$/.test(v.id) ||
      !s ||
      !c ||
      !status?.embeddable ||
      status.privacyStatus !== "public" ||
      status.uploadStatus !== "processed" ||
      s.categoryId !== "10" ||
      s.liveBroadcastContent !== "none" ||
      c.contentRating?.ytRating === "ytAgeRestricted"
    )
      continue;
    progress?.("region");
    const region = c.regionRestriction;
    if (
      region?.blocked?.includes(country) ||
      (region?.allowed && !region.allowed.includes(country))
    )
      continue;
    progress?.("channel");
    const channel = normalize(s.channelTitle)
      .replace(/(?: *vevo| topic| official)$/, "")
      .replaceAll(" ", "");
    if (channel !== artists[0].replaceAll(" ", "")) continue;
    progress?.("credits");
    const raw = normalize(s.title);
    const cleaned = raw
      .replace(
        /\b(?:official (?:music video|video|audio|visuali[sz]er|lyric video)|feat(?:uring)?|ft)\b/g,
        " ",
      )
      .replace(/\s+/g, " ")
      .trim();
    if (
      !expected.has(cleaned) &&
      cleaned !== [title, ...artists.slice(1)].join(" ")
    )
      continue;
    progress?.("duration");
    const length = seconds(c.duration);
    const delta = Math.abs(length - duration);
    if (!length || delta > Math.min(10, duration * 0.05) || delta >= difference)
      continue;
    best = v.id;
    difference = delta;
  }
  return best;
}

type Result = {
  state: "match" | "none" | "limit" | "unavailable" | "disabled";
  videoId?: string;
  stage?: Stage;
};
const dailyLimit = 80;
const pacific = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
});
export function createDiscovery(request = fetch, now = Date.now) {
  // Vercel instances do not share memory. Google's per-project quota is the
  // global backstop. Limit bursts and reserve headroom on each warm instance.
  let day = "",
    searches = 0,
    blockedUntil = 0;
  let recent: number[] = [];
  const cache = new Map<string, { expires: number; result: Result }>();
  const pending = new Map<string, Promise<Result>>();
  async function discover(
    id: string,
    country: string,
    clean: boolean,
    key: string,
  ): Promise<Result> {
    const start = now();
    const current = pacific.format(start);
    if (day !== current) {
      day = current;
      searches = 0;
      blockedUntil = 0;
    }
    const token = [id, country, clean].join("/");
    for (const [k, v] of Array.from(cache))
      if (v.expires <= start) cache.delete(k);
    const hit = cache.get(token);
    if (hit) return hit.result;
    const active = pending.get(token);
    if (active) return active;
    recent = recent.filter((t) => t > start - 60000);
    if (blockedUntil > start || searches >= dailyLimit || recent.length >= 6)
      return { state: "limit" };
    recent.push(start);
    const signal = AbortSignal.timeout(6500);
    async function google(
      method: "search" | "videos",
      params: Record<string, string>,
    ) {
      const url = new URL(
        "https://youtube.googleapis.com/youtube/v3/" + method,
      );
      url.search = new URLSearchParams(params).toString();
      const response = await request(url, {
        headers: { "X-Goog-Api-Key": key },
        redirect: "error",
        signal,
      });
      if (!response.ok) {
        const reason = (await response.json().catch(() => null))?.error
          ?.errors?.[0]?.reason;
        if (
          reason === "quotaExceeded" ||
          reason === "dailyLimitExceeded" ||
          reason === "dailyLimitExceededUnreg"
        )
          searches = dailyLimit;
        else if (
          response.status === 429 ||
          response.status === 403 ||
          response.status === 400
        )
          blockedUntil = now() + 60000;
        throw Error("Provider unavailable");
      }
      return (await response.json()).items;
    }
    async function resolve(): Promise<Result> {
      // Resolve the catalog ID server-side so this cannot become a general search proxy.
      const apple = await request(
        "https://itunes.apple.com/lookup?" +
          new URLSearchParams({ id, country, entity: "song" }),
        { signal, redirect: "error" },
      );
      if (!apple.ok) throw Error();
      const song = (await apple.json()).results?.find(
        (r: { trackId: number }) => r.trackId === Number(id),
      );
      if (
        !song ||
        song.kind !== "song" ||
        !song.trackTimeMillis ||
        !song.artistName ||
        !song.trackName ||
        (clean &&
          (song.trackExplicitness === "explicit" ||
            song.collectionExplicitness === "explicit"))
      )
        return { state: "none", stage: "catalog" };
      if (searches >= dailyLimit || blockedUntil > now())
        return { state: "limit" };
      searches++;
      const rows = await google("search", {
        part: "snippet",
        type: "video",
        videoCategoryId: "10",
        videoEmbeddable: "true",
        videoSyndicated: "true",
        regionCode: country,
        safeSearch: clean ? "strict" : "moderate",
        maxResults: "20",
        fields: "items(id/videoId)",
        q: song.artistName + " " + song.trackName,
      });
      const ids: string[] = rows
        .map((r: { id: { videoId: string } }) => r.id.videoId)
        .filter((id: string) => /^[\w-]{11}$/.test(id));
      if (!ids.length) return { state: "none", stage: "search" };
      const videos = await google("videos", {
        part: "snippet,status,contentDetails",
        id: ids.join(","),
        fields:
          "items(id,snippet(title,channelTitle,categoryId,liveBroadcastContent),status(embeddable,privacyStatus,uploadStatus),contentDetails(duration,regionRestriction,contentRating/ytRating))",
      });
      // Retain only a coarse rejection reason, never response bodies or request credentials.
      const stages: Stage[] = [
        "eligibility",
        "region",
        "channel",
        "credits",
        "duration",
      ];
      let index = 0;
      const videoId = matchVideo(
        song,
        country,
        videos.filter((v: Video) => ids.includes(v.id)),
        (stage) => {
          index = Math.max(index, stages.indexOf(stage));
        },
      );
      return videoId
        ? { state: "match", videoId }
        : { state: "none", stage: stages[index] };
    }
    const work = resolve()
      .catch((): Result => ({
        state:
          searches >= dailyLimit || blockedUntil > now()
            ? "limit"
            : "unavailable",
      }))
      .then((result) => {
        if (result.state === "match" || result.state === "none") {
          if (cache.size >= 120) cache.delete(cache.keys().next().value!);
          cache.set(token, {
            result,
            expires: now() + (result.videoId ? 6 * 3600000 : 900000),
          });
        }
        return result;
      })
      .finally(() => pending.delete(token));
    pending.set(token, work);
    return work;
  }
  return discover;
}
const discover = createDiscovery();
export const youtube: RequestHandler = async (req, res) => {
  res.set("Cache-Control", "private, no-store");
  const { id, country, clean } = req.query;
  if (
    typeof id !== "string" ||
    !/^\d{1,15}$/.test(id) ||
    typeof country !== "string" ||
    !Object.hasOwn(regions, country) ||
    !["true", "false"].includes(String(clean)) ||
    typeof clean !== "string"
  ) {
    res.sendStatus(400);
    return;
  }
  const key = process.env.YOUTUBE_API_KEY;
  if (
    !key ||
    process.env.VERCEL_ENV !== "preview" ||
    process.env.VERCEL_GIT_COMMIT_REF !== "moyin-universe"
  ) {
    res.json({ state: "disabled" });
    return;
  }
  res.json(await discover(id, country, clean === "true", key));
};
