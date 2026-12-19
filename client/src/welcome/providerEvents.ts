import { eligibleSound, type Player, type Sound } from "./embeds";

// Let the official SDKs own the media. If an SDK is blocked the provider's
// ordinary iframe controls still work, and visitors can advance manually.
type Widget = {
  bind(name: string, action: () => void): void;
  unbind(name: string): void;
  getCurrentSound(cb: (sound: Sound | null) => void): void;
  getPosition(cb: (position: number) => void): void;
  play(): void;
};
type WidgetFactory = ((frame: HTMLIFrameElement) => Widget) & {
  Events: Record<"READY" | "PAUSE" | "PLAY" | "FINISH" | "ERROR", string>;
};
type VideoAPI = {
  ready(fn: () => void): void;
  Player: new (
    frame: HTMLIFrameElement,
    options: {
      events: {
        onReady: (event: {
          target: { getPlayerState(): number; playVideo(): void };
        }) => void;
        onAutoplayBlocked: () => void;
        onStateChange: (event: { data: number }) => void;
        onError: () => void;
      };
    },
  ) => { destroy(): void; pauseVideo(): void };
};
const sdk = window as Window & {
  SC?: { Widget: WidgetFactory };
  YT?: VideoAPI;
};
const scripts = new Map<string, Promise<void>>();
function load(src: string) {
  let pending = scripts.get(src);
  if (!pending) {
    pending = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve();
      script.onerror = () => {
        scripts.delete(src);
        script.remove();
        reject();
      };
      document.head.appendChild(script);
    });
    scripts.set(src, pending);
  }
  return pending;
}

export function observePlayer(
  frame: HTMLIFrameElement,
  item: Player,
  finish: () => void,
  fail: () => void,
  onVideoActivity: (playing: boolean, first: boolean) => void,
  startOnReady: boolean,
  manual: () => void,
) {
  const { provider, soundMatch } = item;
  let active = true,
    started = false;
  let release: (() => void) | undefined;
  const play = () => {
    started = true;
  };
  const end = () => {
    if (active && started) {
      started = false;
      finish();
    }
  };
  const error = () => {
    if (active && !started) fail();
  };
  // Only a catalog match selected for playback may auto-try the widget.
  // A public link or an explicit provider override stays under visitor control.
  const attempt = provider === "SoundCloud" && soundMatch && startOnReady;
  let timer: number | undefined;
  let poll: number | undefined;
  function clearWatch() {
    window.clearTimeout(timer);
    window.clearInterval(poll);
  }
  function unavailable() {
    if (!active) return;
    clearWatch();
    active = false;
    fail();
  }
  if (attempt) timer = window.setTimeout(unavailable, 12000);
  async function attach() {
    if (provider === "SoundCloud") {
      await load("https://w.soundcloud.com/player/api.js");
      const widget = sdk.SC?.Widget;
      if (!active || !widget) return;
      const player = widget(frame);
      const { PLAY, FINISH, ERROR } = widget.Events;
      if (attempt && soundMatch) {
        const { READY, PAUSE } = widget.Events;
        let attempted = false;
        player.bind(READY, () =>
          player.getCurrentSound((sound) => {
            if (!active || started || attempted) return;
            if (!eligibleSound(sound, soundMatch)) return unavailable();
            attempted = true;
            clearWatch();
            if (document.hidden) return;
            timer = window.setTimeout(unavailable, 8000);
            poll = window.setInterval(
              () =>
                player.getPosition((pos) => {
                  if (active && pos > 0) clearWatch();
                }),
              500,
            );
            player.play();
          }),
        );
        player.bind(PAUSE, () => {
          // A rejected start can emit PLAY then PAUSE at zero.
          if (started)
            player.getPosition((pos) => {
              if (active && pos > 0) clearWatch();
            });
        });
      }
      player.bind(PLAY, () => {
        play();
        if (attempt)
          player.getPosition((pos) => {
            if (active && pos > 0) clearWatch();
          });
      });
      player.bind(FINISH, () => {
        clearWatch();
        end();
      });
      player.bind(ERROR, attempt ? unavailable : error);
      release = () => {
        // The widget posts to contentWindow on unbind. React may already
        // have detached the iframe when changing a queue entry.
        if (frame.contentWindow)
          for (const event of [
            PLAY,
            FINISH,
            ERROR,
            ...(attempt ? [widget.Events.READY, widget.Events.PAUSE] : []),
          ])
            player.unbind(event);
      };
    } else if (provider === "YouTube") {
      await load("https://www.youtube.com/iframe_api");
      const api = sdk.YT;
      api?.ready(() => {
        if (!active) return;
        let playing = false;
        function change(state: number) {
          if (!active) return;
          if (state === 1 && !playing) {
            playing = true;
            onVideoActivity(true, !started);
            play();
            checkVisibility();
          } else if (state === 0 || state === 2 || state === 5) {
            playing = false;
            onVideoActivity(false, false);
            if (state === 0) end();
          }
          // Buffering is transient. Keep the current layout through seeks.
        }
        const player = new api.Player(frame, {
          events: {
            onReady: ({ target }) => {
              if (!active) return;
              const state = target.getPlayerState();
              if (state === 1) change(1);
              else if (
                startOnReady &&
                !started &&
                (state === -1 || state === 5)
              ) {
                // Only try once on selection, never on scroll, resume or tab focus.
                startOnReady = false;
                const box = frame.getBoundingClientRect();
                const width = Math.max(
                  0,
                  Math.min(innerWidth, box.right) - Math.max(0, box.left),
                );
                const height = Math.max(
                  0,
                  Math.min(innerHeight, box.bottom) - Math.max(66, box.top),
                );
                if (
                  !document.hidden &&
                  frame.isConnected &&
                  !document.querySelector("dialog[open]") &&
                  box.width >= 200 &&
                  box.height >= 200 &&
                  width * height > (box.width * box.height) / 2
                )
                  target.playVideo();
                else manual();
              }
            },
            onAutoplayBlocked: () => {
              if (active && !playing) manual();
            },
            onStateChange: ({ data }) => change(data),
            onError: () => {
              if (active) onVideoActivity(false, false);
              error();
            },
          },
        });
        function checkVisibility() {
          if (!active || !playing) return;
          const box = frame.getBoundingClientRect();
          const top = frame.closest(".youtube-footer") ? 66 : 0;
          if (
            document.hidden ||
            box.bottom <= top ||
            box.top >= innerHeight ||
            box.right <= 0 ||
            box.left >= innerWidth
          )
            player.pauseVideo();
        }
        const visibility = new IntersectionObserver(checkVisibility, {
          rootMargin: "-66px 0px 0px",
          threshold: [0, 0.01],
        });
        visibility.observe(frame);
        document.addEventListener("visibilitychange", checkVisibility);
        release = () => {
          visibility.disconnect();
          document.removeEventListener("visibilitychange", checkVisibility);
          if (!frame.isConnected) player.destroy();
        };
      });
    }
  }
  void attach().catch(() => {
    if (attempt) unavailable();
    if (active && provider === "YouTube") manual();
  });
  return () => {
    clearWatch();
    active = false;
    try {
      release?.();
    } catch {
      // A disposed cross-origin player must never tear down the React tree.
    }
  };
}
