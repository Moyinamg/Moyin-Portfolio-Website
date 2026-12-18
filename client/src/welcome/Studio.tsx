import { useEffect, useRef, useState } from "react";
import { genres, localMatches, originals, search, type Track } from "./catalog";
import type { Deck } from "./useDeck";
import "./studio.css";

function art(t: Track) {
  return (
    <img
      key={t.id}
      src={t.art}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  );
}
function Volume({ deck: d }: { deck: Deck }) {
  return d.volumeSupported ? (
    <label>
      Volume{" "}
      <input
        type="range"
        aria-label="Music volume"
        min="0"
        max="100"
        value={Math.round(d.prefs.volume * 100)}
        onChange={(e) => d.update({ volume: +e.target.value / 100 })}
      />
    </label>
  ) : (
    <small>Use your device volume.</small>
  );
}
function Transport({ deck: d }: { deck: Deck }) {
  const t = d.prefs.track;
  return (
    <div className="transport">
      <div className="credit">
        {art(t)}
        <div>
          <b>{t.title}</b>
          <small>{t.artist}</small>
          {t.link && (
            <a href={t.link} target="_blank" rel="noreferrer">
              Listen on Audius
            </a>
          )}
        </div>
      </div>
      <div className="buttons">
        <button disabled={d.queue.length < 2} onClick={() => d.move(-1)}>
          Previous
        </button>
        <button className="accent" onClick={d.toggle}>
          {d.interrupted
            ? "Cancel resume"
            : d.pending
              ? "Cancel"
              : d.playing
                ? "Pause"
                : "Play"}
        </button>
        <button disabled={d.queue.length < 2} onClick={() => d.move(1)}>
          Next
        </button>
      </div>
      <Volume deck={d} />
      <Feedback deck={d} />
    </div>
  );
}
function Feedback({ deck: d }: { deck: Deck }) {
  return (
    <div role="status">
      {d.error ||
        (d.pending
          ? "Cueing the record…"
          : d.interrupted
            ? "Paused for video."
            : "")}
    </div>
  );
}
function Browse({ deck: d }: { deck: Deck }) {
  const [text, write] = useState("");
  const [items, list] = useState(originals);
  const [message, status] = useState("");
  const [retry, refresh] = useState(0);
  const q = text.trim();
  useEffect(() => {
    const local = localMatches(q);
    list(local);
    if (!q) {
      status("");
      return;
    }
    status("Searching Audius…");
    let stale = false;
    const request = new AbortController();
    const timeout = setTimeout(() => request.abort(), 9000);
    const delay = setTimeout(async () => {
      try {
        const remote = await search(q, request.signal);
        if (request.signal.aborted) return;
        list([...local, ...remote]);
        status(
          remote.length || local.length
            ? ""
            : "No playable matches. Try another title or artist.",
        );
      } catch {
        if (!stale) status("Audius unavailable. Try the original records.");
      } finally {
        clearTimeout(timeout);
      }
    }, 420);
    return () => {
      stale = true;
      clearTimeout(delay);
      clearTimeout(timeout);
      request.abort();
    };
  }, [q, retry]);
  const choices = items.length ? items : originals;
  const pool =
    choices.length > 1
      ? choices.filter((t) => t.id !== d.prefs.track.id)
      : choices;
  return (
    <>
      <div className="finder">
        <input
          type="search"
          aria-label="Search songs and artists"
          placeholder="Search Audius or originals"
          value={text}
          onChange={(e) => write(e.target.value)}
          maxLength={100}
        />
        <select
          aria-label="Explore genre"
          value={genres.includes(text) ? text : ""}
          onChange={(e) => write(e.target.value)}
        >
          <option value="">Genres</option>
          {genres.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>
      <div className="shelf">
        <button onClick={() => write("")}>Originals</button>
        <button
          onClick={() =>
            d.play(pool[Math.floor(Math.random() * pool.length)], choices)
          }
        >
          Surprise me
        </button>
      </div>
      <div className="bins" key={q} aria-label="Records">
        {items.map((t) => {
          const active =
            t.id === d.prefs.track.id &&
            (d.playing || d.pending || d.interrupted);
          return (
            <div className="cut" key={t.id}>
              <button onClick={() => (active ? d.toggle() : d.play(t, items))}>
                {art(t)}
                <span>
                  <b>{t.title}</b>
                  <small>{t.artist}</small>
                </span>
                <strong>
                  {active
                    ? d.interrupted
                      ? "Cancel resume"
                      : d.pending
                        ? "Cancel"
                        : "Pause"
                    : "Play"}
                </strong>
              </button>
              {t.link ? (
                <a rel="noreferrer" target="_blank" href={t.link}>
                  Audius
                </a>
              ) : (
                <small>{t.genre}</small>
              )}
            </div>
          );
        })}
        <div role="status">{message}</div>
        {message.includes("unavailable") && (
          <button onClick={() => refresh((r) => r + 1)}>Try again</button>
        )}
      </div>
      <Feedback deck={d} />
    </>
  );
}
export function Counter({ deck: d, enter }: { deck: Deck; enter: () => void }) {
  return (
    <section className="studio counter" aria-label="Soundtrack">
      <h1 tabIndex={-1}>
        My world. <em>Your soundtrack.</em>
      </h1>
      <p>
        You're the DJ around here. Pick something to listen to while you
        explore.
      </p>
      <Browse deck={d} />
      <div className="choices">
        {d.prefs.enabled && (
          <button className="accent" onClick={enter}>
            Enter portfolio
          </button>
        )}
        <button
          onClick={() => {
            d.off();
            enter();
          }}
        >
          Continue without music
        </button>
      </div>
    </section>
  );
}

export function Booth({ deck: d }: { deck: Deck }) {
  const [page, open] = useState<"Music" | "Settings" | "Player" | null>(null);
  const dock = useRef<HTMLDivElement>(null);
  // Keep native video controls and portfolio actions reachable as they scroll under the dock.
  useEffect(() => {
    const node = dock.current!;
    let frame = 0;
    function position() {
      frame = 0;
      const { left, right, height } = node.getBoundingClientRect();
      const y = innerHeight - height - 12;
      const blocked = [left + 10, (left + right) / 2, right - 10].some((x) =>
        [y + 6, y + height - 6].some((top) =>
          document
            .elementsFromPoint(x, top)
            .some((el) =>
              el.closest(
                ".portfolio-shell button,.portfolio-shell a,.portfolio-shell input,.portfolio-shell textarea,.portfolio-shell video",
              ),
            ),
        ),
      );
      node.classList.toggle("raised", blocked);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(position);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(node);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  const dialog = useRef<HTMLDialogElement>(null);
  const p = d.prefs;
  useEffect(() => {
    if (page) {
      dialog.current?.showModal();
      dialog.current?.querySelector("h2")?.focus();
    } else dialog.current?.close();
  }, [page]);
  const switches = [
    ["enabled", "Background music"],
    ["interrupt", "Pause music during videos"],
    ["resume", "Resume after videos"],
    ["reduce", "Reduce motion"],
    ["show", "Show introduction on future visits"],
  ] as const;
  return (
    <div className="studio booth">
      <div ref={dock} className="dock">
        <button
          aria-label={
            p.enabled
              ? "Expand music player, " +
                p.track.title +
                " by " +
                p.track.artist
              : "Find music"
          }
          onClick={() => open(p.enabled ? "Player" : "Music")}
        >
          {p.enabled && art(p.track)}
          <span>
            {p.enabled ? p.track.title : "Music"}
            {p.enabled && (
              <small>{d.error ? "Playback unavailable" : p.track.artist}</small>
            )}
          </span>
        </button>
        {p.enabled && (
          <button onClick={d.toggle}>
            {d.interrupted
              ? "Cancel resume"
              : d.pending
                ? "Cancel"
                : d.playing
                  ? "Pause"
                  : "Play"}
          </button>
        )}
        <button onClick={() => open("Settings")}>Settings</button>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="boothTitle"
        onCancel={() => open(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) open(null);
        }}
      >
        <div className="inner">
          <nav>
            {(["Player", "Music", "Settings"] as const).map((name) => (
              <button
                key={name}
                aria-pressed={name === page}
                onClick={() => open(name)}
              >
                {name}
              </button>
            ))}
            <button onClick={() => open(null)}>Minimize</button>
          </nav>
          <h2 id="boothTitle" tabIndex={-1}>
            {page === "Settings"
              ? "Make yourself at home."
              : page === "Music"
                ? "Find your sound."
                : "On the turntable."}
          </h2>
          {page === "Music" ? (
            <Browse deck={d} />
          ) : page === "Player" ? (
            <Transport deck={d} />
          ) : (
            page === "Settings" && (
              <>
                {switches.map(([key, label]) => (
                  <label key={key}>
                    {label}
                    <input
                      type="checkbox"
                      checked={p[key]}
                      disabled={key === "resume" && !p.interrupt}
                      onChange={() =>
                        key === "enabled" && p.enabled
                          ? d.off()
                          : d.update({ [key]: !p[key] })
                      }
                    />
                  </label>
                ))}
                <Volume deck={d} />
                <button onClick={() => open("Music")}>
                  Change song or genre
                </button>
                <a href="/?intro=replay">Replay introduction</a>
                <button
                  onClick={() => {
                    d.reset();
                    open(null);
                  }}
                >
                  Reset visitor preferences
                </button>
              </>
            )
          )}
        </div>
      </dialog>
    </div>
  );
}
