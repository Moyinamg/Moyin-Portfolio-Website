import { useEffect, useRef, useState } from "react";
import { observePlayer } from "./providerEvents";
import { nextSource } from "./embeds";
import type { Deck } from "./useDeck";
import type { Provider } from "./embeds";

export function ProviderPlayer({
  deck,
  enter,
  expanded,
  inline,
  expand,
  browse,
  videoActivity,
}: {
  deck: Deck;
  expanded: boolean;
  inline: boolean;
  expand: (value: boolean) => void;
  videoActivity: (playing: boolean, first: boolean) => void;
  browse: (name: "Music" | "Settings") => void;
  enter?: () => void;
}) {
  const item = deck.embed;
  const [manual, setManual] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const activity = useRef(videoActivity);
  activity.current = videoActivity;
  const latest = useRef(deck);
  latest.current = deck;
  const src = item?.urls[item.provider];
  useEffect(() => {
    const node = frame.current;
    if (!node || !item) return;
    setManual(false);
    // No documented external playback events. Never infer success from
    // iframe load or advance the queue with a duration timer.
    if (item.provider === "Audiomack") return;
    return observePlayer(
      node,
      item,
      () => {
        if (latest.current.embed === item) latest.current.finishEmbed();
      },
      () => {
        const next = nextSource(item);
        if (next && latest.current.embed === item)
          latest.current.openEmbed(next);
      },
      (playing, first) => {
        if (latest.current.embed === item) {
          if (playing) setManual(false);
          activity.current(playing, first);
        }
      },
      !!item.startOnReady,
      () => {
        if (latest.current.embed === item) setManual(true);
      },
    );
  }, [item]);
  if (!item) return null;
  const { provider, urls, title } = item;
  const url =
    provider === "YouTube"
      ? src + "&enablejsapi=1&origin=" + encodeURIComponent(location.origin)
      : src;

  return (
    <aside
      id="provider-player"
      aria-label="Embedded music player"
      className={"provider-player" + (expanded ? " expanded" : "")}
    >
      {(provider !== "YouTube" || expanded) && (
        <div className="provider-head">
          {inline ? (
            <b>{title}</b>
          ) : enter ? (
            <button className="accent" onClick={enter}>
              Enter portfolio
            </button>
          ) : (
            <>
              <button
                aria-expanded={expanded}
                onClick={() => expand(!expanded)}
              >
                {expanded ? (
                  <>
                    <span aria-hidden="true">⌄</span> Collapse
                  </>
                ) : (
                  "Music"
                )}
              </button>
              <button onClick={() => browse("Music")}>Browse</button>
              <button onClick={() => browse("Settings")}>Settings</button>
            </>
          )}
        </div>
      )}
      <small role="status" hidden={!expanded && !inline && !manual}>
        {provider === "Audiomack"
          ? item.collection
            ? "Press Play in Audiomack. Audiomack controls the track order, independently of your queue. If unavailable, choose another recording."
            : "Press Play in Audiomack. Next is manual. If unavailable, try another source below."
          : provider === "Apple Music"
            ? "Apple Music · Preview unless authorized for full playback"
            : provider === "YouTube"
              ? manual
                ? "Use Play on the YouTube video to start."
                : urls["Apple Music"]
                  ? "YouTube · Full video where available"
                  : "YouTube · Video length varies"
              : "SoundCloud · Full track or preview set by uploader"}
      </small>
      <iframe
        ref={frame}
        key={url}
        title={provider + " — " + title}
        src={url}
        width="100%"
        className={item.collection ? "collection-frame" : undefined}
        height={
          provider === "Audiomack"
            ? item.collection
              ? 352
              : 252
            : provider === "YouTube"
              ? 200
              : provider === "SoundCloud"
                ? 166
                : 175
        }
        allow={
          ((provider === "YouTube" || provider === "SoundCloud") &&
          item.startOnReady
            ? "autoplay; "
            : "") + "encrypted-media; fullscreen; picture-in-picture"
        }
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
      {expanded && (
        <div className="provider-head">
          {(Object.keys(urls) as Provider[])
            .filter((p) => p !== provider)
            .map((p) => (
              <button
                key={p}
                onClick={() =>
                  deck.openEmbed({
                    ...item,
                    provider: p,
                    startOnReady: p === "YouTube",
                  })
                }
              >
                Try {p === "Apple Music" ? "Apple Music preview" : p}
              </button>
            ))}
          {item.queueId && deck.queue.length > 1 && (
            <button onClick={() => deck.move(1)}>Next</button>
          )}
          <button onClick={deck.closeEmbed}>Stop</button>
        </div>
      )}
    </aside>
  );
}
