import { test } from "node:test";
import assert from "node:assert/strict";
import { appleUrl, type Query } from "../shared/music";
import { artistQuery, parseCatalog } from "../client/src/welcome/providers";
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

test("Artist aliases expand only complete queries and distinct profiles survive", () => {
  assert.equal(artistQuery("Big Wiz"), "Wizkid");
  assert.equal(artistQuery("BlackSherif"), "Black Sherif");
  assert.equal(artistQuery("Big Wiz remix"), "Big Wiz remix");
  const artists = parseCatalog(
    [
      { ...row, artistName: "Beyoncé Band" },
      { ...row, artistName: "Beyoncé", artistId: 2 },
      { ...row, artistName: "Beyonce", artistId: 3 },
    ],
    { ...query, term: "Beyonce" },
  );
  assert.deepEqual(
    artists.map((a) => a.id),
    [2, 3, 1],
  );
});

test("Guest credits match complete names and exclude unrelated title mentions", () => {
  const results = parseCatalog(
    [
      { ...song, artistName: "Other & Another", trackName: "Example" },
      { ...song, artistName: "Examples & Another", trackId: 6 },
      {
        ...song,
        artistName: "Other",
        trackId: 7,
        trackName: "Song (feat. Example)",
      },
    ],
    { ...query, mode: "features" },
  );
  assert.deepEqual(
    results.map((r) => r.id),
    [7],
  );
});

test("Duplicate song metadata is collapsed within a release while versions survive", () => {
  const record = { ...song, collectionId: 20, trackTimeMillis: 120000 };
  const results = parseCatalog(
    [
      record,
      { ...record, trackId: 6 },
      { ...record, trackId: 7, collectionId: 21 },
    ],
    { ...query, mode: "songs" },
  );
  assert.deepEqual(
    results.map((r) => r.id),
    [5, 7],
  );
});

test("Combined artist and title outrank a cover whose name contains both", () => {
  const found = parseCatalog(
    [
      {
        ...song,
        artistName: "Other",
        trackName: "Adele Set Fire to the Rain Piano Cover",
      },
      {
        ...song,
        artistName: "Adele",
        trackName: "Set Fire to the Rain",
        trackId: 20,
      },
    ],
    { ...query, mode: "songs", term: "Adele Set Fire to the Rain" },
  );
  assert.equal(found[0].id, 20);
});

import { mergeRecordings } from "../client/src/welcome/providers";
test("Worldwide groups duplicate song hits while retaining versions, explicit labels and album tracks", () => {
  const record = {
    ...song,
    collectionId: 21,
    trackExplicitness: "notExplicit",
    trackTimeMillis: 152099,
  };
  const rows = [
    record,
    { ...record, trackId: 7, collectionId: 24, previewUrl: "preview" },
    { ...record, trackId: 8, trackName: "Test (Live)" },
    { ...record, trackId: 9, trackExplicitness: "explicit" },
  ];
  const read = (mode: Query["mode"]) =>
    mergeRecordings(
      parseCatalog(rows, { ...query, term: "Test", clean: false, mode }),
    )
      .map((r) => r.id)
      .sort();
  assert.deepEqual(read("songs"), [7, 8, 9]);
  assert.deepEqual(read("tracks"), [5, 7, 8, 9]);
});

test("Worldwide keeps a reviewed Audiomack edition ahead of a duplicate preview in either order", () => {
  const track = {
    ...song,
    artistName: "Tyla",
    artistId: 1552925732,
    trackId: 1699082734,
    trackName: "Water",
    trackExplicitness: "notExplicit",
    trackTimeMillis: 200000,
  };
  const preview = { ...track, trackId: 123, previewUrl: "preview" };
  for (const rows of [
    [track, preview],
    [preview, track],
  ]) {
    const found = mergeRecordings(
      parseCatalog(rows, { ...query, mode: "songs", term: "Water" }),
    );
    assert.deepEqual(
      found.map((r) => r.id),
      [track.trackId],
    );
  }
});
