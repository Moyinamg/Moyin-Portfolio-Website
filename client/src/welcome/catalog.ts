export type Track = {
  id: string;
  title: string;
  artist: string;
  art: string;
  genre: string;
  link?: string;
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
    genre: ["Afrobeats", "Amapiano", "Lo-fi", "Soul", "Instrumentals"][i],
    art: "/records/" + id + ".webp",
  };
});
const api = "https://api.audius.co/v1/tracks/";
const app = "app_name=MoyinAMG";
export function source(t: Track) {
  return t.link
    ? api + encodeURIComponent(t.id) + "/stream?" + app
    : "/records/" + t.id + ".mp3";
}
export function localMatches(term: string) {
  const q = term.trim().toLowerCase();
  return originals.filter((t) =>
    [t.artist, t.title, t.genre, "Instrumentals"]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
}
type Upload = {
  id: string;
  title: string;
  user: { name: string };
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
): Promise<Track[]> {
  const response = await fetch(
    api + "search?" + app + "&limit=24&query=" + encodeURIComponent(term),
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
      t.is_unlisted ||
      !t.user?.name ||
      !t.title ||
      !t.permalink?.startsWith("/") ||
      !art?.startsWith("https://")
    )
      return [];
    return [
      {
        id: t.id,
        title: t.title,
        artist: t.user.name,
        genre: t.genre,
        art,
        link: "https://audius.co" + t.permalink,
      },
    ];
  });
}
