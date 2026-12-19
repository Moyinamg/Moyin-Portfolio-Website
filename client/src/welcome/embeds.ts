import { audiomackSong } from "./audiomack";
import { regions } from "@shared/music";

export type Provider = "Audiomack" | "Apple Music";
export type Player = {
  title: string;
  queueId?: string;
  audiomackComplete?: boolean;
  collection?: { kind: "Album" | "Playlist"; advanced: boolean };
  provider: Provider;
  urls: Partial<Record<Provider, string>>;
};

export function nextSource(player: Player): Player | undefined {
  if (player.provider === "Audiomack" && player.urls["Apple Music"])
    return { ...player, provider: "Apple Music" };
}
export function queueKey(player: Player) {
  return (
    "embed:" + (player.urls["Apple Music"] ?? player.urls[player.provider])
  );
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
  const urls: Player["urls"] = {
    "Apple Music":
      "https://embed.music.apple.com/" +
      country.toLowerCase() +
      "/song/" +
      song.id,
  };
  const audio = audiomackSong(song);
  if (audio) urls.Audiomack = audio.url;
  return {
    title: song.artist + " · " + song.name,
    audiomackComplete: audio?.completed,
    provider: audio ? "Audiomack" : "Apple Music",
    urls,
  };
}
