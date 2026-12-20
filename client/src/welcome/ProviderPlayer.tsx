import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { nextSource } from "./embeds";
import type { Deck } from "./useDeck";
export function ProviderPlayer({
  deck,
  enter,
  expanded,
  inline,
  expand,
  browse,
  minimize,
}: {
  deck: Deck;
  minimize?: () => void;
  expanded: boolean;
  inline: boolean;
  expand: (value: boolean) => void;
  browse: (name: "Music" | "Settings") => void;
  enter?: () => void;
}) {
  // Dismiss ends this frame's audio but keeps the selection for next time.
  // Minimize only changes the dock layout and never touches this key.
  const [dismissals, dismiss] = useState(0);
  const item = deck.embed;
  if (!item || deck.stopped) return null;
  const { provider, title } = item;
  const url = item.urls[provider];
  const fallback = nextSource(item);
  return (
    <aside
      id="provider-player"
      aria-label="Embedded music player"
      className={
        "provider-player" +
        (expanded ? " expanded" : "") +
        (minimize && provider === "Audiomack"
          ? " dock provider-dock recovery"
          : "")
      }
    >
      <div className="provider-head">
        {minimize ? (
          <>
            <span role="status">Ready to continue listening?</span>
            <button onClick={minimize} aria-label="Minimize music player">
              <ChevronDown size={15} aria-hidden="true" /> Minimize
            </button>
            <button
              onClick={() => {
                dismiss((count) => count + 1);
                minimize();
              }}
              aria-label="Dismiss invitation"
            >
              Dismiss
            </button>
          </>
        ) : inline || provider === "Audiomack" ? (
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
      <small
        role="status"
        hidden={!!minimize || (!inline && provider === "Audiomack")}
      >
        {provider === "Audiomack"
          ? "Press Play in Audiomack."
          : "Apple Music preview"}
      </small>
      <iframe
        key={url + ":" + dismissals}
        title={provider + " — " + title}
        src={url}
        width="100%"
        className={item.collection ? "collection-frame" : undefined}
        height={provider === "Audiomack" ? (item.collection ? 352 : 252) : 175}
        allow="encrypted-media; fullscreen; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
      {expanded && !minimize && (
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
