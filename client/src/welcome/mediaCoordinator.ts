import { useLayoutEffect, useRef, type RefObject } from "react";
import type { Track } from "./catalog";

type Controls = {
  track: Track;
  interruptMuted: boolean;
  interrupt: () => void;
  resume: () => void;
  cancel: () => void;
  stopEmbed: () => void;
};

function videos() {
  return Array.from(document.querySelectorAll("video"));
}

export function claimMusic() {
  for (const video of videos()) if (!video.paused) video.pause();
}

// Only publish the current native element. Cross-origin players own their
// own controls and must never inherit a handler targeting the previous song.
function publish(el: HTMLMediaElement, track: Track) {
  const session = navigator.mediaSession;
  if (!session) return;
  const video = el instanceof HTMLVideoElement;
  const art = video ? el.poster : track.art;
  try {
    session.metadata = new MediaMetadata({
      title: video ? el.dataset.mediaTitle || el.title : track.title,
      artist: video ? "Moyin AMG" : (track.catalogArtist ?? track.artist),
      artwork: art ? [{ src: art }] : [],
    });
  } catch {
    session.metadata = null;
  }
  session.playbackState = el.paused ? "paused" : "playing";
  session.setActionHandler("pause", () => el.pause());
  session.setActionHandler("play", () => {
    if (el.isConnected && !el.ended && el.paused)
      void el.play().catch(() => {});
  });
}

export function useMediaCoordinator(
  audio: RefObject<HTMLAudioElement | null>,
  controls: Controls,
) {
  const current = useRef(controls);
  useLayoutEffect(() => {
    current.current = controls;
  });
  const owner = useRef<HTMLMediaElement | null>(null);
  function clear() {
    owner.current = null;
    const session = navigator.mediaSession;
    if (!session) return;
    session.setActionHandler("play", null);
    session.setActionHandler("pause", null);
    session.metadata = null;
    session.playbackState = "none";
  }
  useLayoutEffect(() => {
    const song = audio.current!;
    let timer: number | undefined;
    let active: HTMLVideoElement | null = null;
    const observer = new MutationObserver(() => {
      if (active && !active.isConnected) {
        active.pause();
        release(active, true);
      }
    });
    function release(video: HTMLVideoElement, closed: boolean) {
      if (video !== active) return;
      if (closed) {
        observer.disconnect();
        active = null;
        if (owner.current === video) clear();
      }
      // Native controls can pause one video just before playing the next.
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (videos().every((v) => v.paused || v.ended))
          current.current.resume();
      }, 180);
    }
    function changed(event: Event) {
      const el = event.target;
      const video = el instanceof HTMLVideoElement;
      if (!video && el !== song) return;
      if (event.type === "volumechange" && (!video || active !== el)) return;
      const media = video ? el : song;
      if (event.type === "leavepictureinpicture") {
        // Chrome doesn't distinguish closing the window from returning inline.
        media.pause();
        if (video) release(el, true);
        return;
      }
      if (
        event.type === "play" ||
        event.type === "playing" ||
        (event.type === "volumechange" && video && active === el)
      ) {
        if (media.paused || media.ended) return;
        window.clearTimeout(timer);
        if (video) {
          active = el;
          observer.observe(document.body, { childList: true, subtree: true });
          for (const other of videos())
            if (other !== el && !other.paused) other.pause();
          current.current.stopEmbed();
          if (
            !song.paused &&
            (current.current.interruptMuted || (!el.muted && el.volume > 0))
          )
            current.current.interrupt();
        } else {
          current.current.cancel();
          current.current.stopEmbed();
          claimMusic();
          active = null;
          observer.disconnect();
        }
        owner.current = media;
        publish(media, current.current.track);
        return;
      }
      if ((event.type === "pause" || event.type === "emptied") && !media.paused)
        return;
      const closed =
        media.ended || event.type !== "pause" || !media.isConnected;
      if (owner.current === media) {
        if (closed) clear();
        else if (navigator.mediaSession)
          navigator.mediaSession.playbackState = "paused";
      }
      if (video) release(el, closed);
    }
    function shutdown() {
      window.clearTimeout(timer);
      observer.disconnect();
      active = null;
      clear();
      song.pause();
      claimMusic();
    }
    function leave() {
      current.current.cancel();
      current.current.stopEmbed();
      shutdown();
    }
    const events = [
      "play",
      "playing",
      "pause",
      "ended",
      "error",
      "emptied",
      "leavepictureinpicture",
      "volumechange",
    ];
    events.forEach((name) => document.addEventListener(name, changed, true));
    window.addEventListener("pagehide", leave);
    return () => {
      events.forEach((name) =>
        document.removeEventListener(name, changed, true),
      );
      window.removeEventListener("pagehide", leave);
      shutdown();
    };
  }, [audio]);
  return clear;
}
