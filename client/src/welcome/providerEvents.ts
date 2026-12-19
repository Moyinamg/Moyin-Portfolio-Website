import type { Provider } from "./embeds";

// Let the official SDKs own the media. If an SDK is blocked the provider's
// ordinary iframe controls still work, and visitors can advance manually.
type Widget = {
  bind(name: string, action: () => void): void;
  unbind(name: string): void;
};
type WidgetFactory = ((frame: HTMLIFrameElement) => Widget) & {
  Events: Record<"PLAY" | "FINISH" | "ERROR", string>;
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
  provider: Provider,
  finish: () => void,
  fail: () => void,
  onVideoActivity: (playing: boolean, first: boolean) => void,
  startOnReady: boolean,
  manual: () => void,
) {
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
  async function attach() {
    if (provider === "SoundCloud") {
      await load("https://w.soundcloud.com/player/api.js");
      const widget = sdk.SC?.Widget;
      if (!active || !widget) return;
      const player = widget(frame);
      const { PLAY, FINISH, ERROR } = widget.Events;
      player.bind(PLAY, play);
      player.bind(FINISH, end);
      player.bind(ERROR, error);
      release = () => {
        // The widget posts to contentWindow on unbind. React may already
        // have detached the iframe when changing a queue entry.
        if (frame.contentWindow)
          for (const event of [PLAY, FINISH, ERROR]) player.unbind(event);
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
    if (active && provider === "YouTube") manual();
  });
  return () => {
    active = false;
    try {
      release?.();
    } catch {
      // A disposed cross-origin player must never tear down the React tree.
    }
  };
}
