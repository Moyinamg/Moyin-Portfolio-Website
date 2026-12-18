import test from "node:test";
import assert from "node:assert/strict";
import { createDiscovery, matchVideo } from "./youtube";
import { discoverVideo, forSong } from "../client/src/welcome/embeds";
const song = {
  artistName: "Davido",
  trackName: "With You (feat. Omah Lay)",
  trackTimeMillis: 136000,
  kind: "song",
};
const video = {
  id: "abcdefghijk",
  snippet: {
    title: "Davido - With You (Official Audio) ft. Omah Lay",
    channelTitle: "DavidoVEVO",
    liveBroadcastContent: "none",
    categoryId: "10",
  },
  contentDetails: { duration: "PT2M16S" },
  status: {
    embeddable: true,
    privacyStatus: "public",
    uploadStatus: "processed",
  },
};
test("matches full credits, channel, duration, recording edition and regional eligibility", () => {
  assert.equal(matchVideo(song, "NG", [video]), video.id);
  for (const change of [
    { title: "Davido - With You" },
    { title: video.snippet.title + " remix" },
    { channelTitle: "Unofficial uploads" },
    { liveBroadcastContent: "live" },
  ])
    assert.equal(
      matchVideo(song, "NG", [
        { ...video, snippet: { ...video.snippet, ...change } },
      ]),
      undefined,
    );
  for (const contentDetails of [
    { duration: "PT30S" },
    { duration: "PT2M16S", regionRestriction: { blocked: ["NG"] } },
    { duration: "PT2M16S", contentRating: { ytRating: "ytAgeRestricted" } },
  ])
    assert.equal(
      matchVideo(song, "NG", [{ ...video, contentDetails }]),
      undefined,
    );
  assert.equal(
    matchVideo(song, "NG", [
      { ...video, status: { ...video.status, embeddable: false } },
    ]),
    undefined,
  );
});
function fixture() {
  let now = Date.parse("2026-05-15T12:00:00Z");
  const calls: string[] = [];
  let denied = false;
  const request: typeof fetch = async (input, init) => {
    const url = new URL(String(input));
    const key = new Headers(init?.headers).get("X-Goog-Api-Key");
    assert.ok(!url.href.includes("fake-test-value"));
    if (url.hostname === "itunes.apple.com") {
      assert.equal(key, null);
      return Response.json({
        results: [{ ...song, trackId: Number(url.searchParams.get("id")) }],
      });
    }
    assert.equal(url.hostname, "youtube.googleapis.com");
    assert.equal(key, "fake-test-value");
    calls.push(url.pathname);
    if (denied)
      return Response.json(
        { error: { errors: [{ reason: "quotaExceeded" }] } },
        { status: 403 },
      );
    return Response.json({
      items: url.pathname.endsWith("/search")
        ? [{ id: { videoId: video.id } }]
        : [video],
    });
  };
  const discover = createDiscovery(request, () => now);
  return {
    calls,
    get: (id: number) => discover(String(id), "NG", false, "fake-test-value"),
    advance: (ms: number) => (now += ms),
    deny: (v: boolean) => (denied = v),
  };
}
test("deduplicates pending and cached selections, refreshes after six hours", async () => {
  const f = fixture();
  const results = await Promise.all([f.get(1), f.get(1), f.get(1)]);
  assert.ok(results.every((r) => r.videoId === video.id));
  await f.get(1);
  assert.equal(f.calls.length, 2);
  f.advance(21600001);
  await f.get(1);
  assert.equal(f.calls.length, 4);
});
test("quota exhaustion stops upstream requests and resets at Pacific midnight", async () => {
  const f = fixture();
  f.deny(true);
  assert.equal((await f.get(1)).state, "limit");
  f.deny(false);
  f.advance(19 * 3600000 - 1);
  assert.equal((await f.get(2)).state, "limit");
  assert.equal(f.calls.length, 1);
  f.advance(1);
  assert.equal((await f.get(3)).state, "match");
});
test("the local cap and burst limit do not suppress cache hits", async () => {
  const f = fixture();
  for (let i = 0; i < 80; i++) {
    if (i && i % 6 === 0) {
      assert.equal((await f.get(i)).state, "limit");
      f.advance(60001);
    }
    assert.equal((await f.get(i)).state, "match");
  }
  f.advance(60001);
  assert.equal((await f.get(81)).state, "limit");
  assert.equal((await f.get(79)).state, "match");
  assert.equal(f.calls.length, 160);
});
test("browser retains alternatives on missing credentials, limits and errors", async (t) => {
  const player = forSong({ id: 123, name: "Ye", artist: "Burna Boy" }, "NG");
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ state: "limit" }),
  );
  const get = () =>
    discoverVideo(player, 123, "NG", false, new AbortController().signal);
  assert.equal(await get(), player);
  mock.mock.mockImplementation(async () => {
    throw Error();
  });
  assert.equal(await get(), player);
  mock.mock.mockImplementation(async () =>
    Response.json({ state: "match", videoId: video.id }),
  );
  const result = await get();
  assert.equal(result.provider, "YouTube");
  assert.equal(result.urls.SoundCloud, player.urls.SoundCloud);
  assert.equal(result.urls["Apple Music"], player.urls["Apple Music"]);
});
