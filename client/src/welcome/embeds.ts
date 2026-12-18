import { artistQuery, normalize } from "./providers";
import { regions } from "@shared/music";

export type Provider = "Apple Music" | "YouTube" | "SoundCloud";
export type Player = {
  title: string;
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

function youtube(id: string) {
  return "https://www.youtube-nocookie.com/embed/" + id + "?playsinline=1";
}
export function forSong(
  song: { artist: string; name: string; id: number },
  country: string,
): Player {
  if (
    !Object.hasOwn(regions, country) ||
    !Number.isSafeInteger(song.id) ||
    song.id < 1
  )
    throw Error("Invalid catalog item");
  const key = normalize(artistQuery(song.artist)) + "/" + normalize(song.name);
  const video = videos.get(key);
  const urls: Player["urls"] = {
    "Apple Music":
      "https://embed.music.apple.com/" +
      country.toLowerCase() +
      "/song/" +
      song.id,
  };
  if (video) urls.YouTube = youtube(video);
  return {
    title: song.artist + " · " + song.name,
    provider: video ? "YouTube" : "Apple Music",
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
          encodeURIComponent(track),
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
