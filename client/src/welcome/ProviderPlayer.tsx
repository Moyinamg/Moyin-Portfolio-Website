import { nextSource } from "./embeds";
import type { Deck } from "./useDeck";
export function ProviderPlayer({
  deck,
  enter,
  expanded,
  inline,
  expand,
  browse,
}: {
  deck: Deck;
  expanded: boolean;
  inline: boolean;
  expand: (value: boolean) => void;
  browse: (name: "Music" | "Settings") => void;
  enter?: () => void;
}) {
  const item = deck.embed;
  if (!item) return null;
  const { provider, title } = item;
  const url = item.urls[provider];
  const fallback = nextSource(item);
  return (
    <aside
      id="provider-player"
      aria-label="Embedded music player"
      className={"provider-player" + (expanded ? " expanded" : "")}
    >
      <div className="provider-head">
        {inline || provider === "Audiomack" ? (
          <b>{title}</b>
        ) : enter ? (
          <button className="accent" onClick={enter}>
            Enter portfolio
          </button>
        ) : (
          <>
            <button aria-expanded={expanded} onClick={() => expand(!expanded)}>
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
      {deck.stopped ? (
        <button onClick={() => deck.openEmbed(item)}>
          Reopen {provider} · Position may reset
        </button>
      ) : (
        <>
          <small role="status" hidden={!inline && provider === "Audiomack"}>
            {provider === "Audiomack"
              ? "Press Play in Audiomack."
              : "Apple Music preview"}
          </small>
          <iframe
            key={url}
            title={provider + " — " + title}
            src={url}
            width="100%"
            className={item.collection ? "collection-frame" : undefined}
            height={
              provider === "Audiomack" ? (item.collection ? 352 : 252) : 175
            }
            allow="encrypted-media; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </>
      )}
      {expanded && (
        <div className="provider-head">
          {fallback && (
            <button onClick={() => deck.openEmbed(fallback)}>
              Try Apple Music preview
            </button>
          )}
          {item.queueId && deck.queue.length > 1 && (
            <button onClick={() => deck.move(1)}>Next</button>
          )}
          <button onClick={deck.closeEmbed}>Stop</button>
        </div>
      )}
    </aside>
  );
}
