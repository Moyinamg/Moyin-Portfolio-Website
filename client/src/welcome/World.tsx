import { useState, useEffect } from "react";
import { destinations, directory } from "./providers";
import { modes, regions, type Mode } from "@shared/music";
import { time } from "./catalog";
import type { Deck } from "./useDeck";

type View = { term: string; mode: Mode; label: string };
export function World({
  deck: d,
  text,
  write,
}: {
  deck: Deck;
  text: string;
  write: (v: string) => void;
}) {
  const { country, clean } = d.prefs;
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
  const [message, status] = useState("");
  const [retry, again] = useState(0);
  const { term, mode: kind, label } = view;
  const open = (mode: Mode, id: number | string, label: string) =>
    visit((old) => [...old, { mode, label, term: String(id) }]);
  useEffect(() => {
    setResults([]);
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
  }, [term, kind, country, clean, retry, history.length]);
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
      <div className="shelf">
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
      </div>
      <small className="rights">
        Apple Music · Opens externally. Full listening may require a
        subscription. {clean ? "Marked explicit releases hidden." : ""}
      </small>
      <div className="bins world" key={[country, term, kind].join("-")}>
        <div role="status">{message}</div>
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
            <a href={r.link} target="_blank" rel="noreferrer" onClick={d.pause}>
              {r.name}
            </a>
            <small>
              {[
                kind !== "artists" && r.artist,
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
                    <button onClick={() => open("tracks", r.albumId!, r.name)}>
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
  );
}
