import { audiomackSong } from "./audiomack";
import { artistQuery, normalize } from "./providers";
import { regions } from "@shared/music";

export type Provider = "Audiomack" | "Apple Music" | "YouTube" | "SoundCloud";
export type Player = {
  title: string;
  queueId?: string;
  audiomackComplete?: boolean;
  collection?: { kind: "Album" | "Playlist"; advanced: boolean };
  startOnReady?: boolean;
  soundMatch?: { account: string; title: string; seconds: number };
  provider: Provider;
  urls: Partial<Record<Provider, string>>;
};

// Exact credits and editions only. Titles and channels checked in YouTube's
// official player. An embeddable video can still be restricted by territory.
const videos = new Map([
  ["davido/fall", "3Iyuym-Gci0"],
  ["burna boy/last last", "421w1j87fEM"],
  ["burna boy/on the low", "Ecl8Aod0Tl0"],
  ["wizkid/essence feat tems", "jipQpjUA_o8"],
  ["rema/calm down", "CQLsdm1ZYAw"],
  ["rema/bad commando", "FhhuOw_ypy0"],
  ["adele/hello", "YQHsXMglC9A"],
  ["the weeknd/blinding lights", "fHI8X4OXluQ"],
  ["billie eilish/bad guy", "DyDfgMOUjCI"],
  ["lady gaga/poker face", "bESGLojNYSo"],
  ["onerepublic/counting stars", "hT_nvWreIhg"],
  ["ed sheeran/perfect", "2Vv-BfVoq4g"],
]);

// These public track widgets returned the artist and title in the player.
// Availability, preview limits and playback rights remain provider-controlled.
export const soundcloud = new Map<string, [string, number]>([
  ["burna boy/last last", ["burnaboy/last-last", 172]],
  ["burna boy/on the low", ["burnaboy/on-the-low", 186]],
  ["burna boy/alone", ["burnaboy/alone", 222]],
  ["burna boy/ye", ["burnaboy/ye", 232]],
  ["ayra starr/rush", ["ayrastarr/rush", 185]],
  ["fireboy dml/peru", ["fireboydml/peru", 152]],
  ["rema/dumebi", ["heisrema/dumebi", 180]],
  ["rema/bad commando", ["heisrema/bad-commando", 105]],
  ["rema/calm down", ["heisrema/calm-down", 220]],
]);

export function nextSource(player: Player): Player | undefined {
  // SoundCloud is opt-in. Widget metadata has not established audio delivery.
  const order: Provider[] = ["SoundCloud", "YouTube", "Apple Music"];
  const provider = order
    .slice(
      player.provider === "Audiomack" ? 1 : order.indexOf(player.provider) + 1,
    )
    .find((p) => player.urls[p]);
  if (provider) return { ...player, provider };
}
export function queueKey(player: Player) {
  return (
    "embed:" + (player.urls["Apple Music"] ?? player.urls[player.provider])
  );
}

function youtube(id: string) {
  return "https://www.youtube-nocookie.com/embed/" + id + "?playsinline=1";
}
export function forSong(
  song: {
    artist: string;
    name: string;
    id: number;
    artistId?: number;
    seconds?: number;
  },
  country: string,
): Player {
  if (
    !Object.hasOwn(regions, country) ||
    !Number.isSafeInteger(song.id) ||
    song.id < 1
  )
    throw Error("Invalid catalog item");
  const key =
    normalize(artistQuery(song.artist)) +
    "/" +
    normalize(song.name).replace(/\b(?:featuring|ft) /g, "feat ");
  const video = videos.get(key);
  const urls: Player["urls"] = {
    "Apple Music":
      "https://embed.music.apple.com/" +
      country.toLowerCase() +
      "/song/" +
      song.id,
  };
  const audio = audiomackSong(song);
  if (audio) urls.Audiomack = audio.url;
  if (video) urls.YouTube = youtube(video);
  const [path, seconds] = soundcloud.get(key) ?? [];
  const soundMatch =
    path &&
    seconds &&
    song.seconds &&
    Math.abs(seconds - song.seconds) <= 3 &&
    key !== "burna boy/alone"
      ? { account: path.split("/")[0], title: song.name, seconds: song.seconds }
      : undefined;
  if (path && (soundMatch || !song.seconds))
    urls.SoundCloud = fromPublicLink("https://soundcloud.com/" + path)?.urls
      .SoundCloud;
  return {
    title: song.artist + " · " + song.name,
    soundMatch,
    audiomackComplete: audio?.completed,
    provider: audio?.completed
      ? "Audiomack"
      : video
        ? "YouTube"
        : "Apple Music",
    urls,
  };
}

// Never frame arbitrary input or forward a visitor's private sharing tokens.
export function fromPublicLink(input: string): Player | undefined {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port)
    return;
  const host = url.hostname.replace(/^www\./, "");
  if (host === "soundcloud.com" && /^\/[\w-]+\/[\w-]+\/?$/.test(url.pathname)) {
    const track = "https://soundcloud.com" + url.pathname;
    return {
      title: url.pathname.slice(1).replace("/", " · "),
      provider: "SoundCloud",
      urls: {
        SoundCloud:
          "https://w.soundcloud.com/player/?auto_play=false&url=" +
          encodeURIComponent(track) +
          "&single_active=true&show_reposts=false",
      },
    };
  }
  const id =
    host === "youtu.be"
      ? url.pathname.slice(1)
      : ["youtube.com", "music.youtube.com"].includes(host) &&
          url.pathname === "/watch"
        ? url.searchParams.get("v")
        : null;
  if (id && /^[\w-]{11}$/.test(id))
    return {
      title: "Video",
      provider: "YouTube",
      urls: { YouTube: youtube(id) },
    };
}

// Only selected recordings reach our server. Keep the catalog search and
// verified native path independent of YouTube quota or SDK availability.
export async function discoverVideo(
  player: Player,
  id: number,
  country: string,
  clean: boolean,
  signal: AbortSignal,
): Promise<Player> {
  if (player.urls.YouTube || signal.aborted) return player;
  try {
    const query = new URLSearchParams({
      id: String(id),
      country,
      clean: String(clean),
    });
    const response = await fetch("/api/youtube?" + query, { signal });
    if (!response.ok) return player;
    const { videoId } = await response.json();
    if (typeof videoId === "string" && /^[\w-]{11}$/.test(videoId))
      return {
        ...player,
        provider: player.provider === "Audiomack" ? "Audiomack" : "YouTube",
        urls: { ...player.urls, YouTube: youtube(videoId) },
      };
  } catch {
    /* A timeout or missing key leaves all prior options intact. */
  }
  return player;
}

export type Sound = {
  user?: { permalink?: string; verified?: boolean; username?: string };
  title?: string;
  duration?: number;
  policy?: string;
  streamable?: boolean;
};
export function eligibleSound(
  sound: Sound | null,
  match: NonNullable<Player["soundMatch"]>,
) {
  return (
    !!sound &&
    sound.user?.verified === true &&
    sound.user.permalink === match.account &&
    normalize(sound.title ?? "") === normalize(match.title) &&
    sound.streamable === true &&
    (sound.policy === "ALLOW" || sound.policy === "MONETIZE") &&
    Math.abs((sound.duration ?? 0) / 1000 - match.seconds) <= 3
  );
}
