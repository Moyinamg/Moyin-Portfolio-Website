import { playbackStarts } from "./audiomackStarts";

// Manually reviewed Audiomack oEmbed songs only. Never construct slugs from
// search terms or load an iframe URL supplied by a catalog response.
type Entry = {
  ids: number[];
  artistId: number;
  artist: string;
  title: string;
  seconds: number;
  path: string;
  completed: boolean;
};
const catalog: Entry[] = [
  ...playbackStarts.map(([artist, title, artistId, ids, seconds, path]) => ({
    artist,
    title,
    artistId,
    ids,
    seconds,
    path,
    completed: false,
  })),
  {
    ids: [6829859054],
    artistId: 1758818320,
    artist: "SAMAD",
    title: "PRAY",
    seconds: 166,
    path: "SAMAD/song/pray-8534020",
    completed: true,
  },
  {
    ids: [1642898573, 1675381085],
    artistId: 1536429348,
    artist: "Ayra Starr",
    title: "Rush",
    seconds: 186,
    path: "song/ayrastarr/rush",
    completed: false,
  },
  {
    ids: [1699082734, 1717680248, 1772394901],
    artistId: 1552925732,
    artist: "Tyla",
    title: "Water",
    seconds: 201,
    path: "song/tyla/water",
    completed: false,
  },
  {
    ids: [1471704175, 1440862803, 1440854049, 1822898484],
    artistId: 260414340,
    artist: "OneRepublic",
    title: "Counting Stars",
    seconds: 258,
    path: "song/onerepublic/counting-stars",
    completed: false,
  },
  {
    ids: [1670245875, 1619425410],
    artistId: 290814601,
    artist: "KAROL G",
    title: "PROVENZA",
    seconds: 208,
    path: "song/karolg/provenza",
    completed: false,
  },
  {
    ids: [1688642838, 1716622286],
    artistId: 1436064480,
    artist: "Asake",
    title: "Lonely At The Top",
    seconds: 158,
    path: "song/asakemusic/lonely-at-the-top",
    completed: false,
  },
  {
    ids: [1636748672],
    artistId: 1436064480,
    artist: "Asake",
    title: "Terminator",
    seconds: 156,
    path: "song/asakemusic/terminator",
    completed: false,
  },
  {
    ids: [1745016096, 1759258445, 1759261970],
    artistId: 1536429348,
    artist: "Ayra Starr",
    title: "Commas",
    seconds: 158,
    path: "song/ayrastarr/commas",
    completed: false,
  },
  {
    ids: [1667892665],
    artistId: 1536429348,
    artist: "Ayra Starr",
    title: "Sability",
    seconds: 167,
    path: "song/ayrastarr/sability",
    completed: false,
  },
  {
    ids: [1700368205],
    artistId: 1485819772,
    artist: "Black Sherif",
    title: "YAYA",
    seconds: 194,
    path: "song/black-sherif/yaya",
    completed: false,
  },
  {
    ids: [1684352077, 1703820785],
    artistId: 1347142581,
    artist: "BNXN",
    title: "PRAY",
    seconds: 178,
    path: "song/bnxn/pray",
    completed: false,
  },
  {
    ids: [1623677811, 1749166881],
    artistId: 591899010,
    artist: "Burna Boy",
    title: "Last Last",
    seconds: 173,
    path: "song/burna-boy/last-last",
    completed: false,
  },
  {
    ids: [1614063459, 1683358629, 1817650098, 1817652942],
    artistId: 1304716885,
    artist: "Rema",
    title: "Calm Down",
    seconds: 220,
    path: "song/heisrema/calm-down",
    completed: false,
  },
  {
    ids: [1685912942, 1746784088, 1780900333],
    artistId: 973237091,
    artist: "King Promise",
    title: "Terminator",
    seconds: 235,
    path: "song/kingpromise/terminator",
    completed: false,
  },
  {
    ids: [1621817894, 1754637010, 1781153876],
    artistId: 260414340,
    artist: "OneRepublic",
    title: "I Ain't Worried",
    seconds: 149,
    path: "song/onerepublic/i-aint-worried",
    completed: false,
  },
  {
    ids: [1532252603],
    artistId: 1413909060,
    artist: "Tems",
    title: "Free Mind",
    seconds: 248,
    path: "song/temsbaby/free-mind",
    completed: false,
  },
  {
    ids: [1499378607, 1499386265, 1505683988],
    artistId: 479756766,
    artist: "The Weeknd",
    title: "Blinding Lights",
    seconds: 201,
    path: "song/the-weeknd/blinding-lights",
    completed: false,
  },
  {
    ids: [1717680438, 1737135342, 1772394906],
    artistId: 1552925732,
    artist: "Tyla",
    title: "Butterflies",
    seconds: 163,
    path: "song/tyla/butterflies",
    completed: false,
  },
  {
    ids: [1717680439, 1772394907],
    artistId: 1552925732,
    artist: "Tyla",
    title: "On and On",
    seconds: 168,
    path: "song/tyla/on-and-on",
    completed: false,
  },
  {
    ids: [1717680252, 1737135340, 1772394903],
    artistId: 1552925732,
    artist: "Tyla",
    title: "Truth or Dare",
    seconds: 191,
    path: "song/tyla/truth-or-dare",
    completed: false,
  },
];
const byTrackId = new Map(
  catalog.flatMap((entry) => entry.ids.map((id) => [id, entry] as const)),
);

export function audiomackSong(song: {
  id: number;
  artistId?: number;
  artist: string;
  name: string;
  seconds?: number;
}) {
  const entry = byTrackId.get(song.id);
  if (
    entry &&
    song.artistId === entry.artistId &&
    song.artist.trim().toLowerCase() === entry.artist.toLowerCase() &&
    song.name.trim().toLowerCase() === entry.title.toLowerCase() &&
    song.seconds !== undefined &&
    Math.abs(song.seconds - entry.seconds) <= 2
  )
    return {
      url: "https://audiomack.com/embed/" + entry.path,
      completed: entry.completed,
    };
}
