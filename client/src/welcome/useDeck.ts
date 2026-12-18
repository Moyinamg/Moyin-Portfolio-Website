import { queueKey, type Player } from "./embeds";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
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
  function videoActive() {
    return Array.from(document.querySelectorAll("video")).some(
      (v) => !v.paused && !v.ended,
    );
  }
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
  const players = useRef(new Map<string, Player>());
  const fallbacks = useRef(new Map<string, Player>());
  const [embed, setEmbed] = useState<Player | null>(null);
  function closeEmbed() {
    setEmbed(null);
  }
  function openEmbed(player: Player) {
    if (videoActive()) {
      report("Pause the video first.");
      return;
    }
    pause();
    report("");
    const id = queueKey(player);
    setEmbed(
      !player.queueId && queue.some((t) => t.id === id)
        ? { ...player, queueId: id }
        : player,
    );
  }
  function off() {
    closeEmbed();
    pause();
    update({ enabled: false });
    report("");
  }
  function play(track = prefs.track, list = queue, fallback?: Player) {
    if (prefs.interrupt && videoActive()) {
      report("Pause the video first.");
      return;
    }
    const queued = players.current.get(track.id);
    if (queued) {
      openEmbed(queued);
      return;
    }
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
  function queueEmbed(item: Player) {
    const id = queueKey(item);
    players.current.set(id, { ...item, queueId: id });
    enqueue({
      id,
      title: item.title,
      artist: item.provider,
      genre: "Embedded",
      art: "",
    });
  }
  const currentId = embed?.queueId ?? prefs.track.id;
  function finishEmbed() {
    if (!embed?.queueId || !queue.some((t) => t.id === embed.queueId)) return;
    if (prefs.repeat === "One") return; // Replay is controlled by the provider.
    if (prefs.repeat === "All" || queue.at(-1)?.id !== embed.queueId) move(1);
  }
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
  useEffect(() => {
    const el = audio.current!;
    let timer: number | undefined;
    function check() {
      if (!prefs.resume) markInterruption(false);
      if (!prefs.interrupt || !prefs.enabled) {
        markInterruption(false);
        return;
      }
      if (videoActive()) {
        if (!el.paused && !el.ended) {
          pause();
          markInterruption(prefs.resume);
        }
      } else if (resumeAfterVideo.current) {
        markInterruption(false);
        if (prefs.resume) play();
      }
    }
    function changed(e: Event) {
      if (!(e.target instanceof HTMLVideoElement)) return;
      window.clearTimeout(timer);
      if (e.type === "play") {
        closeEmbed();
        check();
      } else timer = window.setTimeout(check, 180);
    }
    const events = ["play", "pause", "ended", "emptied", "error"];
    events.forEach((name) => document.addEventListener(name, changed, true));
    check();
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) =>
        document.removeEventListener(name, changed, true),
      );
    };
  }, [prefs.interrupt, prefs.resume, prefs.enabled, prefs.track, queue]);
  function reset() {
    off();
    audio.current?.removeAttribute("src");
    audio.current?.load();
    set(defaults);
    players.current.clear();
    fallbacks.current.clear();
    order.current = originals;
    setQueue(originals);
    try {
      localStorage.removeItem("moyin.welcome.completed");
    } catch {}
  }
  const events = {
    onPlaying: () => {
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
      if (!prefs.enabled || embed) return;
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
    queueEmbed,
    currentId,
    finishEmbed,
    embed,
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
