import { test } from "node:test";
import assert from "node:assert/strict";
import { bestMatch, preferredMatches } from "../client/src/welcome/playback";
import type { Track } from "../client/src/welcome/catalog";

const song = { artist: "Davido", name: "FEEL", seconds: 155 };
const upload: Track = {
  id: "example",
  title: "Davido_-_Feel",
  artist: "Uploader",
  duration: 154,
  genre: "Pop",
  link: "https://audius.co/example",
  art: "",
};

test("A same-length artist upload takes priority over a third-party match", () => {
  const artist = {
    ...upload,
    artist: "Davido",
    title: "Feel",
    verifiedUploader: true,
  };
  assert.equal(bestMatch(song, [upload, artist]), artist);
  assert.equal(bestMatch(song, [upload]), upload);
});
test("Matching excludes marked clips, alternate recordings and ambiguous titles", () => {
  for (const change of [
    { title: "FEEL" },
    { title: "Davido Feel (Remix)" },
    { derivative: true },
    { title: "Davido Feel preview" },
    { duration: 30 },
    { duration: undefined },
  ]) {
    assert.equal(bestMatch(song, [{ ...upload, ...change }]), undefined);
  }
});

test("Featured artists and reversed joint credits still require the right version", () => {
  const duet = {
    artist: "Davido",
    name: "With You (feat. Omah Lay)",
    seconds: 136,
  };
  const recording = {
    ...upload,
    title: "Davido - With You ft Omah Lay",
    duration: 136,
  };
  assert.equal(bestMatch(duet, [recording]), recording);
  assert.equal(
    bestMatch(duet, [{ ...recording, title: "Davido With You" }]),
    undefined,
  );
  assert.equal(
    bestMatch(duet, [
      { ...recording, title: "Davido With You ft Omah Lay (Cover)" },
    ]),
    undefined,
  );
  assert.ok(
    bestMatch({ ...duet, artist: "Omah Lay & Davido", name: "With You" }, [
      { ...recording, title: "Davido Omah Lay With You" },
    ]),
  );
});

test("Aliases, accents and technical suffixes preserve the title and length constraints", () => {
  assert.ok(
    bestMatch({ ...song, artist: "Big Wiz" }, [
      { ...upload, title: "Wizkid - Féel (320)" },
    ]),
  );
  assert.equal(
    bestMatch(song, [{ ...upload, title: "Davido Feel (Official Video)" }]),
    undefined,
  );
});

test("Filename separators preserve guest credits and exact editions", () => {
  const duet = {
    artist: "Mayorkun",
    name: "True (feat. Kizz Daniel)",
    seconds: 217,
  };
  for (const title of [
    "Mayorkun-Ft.-Kizz-Daniel-True",
    "Mayorkun x Kizz Daniel - True",
    "Mayorkun_True_ft_Kizz_Daniel",
  ])
    assert.ok(bestMatch(duet, [{ ...upload, title, duration: 217 }]));
  for (const title of [
    "Mayorkun True",
    "Mayorkun ft Kizz Daniel True (Cover)",
    "Mayorkun feat Kizz Daniel True Sped Up",
  ])
    assert.equal(
      bestMatch(duet, [{ ...upload, title, duration: 217 }]),
      undefined,
    );
});

test("Verified lead uploads with complete credits outrank reposts, even for collaborations", () => {
  const duet = {
    artist: "Davido",
    name: "With You (feat. Omah Lay)",
    seconds: 136,
  };
  const repost = {
    ...upload,
    title: "Davido With You ft Omah Lay",
    duration: 136,
  };
  const artist = {
    ...repost,
    artist: "Davido",
    verifiedUploader: true,
    duration: 135,
  };
  assert.equal(bestMatch(duet, [repost, artist]), artist);
  assert.equal(
    bestMatch(duet, [{ ...artist, title: "With You (remix)" }]),
    undefined,
  );
});

test("Only a matching verified artist upload can displace an official embed", () => {
  const artist = { ...upload, title: "FEEL", artist: "Davido", verifiedUploader: true };
  const candidates = [
    upload,
    { ...upload, verifiedUploader: true },
    { ...artist, verifiedUploader: false },
    { ...artist, derivative: true },
    { ...artist, title: "FEEL (Remix)" },
    { ...artist, duration: 30 },
    artist,
  ];
  assert.deepEqual(preferredMatches(song, candidates), [artist]);
  assert.equal(bestMatch(song, [upload]), upload);
});

test("An owned recording takes priority over a matching verified stream", () => {
  const stream = { ...upload, title: "FEEL", artist: "Davido", verifiedUploader: true };
  const original = { ...stream, id: "local", link: undefined };
  assert.deepEqual(preferredMatches(song, [stream, original]), [original, stream]);
});
