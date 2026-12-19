import { test } from "node:test";
import assert from "node:assert/strict";
import { audiomackSong } from "../client/src/welcome/audiomack";
import { playbackStarts } from "../client/src/welcome/audiomackStarts";
import { matchingCollections } from "../client/src/welcome/collections";

test("Reviewed songs have distinct editions and exact playback-start evidence", () => {
  const seen = new Set<number>();
  const recordings = new Set<string>();
  for (const [artist, name, artistId, ids, seconds, path] of playbackStarts) {
    const key = artist.toLowerCase() + "/" + name.toLowerCase();
    assert.ok(!recordings.has(key));
    recordings.add(key);
    assert.match(path, /^song\/[\w-]+\/[\w-]+$/);
    assert.ok(ids.length > 0);
    for (const id of ids) {
      assert.ok(!seen.has(id));
      seen.add(id);
      const row = { artist, name, artistId, id, seconds };
      assert.deepEqual(audiomackSong(row), {
        url: "https://audiomack.com/embed/" + path,
        completed: false,
      });
      assert.equal(audiomackSong({ ...row, artistId: 1 }), undefined);
      assert.equal(
        audiomackSong({ ...row, name: name + " (Remix)" }),
        undefined,
      );
      assert.equal(audiomackSong({ ...row, seconds: 30 }), undefined);
    }
  }
  assert.ok(recordings.size >= 100);
});

test("Worldwide matches public collections by artist, title and kind without queue events", () => {
  const albums = matchingCollections("albums");
  const playlists = matchingCollections("playlists");
  assert.ok(albums.length >= 2 && playlists.length >= 2);
  assert.equal(matchingCollections("Asake").length, 2);
  assert.equal(
    matchingCollections("work of art")[0].title,
    "Asake · Work Of Art",
  );
  assert.equal(matchingCollections("TYLA")[0].collection?.advanced, true);
  assert.equal(matchingCollections("Timeless")[0].collection?.advanced, false);
  assert.equal(
    matchingCollections("Verified Afrobeats")[0].collection?.advanced,
    true,
  );
  assert.equal(matchingCollections("amapiano")[0].collection?.kind, "Playlist");
  assert.deepEqual(matchingCollections("afrobeats", true), []);
  assert.deepEqual(matchingCollections("  "), []);
  for (const p of [...albums, ...playlists]) {
    assert.match(
      p.urls.Audiomack!,
      /^https:\/\/audiomack\.com\/embed\/(album|playlist)\/[\w-]+\/[\w-]+$/,
    );
    assert.equal(p.provider, "Audiomack");
    assert.equal(p.startOnReady, undefined);
    assert.equal(p.queueId, undefined);
  }
});
