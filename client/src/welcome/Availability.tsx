import { useEffect, useState } from "react";
import { canLoad, isPreview, resolveSong } from "./playback";
import { artistQuery, discover, normalize } from "./providers";
import { originals, type Track } from "./catalog";
import type { Deck } from "./useDeck";

type Song = { id: number; artist: string; name: string; seconds: number };
export function usePlayable(
  enabled: boolean,
  term: string,
  rows: Song[] | null,
) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [message, setMessage] = useState("");
  const [limit, setLimit] = useState(6);
  useEffect(() => setLimit(6), [term, rows]);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const { signal } = controller;
    setTracks([]);
    setMessage("Checking streams…");
    async function check() {
      const ready: Track[] = [];
      let failures = 0;
      try {
        let candidates: Track[] = [];
        if (!rows) {
          if (!term) candidates = originals;
          else {
            const { tracks, failed } = await discover(term, signal);
            failures = failed.length;
            const words = normalize(artistQuery(term)).split(" ");
            candidates = tracks
              .filter((t) => {
                const tokens = normalize(
                  t.title + " " + t.artist + " " + t.genre,
                ).split(" ");
                return (
                  !isPreview(t.title) && words.every((w) => tokens.includes(w))
                );
              })
              .slice(0, 8);
          }
        }
        const count = rows ? Math.min(limit, rows.length) : candidates.length;
        for (let i = 0; i < count && !signal.aborted; i++) {
          try {
            const t = rows
              ? await resolveSong(rows[i], signal)
              : (await canLoad(candidates[i], signal))
                ? candidates[i]
                : undefined;
            if (signal.aborted) return;
            if (t && !ready.some((r) => r.id === t.id)) {
              ready.push(t);
              setTracks([...ready]);
            }
          } catch {
            failures++;
          }
          if (!signal.aborted)
            setMessage("Checking " + (i + 1) + " of " + count + "…");
        }
        if (!signal.aborted)
          setMessage(
            failures
              ? "Some streams could not be checked."
              : ready.length
                ? ""
                : "No playable matches in this selection. Browse the catalog for Apple Music options.",
          );
      } catch {
        if (!signal.aborted) setMessage("Stream check unavailable. Try again.");
      }
    }
    const timer = setTimeout(check, term ? 500 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [enabled, term, rows, limit]);
  return {
    tracks,
    message,
    more:
      rows && limit < rows.length ? () => setLimit((n) => n + 6) : undefined,
  };
}

// Apple owns playback, user authorization and preview limits inside this frame.
export function ApplePlayer({
  song,
  fallback,
  country,
  deck,
}: {
  song: Song;
  fallback?: boolean;
  country: string;
  deck: Deck;
}) {
  const [open, setOpen] = useState(
    Boolean(
      fallback &&
      !deck.playing &&
      !deck.pending &&
      !deck.interrupted &&
      !Array.from(document.querySelectorAll("video")).some((v) => !v.paused),
    ),
  );
  useEffect(() => {
    if (!open) return;
    function stop(e: Event) {
      if (e.target instanceof HTMLMediaElement) setOpen(false);
    }
    document.addEventListener("play", stop, true);
    return () => document.removeEventListener("play", stop, true);
  }, [open]);
  return (
    <>
      <div className="outlets">
        <button
          onClick={() => {
            if (!open) deck.pause();
            setOpen(!open);
          }}
        >
          {open ? "Close Apple player" : "Try Apple player here"}
        </button>
      </div>
      {open && (
        <>
          <small>
            Embedded playback · Preview or sign-in may be required. Closing this
            view stops the Apple player.
          </small>
          <iframe
            title={"Apple Music — " + song.name}
            width="100%"
            height="175"
            allow="encrypted-media; fullscreen"
            src={
              "https://embed.music.apple.com/" +
              country.toLowerCase() +
              "/song/" +
              song.id
            }
          />
        </>
      )}
    </>
  );
}
