import { test } from "node:test";
import assert from "node:assert/strict";
import { bestMatch } from "../client/src/welcome/playback";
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
