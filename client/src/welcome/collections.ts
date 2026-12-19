import type { Player } from "./embeds";
import { normalize } from "./providers";

// Public player paths supplied by oEmbed. The last flag records a witnessed
// track change within that embed. It never drives our queue.
const collections: [string, string, string, boolean][] = [
  [
    "Asake",
    "Mr. Money With The Vibe",
    "album/asakemusic/mr-money-with-the-vibe",
    false,
  ],
  ["Asake", "Work Of Art", "album/asakemusic/work-of-art", false],
  [
    "Audiomack Africa",
    "Naijamapiano",
    "playlist/audiomack-africa/naijamapiano",
    false,
  ],
  [
    "Ayra Starr",
    "19 & Dangerous (Deluxe)",
    "album/ayrastarr/19-dangerous-deluxe",
    false,
  ],
  ["BNXN", "Sincerely, Benson", "album/bnxn/sincerely-benson", false],
  ["Davido", "Timeless", "album/davido/timeless", false],
  ["Fireboy DML", "Playboy", "album/fireboydml/playboy", false],
  ["Rema", "Rave & Roses", "album/heisrema/rave-roses", false],
  ["The Weeknd", "After Hours", "album/the-weeknd/after-hours", false],
  ["Tyla", "TYLA", "album/tyla/tyla", true],
  [
    "Audiomack Africa",
    "Verified: Afrobeats",
    "playlist/audiomack-africa/verified-afrobeat",
    true,
  ],
];

export function matchingCollections(
  query: string,
  albumsOnly = false,
): Player[] {
  const words = normalize(query).split(" ").filter(Boolean);
  if (!words.length || words.join("").length < 2) return [];
  return collections.flatMap(([artist, name, path, advanced]): Player[] => {
    const kind = path.startsWith("album/") ? "Album" : "Playlist";
    if (albumsOnly && kind !== "Album") return [];
    const terms = normalize(
      [
        artist,
        name,
        kind,
        kind + "s",
        name === "Naijamapiano" ? "amapiano" : "",
      ].join(" "),
    ).split(" ");
    if (
      !words.every((w) =>
        terms.some((t) => t === w || (w.length >= 3 && t.startsWith(w))),
      )
    )
      return [];
    return [
      {
        title: artist + " · " + name,
        provider: "Audiomack",
        urls: { Audiomack: "https://audiomack.com/embed/" + path },
        collection: { kind, advanced },
      },
    ];
  });
}
