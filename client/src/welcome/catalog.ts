import { vocalReleases } from "./vocals";
export type Track = {
  id: string;
  title: string;
  artist: string;
  art: string;
  genre: string;
  link?: string;
  catalogArtist?: string;
  verifiedUploader?: boolean;
  derivative?: boolean;
  mood?: string;
  duration?: number;
};
export const genres = [
  "Afrobeats",
  "Nigerian Gospel",
  "Gospel",
  "Amapiano",
  "R&B",
  "Pop",
  "Hip-Hop",
  "Jazz",
  "Classical",
  "Lo-fi",
  "Soul",
  "Instrumentals",
];
export const originals: Track[] = [
  "Afterglow",
  "Lagoon",
  "Paper",
  "Blue Hour",
  "Soft Light",
].map((title, i) => {
  const id = title.toLowerCase().replace(" ", "");
  return {
    id,
    title,
    artist: "Moyin AMG Originals",
    mood: ["Radiant", "Late night", "Dreamy", "Reflective", "Tender"][i],
    duration: [77, 72, 101, 90, 114][i],
    genre: ["Afrobeats", "Amapiano", "Lo-fi", "Soul", "Instrumentals"][i],
    art: "/records/" + id + ".webp",
  };
});
originals.push(...vocalReleases);
export const fallbackArt = "/records/monogram.svg";
const api = "https://api.audius.co/v1/tracks/";
const app = "app_name=MoyinAMG";
export function source(t: Track) {
  const release = vocalReleases.find((r) => r.id === t.id);
  return t.link
    ? api + encodeURIComponent(t.id) + "/stream?" + app
    : (release?.audio ?? "/records/" + t.id + ".mp3");
}
export function localMatches(term: string) {
  const q = term.trim().toLowerCase();
  return originals.filter((t) =>
    [t.artist, t.title, t.genre, "audio" in t ? "Vocals" : "Instrumentals"]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
}
type Upload = {
  duration: number;
  mood?: string;
  id: string;
  title: string;
  user: { name: string; is_verified?: boolean };
  is_available?: boolean;
  remix_of?: { tracks?: unknown[] };
  cover_original_song_title?: string;
  is_ai_generated?: boolean;
  genre: string;
  permalink: string;
  artwork?: { "150x150"?: string; "480x480"?: string };
  allowed_api_keys?: string[];
  is_streamable?: boolean;
  is_stream_gated: boolean;
  access?: { stream: boolean };
  is_unlisted?: boolean;
};
export async function search(
  term: string,
  signal: AbortSignal,
  limit = 24,
): Promise<Track[]> {
  const response = await fetch(
    api +
      "search?" +
      app +
      "&limit=" +
      limit +
      "&query=" +
      encodeURIComponent(term),
    { signal, credentials: "omit" },
  );
  if (!response.ok) throw Error("Search unavailable");
  const { data }: { data: Upload[] } = await response.json();
  return data.flatMap((t) => {
    const art = t.artwork?.["480x480"] || t.artwork?.["150x150"];
    if (
      t.allowed_api_keys?.length ||
      !t.access?.stream ||
      t.is_stream_gated ||
      t.is_streamable === false ||
      t.is_available === false ||
      t.is_unlisted ||
      !t.user?.name ||
      !t.title ||
      !t.permalink?.startsWith("/") ||
      !t.id
    )
      return [];
    return [
      {
        id: t.id,
        title: t.title,
        artist: t.user.name,
        verifiedUploader: t.user.is_verified,
        derivative: Boolean(
          t.remix_of?.tracks?.length ||
          t.cover_original_song_title ||
          t.is_ai_generated,
        ),
        genre: t.genre,
        duration: t.duration,
        mood: t.mood,
        art: art?.startsWith("https://") ? art : fallbackArt,
        link: "https://audius.co" + t.permalink,
      },
    ];
  });
}
export function time(seconds = 0) {
  return seconds
    ? Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")
    : "";
}
