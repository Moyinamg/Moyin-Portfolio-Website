import { forSong, queueKey, type Player } from "./embeds";
import { matchingCollections } from "./collections";
import { usePlayable } from "./Availability";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { destinations, directory } from "./providers";
import { modes, regions, type Mode } from "@shared/music";
import { resolveSong } from "./playback";
import { originals, time, type Track } from "./catalog";
import type { Deck } from "./useDeck";

type View = { term: string; mode: Mode; label: string };
export function World({
  deck: d,
  text,
  write,
  renderMatch,
  renderTracks,
}: {
  deck: Deck;
  renderTracks: (tracks: Track[]) => ReactNode;
  renderMatch: (track: Track, start: (track: Track) => void) => ReactNode;
  text: string;
  write: (v: string) => void;
}) {
  const { country, clean } = d.prefs;
  function selectPlayer(player: Player) {
    active.current?.abort();
    latest.current.openEmbed(player);
  }
  const [only, setOnly] = useState(false);
  const [history, visit] = useState<View[]>([]);
  const [mode, setMode] = useState<Mode>("artists");
  const view = history.at(-1) ?? {
    term: text.trim(),
    mode,
    label: text.trim(),
  };
  const [results, setResults] = useState<Awaited<ReturnType<typeof directory>>>(
    [],
  );
  const [selection, select] = useState<{
    id: number;
    message: string;
    track?: Track;
  }>();
  const active = useRef<AbortController | null>(null);
  useEffect(() => {
    function cancelLookup() {
      if (!active.current) return;
      active.current.abort();
      active.current = null;
      select(undefined);
    }
    document.addEventListener("play", cancelLookup, true);
    return () => document.removeEventListener("play", cancelLookup, true);
  }, []);
  // An explicitly selected player supersedes a slower catalog lookup.
  useEffect(() => {
    if (d.embed) {
      active.current?.abort();
      active.current = null;
      select(undefined);
    }
  }, [d.embed]);
  const latest = useRef(d);
  latest.current = d;
  function playMatch(track: Track, fallback?: Player) {
    const deck = latest.current;
    if (
      deck.prefs.track.id === track.id &&
      deck.prefs.track.catalogArtist === track.catalogArtist
    ) {
      deck.play(track, deck.queue, fallback);
      return;
    }
    const tracks = deck.queue.filter((item) => item.id !== track.id);
    deck.play(track, [...tracks, track], fallback);
  }
  async function listen(row: (typeof results)[number]) {
    active.current?.abort();
    if (selection?.id === row.id && selection.track) {
      playMatch(selection.track, forSong(row, country));
      return;
    }
    const alternative = forSong(row, country);
    if (alternative.provider === "Audiomack") {
      selectPlayer(alternative);
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    select({ id: row.id, message: "Checking playback…" });
    const nativeTimeout = AbortSignal.timeout(10000);
    const track = await resolveSong(
      row,
      AbortSignal.any([controller.signal, nativeTimeout]),
    ).catch(() => undefined);
    if (controller.signal.aborted) return;
    active.current = null;
    if (track) {
      select({
        id: row.id,
        track,
        message: track.link
          ? "Audius · Unverified upload"
          : "Original recording",
      });
      playMatch(track, alternative);
      return;
    }
    selectPlayer(alternative);
  }
  useEffect(() => {
    select(undefined);
    return () => {
      const request = active.current;
      active.current = null;
      request?.abort();
    };
  }, [view.term, view.mode, country, clean, only]);
  const [message, status] = useState("");
  const [retry, again] = useState(0);
  const { term, mode: kind, label } = view;
  const songs = !["artists", "albums", "releases"].includes(kind);
  const filterRows = history.length > 0 && songs;
  const direct = only && !filterRows;
  const isLink = /^https?:\/\//i.test(term);
  const collections =
    !only &&
    !isLink &&
    (kind === "artists" ||
      kind === "albums" ||
      kind === "releases" ||
      kind === "tracks")
      ? matchingCollections(history.length ? label : term, kind !== "artists")
      : [];

  const available = usePlayable(
    only && !isLink,
    direct && history.length ? label : term,
    filterRows ? results : null,
  );
  function search(value: string) {
    // Cancel a pending selection, never the recording already on the deck.
    active.current?.abort();
    active.current = null;
    select(undefined);
    if (history.length) {
      visit([]);
      setMode("artists");
      setOnly(false);
      setResults([]);
      status("");
    }
    write(value);
  }
  const open = (mode: Mode, id: number | string, label: string) =>
    visit((old) => [...old, { mode, label, term: String(id) }]);
  useEffect(() => {
    setResults([]);
    if (direct || isLink) {
      status("");
      return;
    }
    if (!term) {
      status("");
      return;
    }
    let live = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    status("Searching Worldwide…");
    const delay = setTimeout(
      async () => {
        try {
          const found = await directory(
            { term, mode: kind, country, clean },
            controller.signal,
          );
          if (!live) return;
          setResults(found);
          status(
            found.length || collections.length
              ? ""
              : "No matches here. Try another region, spelling or category.",
          );
        } catch (e) {
          if (live)
            status(
              String(e).includes("429")
                ? "Search limit reached. Retry in a minute."
                : "Catalog unavailable. Please retry.",
            );
        } finally {
          clearTimeout(timer);
        }
      },
      history.length ? 0 : 650,
    );
    return () => {
      live = false;
      clearTimeout(timer);
      clearTimeout(delay);
      controller.abort();
    };
  }, [term, kind, country, clean, retry, history.length, direct, isLink]);
  const external = (q: string) => (
    <div className="outlets">
      {Object.entries(destinations).map(([name, url]) => (
        <a
          key={name}
          target="_blank"
          rel="noreferrer"
          href={url(encodeURIComponent(q), country)}
          onClick={d.pause}
        >
          {name}
        </a>
      ))}
    </div>
  );
  return (
    <>
      <div className="finder">
        <input
          maxLength={512}
          type="search"
          aria-label="Search global catalog"
          value={text}
          placeholder="Artist, song or album"
          onChange={(e) => search(e.target.value)}
        />
        <select
          value={country}
          aria-label="Storefront"
          onChange={(e) => {
            visit([]);
            d.update({ country: e.target.value });
          }}
        >
          {Object.entries(regions).map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </div>
      {isLink ? (
        <div className="bins">
          <small>Search by artist, song or album.</small>
        </div>
      ) : (
        <>
          <div className="shelf global-modes">
            <button aria-pressed={only} onClick={() => setOnly(!only)}>
              Playable only {only ? "✓" : ""}
            </button>
            {!only && (
              <>
                {history.length ? (
                  <>
                    <button onClick={() => visit((old) => old.slice(0, -1))}>
                      Back
                    </button>
                    <b>{label}</b>
                    <small>{modes[kind]}</small>
                  </>
                ) : (
                  (["artists", "songs", "albums"] as const).map((m) => (
                    <button
                      key={m}
                      aria-pressed={mode === m}
                      onClick={() => setMode(m)}
                    >
                      {modes[m]}
                    </button>
                  ))
                )}
              </>
            )}
          </div>
          {only ? (
            <>
              <small className="rights">
                Originals and checked Audius streams. Uploads may include
                covers.
              </small>
              <div className="bins">
                {renderTracks(available.tracks)}
                <div role="status">{available.message || message}</div>
                {available.more && (
                  <button onClick={available.more}>Check six more</button>
                )}
              </div>
            </>
          ) : (
            <>
              {clean && (
                <small className="rights">
                  Marked explicit releases hidden.
                </small>
              )}
              <div className="bins world" key={[country, term, kind].join("-")}>
                <div role="status">{message}</div>
                {collections.map((item) => (
                  <article key={item.urls.Audiomack}>
                    <button
                      className="catalog-title"
                      onClick={() => {
                        selectPlayer(item);
                      }}
                    >
                      {item.title}
                    </button>
                    <small>{item.collection?.kind} · Audiomack</small>
                  </article>
                ))}
                {!term && (
                  <>
                    <small>Play now · MOYIN AMG Originals</small>
                    {renderTracks(originals.slice(0, 2))}
                  </>
                )}
                {!term && mode === "artists" && (
                  <div className="outlets">
                    {[
                      "FOLA",
                      "Qing Madi",
                      "Davido",
                      "Wizkid",
                      "Burna Boy",
                      "BNXN",
                      "Rema",
                      "Asake",
                      "Black Sherif",
                      "Tyla",
                      "The Weeknd",
                      "Beyoncé",
                      "Playlists",
                    ].map((name) => (
                      <button key={name} onClick={() => search(name)}>
                        {name}
                      </button>
                    ))}
                  </div>
                )}
                {message.includes("Retry") && (
                  <button onClick={() => again(retry + 1)}>Retry</button>
                )}
                {results.map((r) => {
                  const catalog = songs ? forSong(r, country) : undefined;
                  // The Apple catalog URL identifies the release across provider switches.
                  const resolved =
                    catalog &&
                    d.embed &&
                    queueKey(d.embed) === queueKey(catalog)
                      ? d.embed
                      : undefined;
                  return (
                    <article key={r.id}>
                      <button
                        className="catalog-title"
                        onClick={() => {
                          if (kind === "artists")
                            open("releases", r.id, r.name);
                          else if (kind === "albums" || kind === "releases")
                            open("tracks", r.id, r.name);
                          else void listen(r);
                        }}
                      >
                        {r.name}
                      </button>
                      {selection?.id === r.id && (
                        <>
                          <small role="status">{selection.message}</small>
                          {selection.track &&
                            renderMatch(selection.track, (t) =>
                              playMatch(t, forSong(r, country)),
                            )}
                        </>
                      )}
                      <small>
                        {[
                          kind !== "artists" && r.artist,
                          resolved &&
                            "Selected · " +
                              (resolved.provider === "Apple Music"
                                ? "Apple Music preview"
                                : resolved.provider),
                          !resolved &&
                            selection?.id !== r.id &&
                            songs &&
                            (catalog?.urls.Audiomack
                              ? catalog.audiomackComplete
                                ? "Audiomack · Full song"
                                : "Audiomack"
                              : r.preview
                                ? "Check full audio · Preview available"
                                : "Check availability"),
                          r.genre,
                          r.year,
                          r.count &&
                            r.count + (r.count === 1 ? " track" : " tracks"),
                          time(r.seconds),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </small>
                      <div className="outlets">
                        {kind === "artists" ? (
                          <>
                            <button
                              onClick={() => open("releases", r.id, r.name)}
                            >
                              Albums & singles
                            </button>
                            <button
                              onClick={() => open("popular", r.id, r.name)}
                            >
                              Songs
                            </button>
                            <button
                              onClick={() => open("features", r.name, r.name)}
                            >
                              Collaborations
                            </button>
                          </>
                        ) : (
                          <>
                            {selection?.id === r.id &&
                              selection.track &&
                              catalog && (
                                <button
                                  onClick={() =>
                                    selectPlayer({
                                      ...catalog,
                                      provider: "Apple Music",
                                    })
                                  }
                                >
                                  Apple Music preview
                                </button>
                              )}
                            {kind !== "tracks" && r.albumId && (
                              <button
                                onClick={() =>
                                  open("tracks", r.albumId!, r.name)
                                }
                              >
                                Tracklist
                              </button>
                            )}
                            {r.artistId && (
                              <button
                                onClick={() =>
                                  open("releases", r.artistId, r.artist)
                                }
                              >
                                Artist releases
                              </button>
                            )}
                          </>
                        )}
                        <a
                          href={r.link}
                          target="_blank"
                          rel="noreferrer"
                          onClick={d.pause}
                        >
                          Catalog ↗
                        </a>
                      </div>
                    </article>
                  );
                })}
                {term && (
                  <>
                    <details>
                      <summary>Listen elsewhere ↗</summary>
                      {external(label)}
                    </details>
                  </>
                )}
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
