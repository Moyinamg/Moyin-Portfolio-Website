import { ApplePlayer, usePlayable } from "./Availability";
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
    fallback?: boolean;
  }>();
  const active = useRef<AbortController | null>(null);
  const latest = useRef(d);
  latest.current = d;
  function playMatch(track: Track) {
    const deck = latest.current;
    if (
      deck.prefs.track.id === track.id &&
      deck.prefs.track.catalogArtist === track.catalogArtist
    ) {
      deck.play(track);
      return;
    }
    const tracks = deck.queue.filter((item) => item.id !== track.id);
    deck.play(track, [...tracks, track]);
  }
  async function listen(row: (typeof results)[number]) {
    active.current?.abort();
    if (selection?.id === row.id && selection.track) {
      playMatch(selection.track);
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    select({ id: row.id, message: "Checking playback…" });
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const track = await resolveSong(row, controller.signal);
      if (controller.signal.aborted) return;
      if (!track) {
        select({
          id: row.id,
          message: "No native match · Apple controls availability.",
          fallback: true,
        });
        return;
      }
      select({
        id: row.id,
        track,
        message: track.link
          ? "Full-length Audius match · Recording unverified"
          : "Original recording",
      });
      playMatch(track);
    } catch {
      if (active.current === controller)
        select({
          id: row.id,
          message: "Native check unavailable. Tap the title to retry.",
          fallback: true,
        });
    } finally {
      clearTimeout(timer);
    }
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
  const available = usePlayable(
    only,
    direct && history.length ? label : term,
    filterRows ? results : null,
  );
  const open = (mode: Mode, id: number | string, label: string) =>
    visit((old) => [...old, { mode, label, term: String(id) }]);
  useEffect(() => {
    setResults([]);
    if (direct) {
      status("");
      return;
    }
    if (!term) {
      status("Search an artist, album or song across storefronts.");
      return;
    }
    let live = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    status("Searching Apple Music…");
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
            found.length
              ? ""
              : "No matches here. Try another region, spelling or category.",
          );
        } catch (e) {
          if (live)
            status(
              String(e).includes("429")
                ? "Search limit reached. Retry in a minute."
                : "Catalog unavailable. Retry or open a service directly.",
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
  }, [term, kind, country, clean, retry, history.length, direct]);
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
          maxLength={100}
          type="search"
          aria-label="Search global catalog"
          value={text}
          placeholder="Artist, song or album"
          onChange={(e) => {
            write(e.target.value);
            visit([]);
          }}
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
      <div className="shelf global-modes">
        <button aria-pressed={only} onClick={() => setOnly(!only)}>
          Playable only {only ? "✓" : ""}
        </button>
        {only ? (
          <button onClick={() => setOnly(false)}>Browse catalog</button>
        ) : (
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
            {filterRows
              ? "Checking this tracklist"
              : "Originals and matching Audius uploads"}{" "}
            · Media checked. Uploads may include remixes or covers.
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
          <small className="rights">
            Apple catalog · Select a song to check full playback. Embedded
            listening may require sign-in.{" "}
            {clean ? "Marked explicit releases hidden." : ""}
          </small>
          <div className="bins world" key={[country, term, kind].join("-")}>
            <div role="status">{message}</div>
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
                  "Asake",
                  "Black Sherif",
                  "Tyla",
                  "The Weeknd",
                  "Beyoncé",
                ].map((name) => (
                  <button key={name} onClick={() => write(name)}>
                    {name}
                  </button>
                ))}
              </div>
            )}
            {message.includes("Retry") && (
              <button onClick={() => again(retry + 1)}>Retry</button>
            )}
            {results.map((r) => (
              <article key={r.id}>
                <button
                  className="catalog-title"
                  onClick={() => {
                    if (kind === "artists") open("releases", r.id, r.name);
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
                    {selection.track && renderMatch(selection.track, playMatch)}
                    {selection.message !== "Checking playback…" && (
                      <ApplePlayer
                        fallback={selection.fallback}
                        song={r}
                        country={country}
                        deck={d}
                      />
                    )}
                  </>
                )}
                <small>
                  {[
                    kind !== "artists" && r.artist,
                    songs &&
                      selection?.id !== r.id &&
                      (r.preview
                        ? "Catalog · Preview listed"
                        : "Catalog · Check availability"),
                    r.genre,
                    r.year,
                    r.count && r.count + (r.count === 1 ? " track" : " tracks"),
                    time(r.seconds),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </small>
                <div className="outlets">
                  {kind === "artists" ? (
                    <>
                      <button onClick={() => open("releases", r.id, r.name)}>
                        Albums & singles
                      </button>
                      <button onClick={() => open("popular", r.id, r.name)}>
                        Songs
                      </button>
                      <button onClick={() => open("features", r.name, r.name)}>
                        Collaborations
                      </button>
                    </>
                  ) : (
                    <>
                      {kind !== "tracks" && r.albumId && (
                        <button
                          onClick={() => open("tracks", r.albumId!, r.name)}
                        >
                          Tracklist
                        </button>
                      )}
                      {r.artistId && (
                        <button
                          onClick={() => open("releases", r.artistId, r.artist)}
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
                    Apple Music ↗
                  </a>
                </div>
              </article>
            ))}
            {term && (
              <>
                <small className="rights">
                  Search externally · Availability and filters vary
                </small>
                {external(label)}
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
