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
];

export function audiomackSong(song: {
  id: number;
  artistId?: number;
  artist: string;
  name: string;
  seconds?: number;
}) {
  const entry = catalog.find(
    (e) =>
      e.ids.includes(song.id) &&
      song.artistId === e.artistId &&
      song.artist.trim().toLowerCase() === e.artist.toLowerCase() &&
      song.name.trim().toLowerCase() === e.title.toLowerCase() &&
      song.seconds !== undefined &&
      Math.abs(song.seconds - e.seconds) <= 2,
  );
  if (entry)
    return {
      url: "https://audiomack.com/embed/" + entry.path,
      completed: entry.completed,
    };
}
