import { test } from "node:test";
import assert from "node:assert/strict";
import { appleUrl, type Query } from "../shared/music";
import { parseCatalog } from "../client/src/welcome/providers";
import { localMatches, source } from "../client/src/welcome/catalog";

const query: Query = {
  country: "NG",
  term: "Example",
  mode: "artists",
  clean: true,
};
const row = {
  wrapperType: "artist",
  artistName: "Example",
  artistId: 1,
  artistLinkUrl: "https://music.apple.com/ng/artist/1",
};
const song = {
  ...row,
  wrapperType: "track",
  trackName: "Test",
  trackId: 5,
  trackNumber: 2,
  trackViewUrl: "https://music.apple.com/ng/song/5",
};
test("Regional requests preserve Unicode, reject invalid IDs and keep the host fixed", () => {
  const url = new URL(appleUrl({ ...query, term: "Beyoncé & JAY-Z" }));
  assert.equal(url.hostname, "itunes.apple.com");
  assert.equal(url.searchParams.get("term"), "Beyoncé & JAY-Z");
  assert.equal(url.searchParams.get("country"), "NG");
  assert.throws(() =>
    appleUrl({ ...query, mode: "tracks", term: "1&country=GB" }),
  );
  assert.throws(() => appleUrl({ ...query, country: "unknown" }));
});
test("Artist matches rank ahead of partial names and duplicate IDs are removed", () => {
  const rows = parseCatalog(
    [{ ...row, artistName: "Example Band", artistId: 2 }, row, row],
    query,
  );
  assert.deepEqual(
    rows.map((r) => r.id),
    [1, 2],
  );
});
test("Discography requests and release sorting keep the newest collection first", () => {
  const q: Query = { ...query, mode: "releases", term: "1" };
  assert.equal(new URL(appleUrl(q)).searchParams.get("sort"), "recent");
  const collection = {
    ...row,
    wrapperType: "collection",
    collectionViewUrl: "https://music.apple.com/ng/album/1",
    collectionName: "Test",
  };
  assert.deepEqual(
    parseCatalog(
      [
        { ...collection, collectionId: 1, releaseDate: "2022-01-01" },
        { ...collection, collectionId: 2, releaseDate: "2025-01-01" },
      ],
      q,
    ).map((r) => r.id),
    [2, 1],
  );
});
test("Tracklist filters marked material, external hosts and parent entries and respects track order", () => {
  const q: Query = { ...query, term: "1", mode: "tracks" };
  const rows = [
    song,
    row,
    { ...song, trackId: 6, trackNumber: 1 },
    { ...song, trackId: 7, trackExplicitness: "explicit" },
    {
      ...song,
      trackId: 8,
      trackViewUrl: "https://music.apple.com.example.org/",
    },
  ];
  assert.deepEqual(
    parseCatalog(rows, q).map((r) => r.id),
    [6, 5],
  );
  assert.equal(parseCatalog(rows, { ...q, clean: false }).length, 3);
  assert.deepEqual(parseCatalog([], q), []);
});
test("Collaborations require a guest or joint credit", () => {
  assert.deepEqual(
    parseCatalog(
      [song, { ...song, trackId: 6, artistName: "Example & Another" }],
      { ...query, mode: "features" },
    ).map((r) => r.id),
    [6],
  );
});
test("Unreleased album tracks cannot play as original instrumentals", () => {
  assert.equal(localMatches("No Ordinary Girl").length, 0);
  assert.equal(source(localMatches("Afterglow")[0]), "/records/afterglow.mp3");
});
