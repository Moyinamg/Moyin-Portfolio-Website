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

test("Regional editions keep the correct recording, provider alternatives and queue identity", () => {
  const cases = [
    [
      1688642838,
      1436064480,
      "Asake",
      "Lonely At The Top",
      158,
      "asakemusic/lonely-at-the-top",
    ],
    [1700368205, 1485819772, "Black Sherif", "YAYA", 194, "black-sherif/yaya"],
    [1684352077, 1347142581, "BNXN", "PRAY", 178, "bnxn/pray"],
    [1614063459, 1304716885, "Rema", "Calm Down", 220, "heisrema/calm-down"],
    [
      1499378607,
      479756766,
      "The Weeknd",
      "Blinding Lights",
      200,
      "the-weeknd/blinding-lights",
    ],
    [
      1717680252,
      1552925732,
      "Tyla",
      "Truth or Dare",
      190,
      "tyla/truth-or-dare",
    ],
  ] as const;
  for (const [id, artistId, artist, name, seconds, path] of cases) {
    const row = { id, artistId, artist, name, seconds };
    const player = forSong(row, "NG");
    assert.equal(
      player.urls.Audiomack,
      "https://audiomack.com/embed/song/" + path,
    );
    assert.equal(player.audiomackComplete, false);
    assert.equal(player.startOnReady, undefined);
    assert.equal(
      queueKey(player),
      queueKey({ ...player, provider: "Audiomack" }),
    );
    if (artist === "Rema") {
      assert.ok(player.urls.SoundCloud);
      assert.equal(player.provider, "YouTube");
      assert.equal(
        nextSource({ ...player, provider: "Audiomack" })?.provider,
        "YouTube",
      );
    }
    assert.equal(
      forSong({ ...row, name: name + " (Live)" }, "NG").urls.Audiomack,
      undefined,
    );
    assert.equal(
      forSong({ ...row, artist: artist + " & Guest" }, "NG").urls.Audiomack,
      undefined,
    );
  }
});
