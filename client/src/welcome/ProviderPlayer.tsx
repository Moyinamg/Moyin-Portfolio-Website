import { useEffect, useRef } from "react";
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
  compactVideo,
}: {
  deck: Deck;
  expanded: boolean;
  inline: boolean;
  expand: (value: boolean) => void;
  videoActivity: (playing: boolean, first: boolean) => void;
  compactVideo: boolean;
  browse: (name: "Music" | "Settings") => void;
  enter?: () => void;
}) {
  const item = deck.embed;
  const frame = useRef<HTMLIFrameElement>(null);
  const activity = useRef(videoActivity);
  activity.current = videoActivity;
  const latest = useRef(deck);
  latest.current = deck;
  const src = item?.urls[item.provider];
  useEffect(() => {
    const node = frame.current;
    if (!node || !item) return;
    return observePlayer(
      node,
      item.provider,
      () => {
        if (latest.current.embed === item) latest.current.finishEmbed();
      },
      () => {
        const next = nextSource(item);
        if (next && latest.current.embed === item)
          latest.current.openEmbed(next);
      },
      (playing, first) => {
        if (latest.current.embed === item) activity.current(playing, first);
      },
    );
  }, [item]);
  if (!item) return null;
  const { provider, urls, title } = item;
  const url =
    provider === "YouTube"
      ? src + "&enablejsapi=1&origin=" + encodeURIComponent(location.origin)
      : src;
  const [artist, track] = title.split(" · ");
  return (
    <aside
      id="provider-player"
      aria-label="Embedded music player"
      className={"provider-player" + (expanded ? " expanded" : "")}
    >
      {compactVideo ? (
        <div className="video-credit">
          <small>MOYIN AMG</small>
          <b>{track || (title === "Video" ? "YouTube" : title)}</b>
          {track && <span>{artist}</span>}
          {enter && (
            <button className="accent" onClick={enter}>
              Enter portfolio
            </button>
          )}
        </div>
      ) : (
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
      <small hidden={!expanded && !inline}>
        {provider === "Apple Music"
          ? "Apple Music · Preview unless authorized for full playback"
          : provider === "YouTube"
            ? urls["Apple Music"]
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
        height={
          provider === "YouTube"
            ? expanded
              ? 218
              : 200
            : provider === "SoundCloud"
              ? 166
              : 175
        }
        allow="encrypted-media; fullscreen; picture-in-picture"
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
                onClick={() => deck.openEmbed({ ...item, provider: p })}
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
