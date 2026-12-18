export const regions = {
  NG: "Nigeria",
  GH: "Ghana",
  ZA: "South Africa",
  US: "United States",
  GB: "United Kingdom",
  CA: "Canada",
  KE: "Kenya",
  FR: "France",
  IN: "India",
  BR: "Brazil",
  AU: "Australia",
};
export const modes = {
  artists: "Artists",
  songs: "Songs",
  albums: "Albums",
  releases: "Newest",
  tracks: "Tracklist",
  popular: "Artist songs",
  features: "Features",
};
export type Mode = keyof typeof modes;
export type Query = {
  mode: Mode;
  term: string;
  country: string;
  clean: boolean;
};
export function appleUrl({ mode, term, country, clean }: Query) {
  const lookup = ["releases", "tracks", "popular"].includes(mode);
  if (
    !Object.hasOwn(modes, mode) ||
    !Object.hasOwn(regions, country) ||
    !term.trim() ||
    term.length > 100 ||
    (lookup && !/^\d{1,15}$/.test(term))
  )
    throw Error("Invalid catalog request");
  const entity =
    mode === "artists"
      ? "musicArtist"
      : ["albums", "releases"].includes(mode)
        ? "album"
        : "song";
  const params = new URLSearchParams({
    country,
    entity,
    limit: "200",
    explicit: clean ? "No" : "Yes",
  });
  if (lookup) {
    params.set("id", term);
    if (mode === "releases") params.set("sort", "recent");
  } else {
    params.set("media", "music");
    params.set("term", term);
  }
  return (
    "https://itunes.apple.com/" + (lookup ? "lookup" : "search") + "?" + params
  );
}
