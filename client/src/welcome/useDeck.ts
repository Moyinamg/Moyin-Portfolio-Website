import { claimMusic, useMediaCoordinator } from "./mediaCoordinator";
import { type Player } from "./embeds";
import { useLayoutEffect, useRef, useState } from "react";
import { originals, source, type Track } from "./catalog";

const key = "moyin.deck.v1";
const defaults = {
  enabled: false,
  volume: 0.35,
  interrupt: true,
  resume: true,
  reduce: false,
  show: false,
  genre: "",
  preferred: "Records",
  country: "NG",
  clean: true,
  remember: true,
  shuffle: false,
  repeat: "All",
  favorites: [] as Track[],
  recent: [] as Track[],
  track: originals[0],
};
type Preferences = typeof defaults;
export function preferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    const track = saved.track;
    if (
      !track?.id ||
      typeof track.title !== "string" ||
      typeof track.artist !== "string" ||
      typeof track.art !== "string" ||
      (track.link
        ? !track.link.startsWith("https://audius.co/")
        : !originals.some((t) => t.id === track.id))
    )
      return defaults;
    return {
      ...defaults,
      ...saved,
      volume: Math.min(1, Math.max(0, Number(saved.volume) || 0)),
    };
  } catch {
    return defaults;
  }
}
export function useDeck() {
  const [prefs, set] = useState(preferences);
  const initial = prefs.track.link ? [prefs.track] : originals;
  const order = useRef(initial);
  const [queue, setQueue] = useState(() =>
    prefs.shuffle ? mix(initial, prefs.track) : initial,
  );
  const [playing, playingNow] = useState(false);
  const [pending, waiting] = useState(false);
  const [error, report] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  const resumeAfterVideo = useRef(false);
  const [interrupted, setInterrupted] = useState(false);
  function markInterruption(value: boolean) {
    resumeAfterVideo.current = value;
    setInterrupted(value);
  }
  const request = useRef(0);
  const alternative = useRef<Player | null>(null);
  const [volumeSupported, canAdjust] = useState(true);
  function update(changes: Partial<Preferences>) {
    set((prev) => ({ ...prev, ...changes }));
  }
  useLayoutEffect(() => {
    try {
      const saved = prefs.remember
        ? prefs
        : {
            ...defaults,
            remember: false,
            reduce: prefs.reduce,
            show: prefs.show,
          };
      localStorage.setItem(key, JSON.stringify(saved));
    } catch {}
    const el = audio.current!;
    try {
      el.volume = prefs.volume;
      canAdjust(Math.abs(el.volume - prefs.volume) < 0.01);
    } catch {
      canAdjust(false);
    }
    document.documentElement.classList.toggle("moyin-still", prefs.reduce);
    return () => document.documentElement.classList.remove("moyin-still");
  }, [prefs]);
  function pause() {
    ++request.current;
    alternative.current = null;
    markInterruption(false);
    audio.current?.pause();
    waiting(false);
    playingNow(false);
  }
  // Only runtime-created queue entries can open a frame. Never accept iframe
  // sources from persisted preferences or from a user-supplied Track object.
  const fallbacks = useRef(new Map<string, Player>());
  const [embed, setEmbed] = useState<Player | null>(null);
  const [stopped, stop] = useState(false);
  function closeEmbed() {
    stop(false);
    setEmbed(null);
  }
  function openEmbed(player: Player) {
    claimMusic();
    clearSession();
    pause();
    report("");
    stop(false);
    setEmbed(player);
  }
  function off() {
    if (!Array.from(document.querySelectorAll("video")).some((v) => !v.paused))
      clearSession();
    closeEmbed();
    pause();
    update({ enabled: false });
    report("");
  }
  function play(track = prefs.track, list = queue, fallback?: Player) {
    claimMusic();
    clearSession();
    const el = audio.current!;
    closeEmbed();
    const token = ++request.current;
    if (fallback)
      fallbacks.current.set(track.id, { ...fallback, queueId: track.id });
    alternative.current = fallbacks.current.get(track.id) ?? null;
    markInterruption(false);
    report("");
    update({ track, enabled: true });
    if (list !== queue) {
      const next = list.length === 1 && !track.link ? originals : list;
      order.current = next;
      setQueue(prefs.shuffle ? mix(next, track) : next);
    }
    const url = source(track);
    if (el.getAttribute("src") !== url || el.error) el.src = url;
    waiting(true);
    el.play().catch((err) => {
      if (token !== request.current) return;
      if (alternative.current && err.name === "NotSupportedError") {
        openEmbed(alternative.current);
        return;
      }
      waiting(false);
      playingNow(false);
      report("Playback unavailable. Try another record or press play again.");
    });
  }
  const currentId = embed?.queueId ?? prefs.track.id;
  function move(dir: number) {
    if (!queue.length) return;
    const i = queue.findIndex((t) => t.id === currentId);
    play(queue[(i + dir + queue.length) % queue.length]);
  }
  function mix(list: Track[], first: Track) {
    const rest = list.filter((t) => t.id !== first.id);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    return [first, ...rest];
  }
  function shuffle() {
    if (!prefs.shuffle)
      setQueue(
        mix(queue, queue.find((t) => t.id === currentId) ?? prefs.track),
      );
    else setQueue(order.current);
    update({ shuffle: !prefs.shuffle });
  }
  function favorite(t: Track) {
    update({
      favorites: prefs.favorites.some((item) => item.id === t.id)
        ? prefs.favorites.filter((item) => item.id !== t.id)
        : [t, ...prefs.favorites],
    });
  }
  function enqueue(t: Track) {
    if (t.id === currentId) return;
    order.current = [...order.current.filter((item) => item.id !== t.id), t];
    setQueue((prev) => [...prev.filter((item) => item.id !== t.id), t]);
  }
  function remove(t: Track) {
    if (t.id === currentId) return;
    order.current = order.current.filter((item) => item.id !== t.id);
    setQueue((prev) => prev.filter((item) => item.id !== t.id));
  }
  function toggle() {
    if (playing || pending || resumeAfterVideo.current) pause();
    else play();
  }
  const clearSession = useMediaCoordinator(audio, {
    track: prefs.track,
    interruptMuted: prefs.interrupt,
    cancel: () => {
      if (resumeAfterVideo.current) markInterruption(false);
    },
    stopEmbed: () => {
      if (embed) stop(true);
    },
    interrupt: () => {
      const wasPlaying = playing && !audio.current?.ended;
      pause();
      markInterruption(wasPlaying && prefs.enabled && prefs.resume);
    },
    resume: () => {
      // Restore the same selection, never guess whether a cross-origin
      // player was playing or manually paused. Its own Play remains in control.
      if (embed && stopped) stop(false);
      if (!resumeAfterVideo.current) return;
      markInterruption(false);
      if (prefs.enabled && prefs.resume && !embed) play();
    },
  });
  useLayoutEffect(() => {
    if (!prefs.resume) markInterruption(false);
  }, [prefs.resume]);
  function reset() {
    off();
    audio.current?.removeAttribute("src");
    audio.current?.load();
    set(defaults);

    fallbacks.current.clear();
    order.current = originals;
    setQueue(originals);
    try {
      localStorage.removeItem("moyin.welcome.completed");
    } catch {}
  }
  const events = {
    onPlaying: () => {
      if (audio.current?.paused) return;
      set((prev) => ({
        ...prev,
        recent: [
          prev.track,
          ...prev.recent.filter((t) => t.id !== prev.track.id),
        ].slice(0, 24),
      }));
      playingNow(true);
      waiting(false);
      report("");
    },
    onPause: () => {
      playingNow(false);
      if (audio.current?.paused) waiting(false);
    },
    onEnded: () => {
      playingNow(false);
      if (
        !prefs.enabled ||
        embed ||
        !audio.current?.ended ||
        Array.from(document.querySelectorAll("video")).some((v) => !v.paused)
      )
        return;
      if (prefs.repeat === "One") {
        play();
        return;
      }
      if (prefs.repeat === "All" || queue.at(-1)?.id !== prefs.track.id)
        move(1);
    },
    onError: () => {
      if (embed) return;
      if (alternative.current) {
        openEmbed(alternative.current);
        return;
      }
      waiting(false);
      playingNow(false);
      report("This track is unavailable. Try another record.");
    },
  };
  return {
    audio,

    currentId,

    embed,
    stopped,
    openEmbed,
    closeEmbed,
    events,
    prefs,
    update,
    playing,
    pending,
    error,
    play,
    queue,
    off,
    move,
    pause,
    toggle,
    shuffle,
    favorite,
    enqueue,
    remove,
    reset,
    volumeSupported,
    interrupted,
  };
}
export type Deck = ReturnType<typeof useDeck>;
