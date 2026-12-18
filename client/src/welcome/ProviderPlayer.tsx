import type { Deck } from "./useDeck";
import type { Provider } from "./embeds";

export function ProviderPlayer({
  deck,
  enter,
  expanded,
  expand,
  browse,
}: {
  deck: Deck;
  expanded: boolean;
  expand: (value: boolean) => void;
  browse: (name: "Music" | "Settings") => void;
  enter?: () => void;
}) {
  const item = deck.embed;
  if (!item) return null;
  const { provider, urls, title } = item;
  const url = urls[provider];
  return (
    <aside
      aria-label="Embedded music player"
      className={"provider-player" + (expanded ? " expanded" : "")}
    >
      <div className="provider-head">
        <button aria-expanded={expanded} onClick={() => expand(!expanded)}>
          {expanded ? "Minimize" : "Expand"}
        </button>
        {enter ? (
          <button className="accent" onClick={enter}>
            Enter portfolio
          </button>
        ) : (
          <>
            <button onClick={() => browse("Music")}>Music</button>
            <button onClick={() => browse("Settings")}>Settings</button>
          </>
        )}
      </div>
      <small hidden={!expanded}>
        {provider === "Apple Music"
          ? "Apple Music · Preview unless authorized for full playback"
          : provider === "YouTube"
            ? "YouTube · Video availability varies"
            : "SoundCloud · Full track or preview set by uploader"}
      </small>
      <iframe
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
              : expanded
                ? 175
                : 160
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
                Try {p}
              </button>
            ))}
          <button onClick={deck.closeEmbed}>Stop</button>
        </div>
      )}
    </aside>
  );
}
