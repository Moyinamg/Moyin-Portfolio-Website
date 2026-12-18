import { test } from "node:test";
import assert from "node:assert/strict";
import { forSong, fromPublicLink } from "../client/src/welcome/embeds";

const song = { id: 1243164657, artist: "Davido", name: "Fall" };
test("A curated video and the matching regional Apple player are available together", () => {
  const p = forSong(song, "NG");
  assert.equal(p.provider, "YouTube");
  assert.equal(
    p.urls["Apple Music"],
    "https://embed.music.apple.com/ng/song/1243164657",
  );
  assert.match(p.urls.YouTube!, /youtube-nocookie\.com\/embed\/3Iyuym-Gci0/);
  assert.equal(
    forSong({ ...song, artist: "Another" }, "NG").provider,
    "Apple Music",
  );
  assert.equal(
    forSong({ ...song, name: "Fall (Remix)" }, "NG").provider,
    "Apple Music",
  );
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

import { nextSource, queueKey } from "../client/src/welcome/embeds";
test("Provider fallback preserves the recording and stops at the Apple preview", () => {
  const item = forSong(
    { ...song, artist: "Burnaboy", name: "Last Last" },
    "NG",
  );
  assert.equal(item.provider, "YouTube");
  const sound = nextSource({ ...item, queueId: "cursor" })!;
  assert.equal(sound.provider, "SoundCloud");
  assert.equal(
    new URL(sound.urls.SoundCloud!).searchParams.get("url"),
    "https://soundcloud.com/burnaboy/last-last",
  );
  const apple = nextSource(sound)!;
  assert.equal(apple.provider, "Apple Music");
  assert.equal(apple.queueId, "cursor");
  assert.equal(queueKey(item), queueKey(apple));
  assert.equal(nextSource(apple), undefined);
  assert.equal(
    nextSource(fromPublicLink("https://soundcloud.com/forss/flickermood")!),
    undefined,
  );
});
test("SoundCloud matches respect versions and guest artists", () => {
  for (const name of ["Rush (Live)", "Rush ft. Rema", "Rush (remix)"])
    assert.equal(
      forSong({ ...song, name, artist: "Ayra Starr" }, "NG").provider,
      "Apple Music",
    );
  assert.equal(
    forSong({ ...song, name: "Rush", artist: "AyraStarr" }, "NG").provider,
    "SoundCloud",
  );
  assert.equal(
    forSong({ ...song, name: "Essence (ft. Tems)", artist: "Wizkid" }, "NG")
      .provider,
    "YouTube",
  );
  assert.equal(
    forSong({ ...song, name: "Calm Down", artist: "Rema & Selena Gomez" }, "NG")
      .provider,
    "Apple Music",
  );
});
