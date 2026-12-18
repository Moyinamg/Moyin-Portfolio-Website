import type { Deck } from "./useDeck";
import type { Provider } from "./embeds";

export function ProviderPlayer({
  deck,
  enter,
}: {
  deck: Deck;
  enter?: () => void;
}) {
  const item = deck.embed;
  if (!item) return null;
  const { provider, urls, title } = item;
  const url = urls[provider];
  return (
    <aside
      aria-label="Embedded music player"
      className="studio provider-player"
    >
      <div className="provider-head">
        <b title={title}>{title}</b>
        <button onClick={deck.closeEmbed}>Close</button>
      </div>
      <small>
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
        height={provider === "YouTube" ? 218 : 175}
        allow="encrypted-media; fullscreen; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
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
        {enter && (
          <button className="accent" onClick={enter}>
            Enter portfolio
          </button>
        )}
      </div>
    </aside>
  );
}
