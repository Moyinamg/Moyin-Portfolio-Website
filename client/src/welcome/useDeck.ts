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
  const [queue, setQueue] = useState(() =>
    prefs.track.link ? [prefs.track] : originals,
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
  const [volumeSupported, canAdjust] = useState(true);
  function update(changes: Partial<Preferences>) {
    set((prev) => ({ ...prev, ...changes }));
  }
  useLayoutEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(prefs));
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
    markInterruption(false);
    audio.current?.pause();
    waiting(false);
    playingNow(false);
  }
  function off() {
    pause();
    update({ enabled: false });
    report("");
  }
  function play(track = prefs.track, list = queue) {
    if (prefs.interrupt && videoActive()) {
      report("Pause the video first.");
      return;
    }
    const el = audio.current!;
    const token = ++request.current;
    markInterruption(false);
    report("");
    update({ track, enabled: true });
    setQueue(list.length === 1 && !track.link ? originals : list);
    const url = source(track);
    if (el.getAttribute("src") !== url || el.error) el.src = url;
    waiting(true);
    el.play().catch(() => {
      if (token !== request.current) return;
      waiting(false);
      playingNow(false);
      report("Playback unavailable. Try another record or press play again.");
    });
  }
  function move(dir: number) {
    const i = queue.findIndex((t) => t.id === prefs.track.id);
    play(queue[(i + dir + queue.length) % queue.length]);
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
      if (e.type === "play") check();
      else timer = window.setTimeout(check, 180);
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
    setQueue(originals);
    try {
      localStorage.removeItem("moyin.welcome.completed");
    } catch {}
  }
  const events = {
    onPlaying: () => {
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
      if (prefs.enabled && queue.length > 1) move(1);
    },
    onError: () => {
      waiting(false);
      playingNow(false);
      report("This track is unavailable. Try another record.");
    },
  };
  return {
    audio,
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
    toggle,
    reset,
    volumeSupported,
    interrupted,
  };
}
export type Deck = ReturnType<typeof useDeck>;
