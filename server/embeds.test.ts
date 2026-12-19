import { test } from "node:test";
import assert from "node:assert/strict";
import { forSong, nextSource } from "../client/src/welcome/embeds";
import { fromPublicLink, eligibleSound } from "../client/src/labMetadata";
const song = { id: 1243164657, artist: "Davido", name: "Fall" };
test("Worldwide never offers a video or SoundCloud widget for unmapped recordings", () => {
  for (const row of [
    song,
    { ...song, artist: "Burna Boy", name: "Last Last" },
    { ...song, artist: "Ayra Starr", name: "Rush" },
  ]) {
    const p = forSong(row, "NG");
    assert.equal(p.provider, "Apple Music");
    assert.deepEqual(p.urls, {
      "Apple Music": "https://embed.music.apple.com/ng/song/1243164657",
    });
    assert.equal(nextSource(p), undefined);
  }
  assert.throws(() => forSong(song, "../"));
});
test("Only supported public player links are framed and tracking parameters are dropped", () => {
  const youtube = fromPublicLink("https://youtu.be/3Iyuym-Gci0?si=ignored");
  assert.deepEqual(
    youtube,
    fromPublicLink("https://www.youtube.com/watch?v=3Iyuym-Gci0&list=ignore"),
  );
  assert.equal(youtube?.provider, "YouTube");
  const sc = fromPublicLink(
    "https://soundcloud.com/forss/flickermood?utm_source=ignore",
  );
  assert.equal(sc?.provider, "SoundCloud");
  assert.equal(
    new URL(sc!.urls.SoundCloud!).searchParams.get("url"),
    "https://soundcloud.com/forss/flickermood",
  );
  for (const url of [
    "https://soundcloud.com.invalid/forss/flickermood",
    "http://soundcloud.com/forss/flickermood",
    "https://soundcloud.com/forss/flickermood/s-secret",
    "https://youtube.com/watch?v=bad",
    "https://youtube.com@invalid.org/watch?v=3Iyuym-Gci0",
    "javascript:alert(1)",
  ])
    assert.equal(fromPublicLink(url), undefined);
});

test("Archived SoundCloud metadata rejects unverified uploads and edits", () => {
  const match = { account: "burnaboy", title: "Last Last", seconds: 172 };
  const track = {
    user: { verified: true, permalink: "burnaboy" },
    streamable: true,
    title: "Last Last",
    duration: 172365,
    policy: "MONETIZE",
  };
  assert.ok(eligibleSound(track, match));
  for (const change of [
    { title: "Last Last (cover)" },
    { policy: "SNIP" },
    { policy: "BLOCK" },
    { streamable: false },
    { duration: 30000 },
    { user: { verified: false, permalink: "burnaboy" } },
    { user: { verified: true, permalink: "another" } },
  ])
    assert.equal(eligibleSound({ ...track, ...change }, match), false);
});
