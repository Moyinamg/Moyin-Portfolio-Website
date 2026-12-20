import { AudiomackListening, canTransfer } from "./listening";
import { ProviderPlayer } from "./ProviderPlayer";
import { isPreview } from "./playback";
import { vocalReleases } from "./vocals";
import { useEffect, useRef, useState, useLayoutEffect } from "react";
import {
  fallbackArt,
  genres,
  localMatches,
  originals,
  time,
  type Track,
} from "./catalog";
import type { Deck } from "./useDeck";
import "./studio.css";
import { World } from "./World";
import { Album } from "./Album";
import { discover } from "./providers";

function art(t: Track) {
  return (
    <img
      key={t.id + t.art}
      src={t.art || fallbackArt}
      onError={({ currentTarget }) => {
        if (currentTarget.getAttribute("src") !== fallbackArt)
          currentTarget.src = fallbackArt;
      }}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  );
}
function Timeline({
  deck: d,
  compact = false,
}: {
  deck: Deck;
  compact?: boolean;
}) {
  const [position, setPosition] = useState({ elapsed: 0, total: 0 });
  useEffect(() => {
    const el = d.audio.current!;
    function sync() {
      setPosition({
        elapsed: Math.floor(el.currentTime || 0),
        total: Number.isFinite(el.duration) ? Math.floor(el.duration) : 0,
      });
    }
    const events = ["timeupdate", "durationchange", "emptied", "seeked"];
    sync();
    events.forEach((name) => el.addEventListener(name, sync));
    return () => events.forEach((name) => el.removeEventListener(name, sync));
  }, [d.audio]);
  const { elapsed, total } = position;
  const duration = total || d.prefs.track.duration || 0;
  const stamp = (time(elapsed) || "0:00") + " / " + (time(duration) || "–:––");
  if (compact) return <small className="clock">{stamp}</small>;
  return (
    <label>
      {stamp}
      <input
        type="range"
        aria-label="Seek"
        aria-valuetext={stamp}
        min={0}
        max={duration}
        disabled={!total}
        value={elapsed}
        onChange={(e) => {
          d.audio.current!.currentTime = Number(e.target.value);
        }}
      />
    </label>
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
  const vocal = vocalReleases.find((r) => r.id === t.id);
  return (
    <div className="transport">
      <div className="credit">
        {art(t)}
        <div>
          <b>{t.title}</b>
          <small>
            {t.catalogArtist && t.catalogArtist + " · "}
            {t.link && "Uploaded by "}
            {t.artist}
          </small>
          <small>
            {t.genre} · {time(t.duration)}
          </small>
          {t.link && (
            <a href={t.link} target="_blank" rel="noreferrer">
              Open Audius ↗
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
      {vocal && (
        <details className="lineup">
          <summary>Lyrics & credits</summary>
          <p>{vocal.credits}</p>
          <p style={{ whiteSpace: "pre-line" }}>{vocal.lyrics}</p>
        </details>
      )}
      <Timeline deck={d} />
      <Volume deck={d} />
      <Modes deck={d} />
      <Feedback deck={d} />
      <details className="lineup">
        <summary>Play queue</summary>
        <Cuts deck={d} items={d.queue} queue />
      </details>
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
function Modes({ deck: d }: { deck: Deck }) {
  const p = d.prefs;
  return (
    <div className="buttons">
      <button aria-pressed={p.shuffle} onClick={d.shuffle}>
        Shuffle {p.shuffle ? "on" : "off"}
      </button>
      <label>
        Repeat{" "}
        <select
          aria-label="Repeat"
          value={p.repeat}
          onChange={(e) => d.update({ repeat: e.target.value })}
        >
          {["Off", "All", "One"].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
function Cuts({
  deck: d,
  items,
  queue = false,
  start,
}: {
  deck: Deck;
  items: Track[];
  queue?: boolean;
  start?: (track: Track) => void;
}) {
  return (
    <>
      {items.map((t) => {
        const selected = t.id === d.currentId;

        const active = selected && (d.playing || d.pending || d.interrupted);
        const saved = d.prefs.favorites.some((r) => r.id === t.id);
        const queued = d.queue.some((r) => r.id === t.id);
        return (
          <div className="cut" key={t.id}>
            <button
              onClick={() =>
                active ? d.toggle() : start ? start(t) : d.play(t, items)
              }
            >
              {art(t)}
              <span>
                <b>{t.title}</b>
                <small>
                  {t.catalogArtist && t.catalogArtist + " · "}
                  {t.link && "Uploaded by "}
                  {t.artist}
                </small>
                <small>
                  {[
                    t.genre,
                    t.mood,
                    time(t.duration),
                    !t.link
                      ? "Full"
                      : isPreview(t.title)
                        ? "Preview"
                        : "Audius stream",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </small>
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
            <details className="options">
              <summary aria-label={"Options for " + t.title}>•••</summary>
              <div>
                <button aria-pressed={saved} onClick={() => d.favorite(t)}>
                  {saved ? "Unfavorite" : "Favorite"}
                </button>
                {!selected && (
                  <button
                    onClick={() =>
                      queued && queue ? d.remove(t) : d.enqueue(t)
                    }
                  >
                    {queued ? (queue ? "Remove" : "Move to end") : "Queue"}
                  </button>
                )}
                {t.link && (
                  <a
                    target="_blank"
                    rel="noreferrer"
                    onClick={d.pause}
                    href={t.link}
                  >
                    Audius
                  </a>
                )}
              </div>
            </details>
          </div>
        );
      })}
    </>
  );
}
function Browse({ deck: d }: { deck: Deck }) {
  const [section, change] = useState(d.prefs.preferred);
  const [text, write] = useState(d.prefs.genre);
  const [items, list] = useState(originals);
  const [message, status] = useState("");
  const [retry, refresh] = useState(0);
  const q = text.trim();
  useEffect(() => {
    if (section !== "Records") return;
    if (/^https?:\/\//i.test(q)) {
      list([]);
      status("Search by artist or title.");
      return;
    }
    list(localMatches(q));
    if (!q) {
      status("");
      return;
    }
    status("Searching Audius…");
    let live = true;
    const request = new AbortController();
    const timeout = setTimeout(() => request.abort(), 9000);
    const delay = setTimeout(async () => {
      try {
        const { tracks, failed } = await discover(q, request.signal);
        if (!live) return;
        list(tracks);
        status(
          failed.length
            ? "Audius unavailable. Try Originals or Worldwide."
            : tracks.length
              ? ""
              : "No matches. Try Worldwide.",
        );
      } finally {
        clearTimeout(timeout);
      }
    }, 420);
    return () => {
      live = false;
      clearTimeout(delay);
      clearTimeout(timeout);
      request.abort();
    };
  }, [q, retry, section]);
  const library =
    section === "Favorites"
      ? d.prefs.favorites
      : section === "Recent"
        ? d.prefs.recent
        : section === "Queue"
          ? d.queue
          : null;
  const choices = items.length ? items : originals;
  const pool =
    choices.length > 1
      ? choices.filter((t) => t.id !== d.prefs.track.id)
      : choices;
  return (
    <>
      <div className="sources">
        {["Records", "Worldwide"].map((name) => (
          <button
            key={name}
            aria-pressed={section === name}
            onClick={() => change(name)}
          >
            {name}
          </button>
        ))}
        <select
          aria-label="Your library"
          value={library ? section : ""}
          onChange={(e) => change(e.target.value || "Records")}
        >
          <option value="">Library</option>
          <option>Favorites</option>
          <option>Recent</option>
          <option>Queue</option>
        </select>
      </div>
      {library ? (
        <>
          {section === "Queue" && <Modes deck={d} />}
          <div className="bins">
            <Cuts deck={d} items={library} queue={section === "Queue"} />
            {!library.length && (
              <div role="status">
                {section === "Favorites"
                  ? "Use the three dots beside a record to save it."
                  : "Your listening history will appear here."}
              </div>
            )}
          </div>
        </>
      ) : section === "Worldwide" ? (
        <World
          deck={d}
          text={text}
          write={write}
          renderTracks={(tracks) => <Cuts deck={d} items={tracks} />}
          renderMatch={(track, start) => (
            <Cuts deck={d} items={[track]} start={start} />
          )}
        />
      ) : (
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
            {!q && <Album />}
            {items.some((t) => t.link) && (
              <small className="rights">
                Audius plays the available upload here. Versions and credits are
                unverified.
              </small>
            )}
            <Cuts deck={d} items={items} />
            <div role="status">{message}</div>
            {message.includes("unavailable") && (
              <button onClick={() => refresh((r) => r + 1)}>Try again</button>
            )}
          </div>
        </>
      )}
      <Feedback deck={d} />
    </>
  );
}
export function Counter({ deck: d, enter }: { deck: Deck; enter: () => void }) {
  const starting = canTransfer && d.embed?.provider === "Audiomack";
  return (
    <section className="studio counter" aria-label="Soundtrack">
      <h1 tabIndex={-1}>
        My world. <em>Your soundtrack.</em>
      </h1>
      <p>
        You're the DJ around here. Pick something to listen to while you
        explore.
      </p>
      <div
        hidden={starting}
        style={starting ? undefined : { display: "contents" }}
      >
        <Browse deck={d} />
      </div>
      <div id="intro-listening" />
      {starting && (
        <small>Enter the portfolio to keep listening from the footer.</small>
      )}
      {!canTransfer && d.embed?.provider === "Audiomack" && (
        <small role="status">
          Audiomack opens on entry. Press Play in the footer to listen while
          browsing.
        </small>
      )}
      <div className="choices">
        {((!d.embed && d.prefs.enabled) ||
          d.embed?.provider === "Audiomack") && (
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

export function Booth({ deck: d, enter }: { deck: Deck; enter?: () => void }) {
  const [expanded, expand] = useState(true);
  const intro = !!enter;
  const footerPlayer = d.embed?.provider === "Audiomack";
  // Keep the Apple preview mounted when collapsed.

  const inline = !!d.embed && !footerPlayer && !intro && !expanded;
  useEffect(() => {
    if (!intro && !footerPlayer) expand(false);
  }, [intro]);
  const compactDock = d.stopped || inline || (footerPlayer && !intro);
  useEffect(() => {
    if (footerPlayer && intro)
      document
        .querySelector(".counter .choices")
        ?.scrollIntoView({ block: "nearest" });
  }, [d.embed, intro, footerPlayer]);
  const [page, open] = useState<"Music" | "Settings" | "Player" | null>(null);
  const dock = useRef<HTMLDivElement>(null);
  // This is a one-time invitation, not a claim that the iframe was playing.
  // Keep the normal page and expanded state independent of the temporary dock.
  const [recovering, recover] = useState(false);
  const interrupted = useRef<Deck["embed"]>(null);
  const offered = useRef<Deck["embed"]>(null);
  useLayoutEffect(() => {
    const item = d.embed;
    if (d.stopped) {
      interrupted.current = item;
      recover(false);
      return;
    }
    const restored = item && interrupted.current === item;
    interrupted.current = null;
    if (
      !restored ||
      intro ||
      page ||
      !d.prefs.resume ||
      offered.current === item
    )
      return;
    const timer = window.setTimeout(() => {
      if (document.hidden || document.querySelector("dialog[open]")) return;
      offered.current = item;
      recover(true);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [d.stopped, d.embed, intro, page, d.prefs.resume, expanded]);
  function minimizeRecovery() {
    recover(false);
    expand(false);
    requestAnimationFrame(() =>
      dock.current?.querySelector("button")?.focus({ preventScroll: true }),
    );
  }
  useLayoutEffect(() => {
    if (!recovering) return;
    const panel = document.querySelector<HTMLElement>(".dock.recovery");
    if (!panel) return;
    // Prefer the opposite edge when the dock would cover the video controls.
    const top = window.innerHeight - panel.offsetHeight - 12;
    const left = window.innerWidth - panel.offsetWidth - 12;
    const blocked = Array.from(
      document.querySelectorAll("video, input, textarea"),
    ).some((el) => {
      const rect = el.getBoundingClientRect();
      return (
        rect.right > left &&
        rect.bottom > top &&
        rect.bottom <= window.innerHeight
      );
    });
    if (blocked && top > 84) panel.classList.add("raised");
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") minimizeRecovery();
    }
    document.addEventListener("keydown", escape);
    return () => {
      panel.classList.remove("raised");
      document.removeEventListener("keydown", escape);
    };
  }, [recovering]);
  // Keep native video controls and portfolio actions reachable as they scroll under the dock.
  useEffect(() => {
    const node = dock.current!;
    let frame = 0;
    function position() {
      frame = 0;
      if (!node.offsetWidth) {
        node.classList.remove("raised");
        return;
      }
      const { left, right, height } = node.getBoundingClientRect();
      const y = innerHeight - height - 12;
      const blocked = [left + 10, (left + right) / 2, right - 10].some((x) =>
        [y + 6, y + height - 6].some((top) =>
          document
            .elementsFromPoint(x, top)
            .some((el) =>
              el.closest(
                ".audiomack-footer iframe,.portfolio-shell button,.portfolio-shell a,.portfolio-shell input,.portfolio-shell textarea,.portfolio-shell video",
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
  useLayoutEffect(() => {
    recover(false);
    if (d.embed) {
      open(
        !intro && canTransfer && d.embed.provider === "Audiomack"
          ? "Player"
          : null,
      );
      expand(true);
    }
  }, [d.embed]);
  const p = d.prefs;
  useEffect(() => {
    if (page) {
      dialog.current?.showModal();
      dialog.current?.querySelector("h2")?.focus();
    } else dialog.current?.close();
  }, [page]);
  const switches = [
    ["enabled", "Background music"],
    ["remember", "Remember music preferences"],
    ["clean", "Hide explicit catalog results"],
    ["interrupt", "Pause music even for muted videos"],
    ["resume", "Resume after videos"],
    ["reduce", "Reduce motion"],
    ["show", "Show introduction on future visits"],
  ] as const;
  const am = footerPlayer;
  const selecting = canTransfer && am && (intro || page === "Player");
  const player = (
    <ProviderPlayer
      deck={d}
      minimize={recovering ? minimizeRecovery : undefined}
      enter={enter}
      expanded={expanded}
      inline={inline || selecting}
      expand={expand}
      browse={(name) => {
        expand(false);
        open(name);
      }}
    />
  );
  return (
    <div className={"studio booth" + (footerPlayer ? " audio-active" : "")}>
      <div
        ref={dock}
        className="dock"
        style={
          !recovering && (compactDock || (!intro && !d.embed))
            ? undefined
            : { display: "none" }
        }
      >
        {d.embed ? (
          compactDock && (
            <>
              <button
                onClick={() => {
                  if (d.stopped && d.embed) d.openEmbed(d.embed);
                  expand(true);
                  if (am && canTransfer) open("Player");
                  else if (footerPlayer)
                    document
                      .querySelector(".audiomack-footer #provider-player")
                      ?.scrollIntoView({
                        block: "center",
                        behavior: "instant",
                      });
                }}
                aria-expanded={page === "Player"}
                aria-controls="provider-player"
              >
                Music
              </button>
              <button onClick={() => open("Settings")}>Settings</button>
            </>
          )
        ) : (
          <>
            <button
              aria-label={
                p.enabled
                  ? "Expand music player, " +
                    p.track.title +
                    " by " +
                    (p.track.catalogArtist ?? p.track.artist)
                  : "Find music"
              }
              onClick={() => {
                open(p.enabled ? "Player" : "Music");
              }}
            >
              {p.enabled && art(p.track)}
              <span>
                {p.enabled ? p.track.title : "Music"}
                {p.enabled && (
                  <small>
                    {d.error
                      ? "Playback unavailable"
                      : (p.track.catalogArtist ?? p.track.artist)}
                  </small>
                )}
                {p.enabled && <Timeline deck={d} compact />}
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
            <button
              onClick={() => {
                open("Settings");
              }}
            >
              Settings
            </button>
          </>
        )}
      </div>
      <div id="am-handoff" />
      {d.embed &&
        (am ? (
          (!intro || canTransfer) && (
            <AudiomackListening
              recovering={recovering}
              place={intro ? "intro" : selecting ? "dialog" : "footer"}
            >
              {player}
            </AudiomackListening>
          )
        ) : (
          <div
            className={
              recovering
                ? "dock provider-dock recovery"
                : inline
                  ? "inline-audio"
                  : "dock provider-dock"
            }
          >
            {player}
          </div>
        ))}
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
                onClick={() => {
                  if (name === "Player" && d.embed && !(am && canTransfer)) {
                    open(null);
                    expand(true);
                    if (footerPlayer)
                      document
                        .querySelector(".audiomack-footer #provider-player")
                        ?.scrollIntoView({
                          block: "center",
                          behavior: "instant",
                        });
                  } else open(name);
                }}
              >
                {name}
              </button>
            ))}
            <button onClick={() => open(null)}>
              <span aria-hidden="true">⌄</span> Minimize
            </button>
          </nav>
          <h2 id="boothTitle" tabIndex={-1}>
            {selecting && page === "Player"
              ? "Audiomack"
              : page === "Settings"
                ? "Make yourself at home."
                : page === "Music"
                  ? "Find your sound."
                  : "On the turntable."}
          </h2>
          <div id="dialog-listening" />
          {selecting && page === "Player" ? (
            <button className="accent" onClick={() => open(null)}>
              Continue browsing
            </button>
          ) : page === "Music" ? (
            <Browse deck={d} />
          ) : page === "Player" ? (
            <Transport deck={d} />
          ) : (
            page === "Settings" && (
              <>
                {switches
                  .filter(
                    ([key]) =>
                      !d.embed ||
                      !["enabled", "interrupt", "resume"].includes(key),
                  )
                  .map(([key, label]) => (
                    <label key={key}>
                      {label}
                      <input
                        type="checkbox"
                        checked={p[key]}
                        onChange={() =>
                          key === "enabled" && p.enabled
                            ? d.off()
                            : d.update({ [key]: !p[key] })
                        }
                      />
                    </label>
                  ))}
                <label>
                  Preferred genre
                  <select
                    value={p.genre}
                    onChange={(e) => d.update({ genre: e.target.value })}
                  >
                    <option value="">Any</option>
                    {genres.map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Open Music to
                  <select
                    value={p.preferred}
                    onChange={(e) => d.update({ preferred: e.target.value })}
                  >
                    <option>Records</option>
                    <option>Worldwide</option>
                  </select>
                </label>
                {!d.embed && (
                  <>
                    <Volume deck={d} />
                    <Modes deck={d} />
                  </>
                )}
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
