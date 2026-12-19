import { test } from "node:test";
import assert from "node:assert/strict";
import { forSong, nextSource, queueKey } from "../client/src/welcome/embeds";

const pray = {
  id: 6829859054,
  artistId: 1758818320,
  name: "PRAY",
  artist: "SAMAD",
  seconds: 165,
};
test("Only reviewed credits, editions and duration resolve to Audiomack", () => {
  for (const country of ["NG", "GB", "US"]) {
    const p = forSong(pray, country);
    assert.equal(p.provider, "Audiomack");
    assert.equal(
      p.urls.Audiomack,
      "https://audiomack.com/embed/SAMAD/song/pray-8534020",
    );
    assert.equal(nextSource(p)?.provider, "Apple Music");
    assert.equal(p.startOnReady, undefined);
  }
  for (const change of [
    { artist: "BNXN" },
    { artistId: 1 },
    { name: "Pray (Remix)" },
    { id: 1 },
    { seconds: 30 },
    { seconds: undefined },
  ])
    assert.equal(
      forSong({ ...pray, ...change }, "NG").urls.Audiomack,
      undefined,
    );
});
test("Other reviewed songs offer manual audio and preserve existing sources", () => {
  for (const [id, artistId, artist, name, seconds, path] of [
    [
      1440862803,
      260414340,
      "OneRepublic",
      "Counting Stars",
      257,
      "onerepublic/counting-stars",
    ],
    [1619425410, 290814601, "KAROL G", "PROVENZA", 210, "karolg/provenza"],
    [
      1471704175,
      260414340,
      "OneRepublic",
      "Counting Stars",
      257,
      "onerepublic/counting-stars",
    ],
    [1670245875, 290814601, "KAROL G", "PROVENZA", 208, "karolg/provenza"],
    [1699082734, 1552925732, "Tyla", "Water", 200, "tyla/water"],
    [1642898573, 1536429348, "Ayra Starr", "Rush", 185, "ayrastarr/rush"],
  ] as const) {
    const p = forSong({ id, artistId, artist, name, seconds }, "US");
    assert.equal(p.urls.Audiomack, "https://audiomack.com/embed/song/" + path);
    assert.equal(p.audiomackComplete, false);
    assert.equal(
      p.provider,
      artist === "OneRepublic" ? "YouTube" : "Apple Music",
    );
    if (artist === "Ayra Starr") assert.ok(p.urls.SoundCloud);
    assert.equal(queueKey(p), queueKey({ ...p, provider: "Audiomack" }));
  }
});
