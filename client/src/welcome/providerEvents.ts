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
        onStateChange: (event: { data: number }) => void;
        onError: () => void;
      };
    },
  ) => { destroy(): void };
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
        const player = new api.Player(frame, {
          events: {
            onStateChange: ({ data }) => {
              if (data === 1) play();
              else if (data === 0) end();
            },
            onError: error,
          },
        });
        release = () => {
          if (!frame.isConnected) player.destroy();
        };
      });
    }
  }
  void attach().catch(() => {
    /* Preserve the standard iframe on SDK failure. */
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
