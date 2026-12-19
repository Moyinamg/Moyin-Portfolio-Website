import { AudiomackInput, AudiomackTrial } from "./AudiomackLab";
import { createRoot } from "react-dom/client";
import { useEffect, useRef, useState } from "react";
import { fromPublicLink, soundcloud, type Sound } from "./welcome/embeds";
import { originals, source } from "./welcome/catalog";
import { resolveSong } from "./welcome/playback";
import "./lab.css";

type Sample = {
  provider: string;
  title: string;
  url: string;
  seconds?: number;
};
const sc = "SoundCloud";
const samples: Sample[] = [
  ...Array.from(soundcloud, ([key, [path, seconds]]) => ({
    provider: sc,
    title: key.replace("/", " · "),
    url: "https://soundcloud.com/" + path,
    seconds,
  })),
  {
    provider: sc,
    title: "LAKEY INSPIRED · Chill Day (CC BY-SA)",
    url: "https://soundcloud.com/lakeyinspired/chill-day",
  },
  {
    provider: sc,
    title: "Josh Woodward · Coffee (CC BY)",
    url: "https://soundcloud.com/joshwoodward/coffee",
  },
  {
    provider: sc,
    title: "Chris Zabriskie · Divider (CC BY)",
    url: "https://soundcloud.com/chriszabriskie/divider",
  },
  {
    provider: sc,
    title: "Forss · Flickermood (widget control)",
    url: "https://soundcloud.com/forss/flickermood",
  },
  ...[
    ["Davido", "FEEL", 155],
    ["Asake", "Terminator", 156],
    ["Burna Boy", "Last Last", 172],
    ["Tyla", "Water", 200],
    ["Wizkid", "Essence (feat. Tems)", 249],
  ].map(([artist, name, seconds]) => ({
    provider: "Audius",
    title: artist + " · " + name,
    seconds: Number(seconds),
    url: "",
  })),
  {
    provider: "Originals",
    title: originals[0].title,
    url: source(originals[0]),
    seconds: originals[0].duration,
  },
  {
    provider: "Apple Music",
    title: "Davido · Fall (preview)",
    url: "https://embed.music.apple.com/ng/song/1243164657",
  },
  {
    provider: "YouTube",
    title: "Davido · Fall (video)",
    url: "https://youtu.be/3Iyuym-Gci0",
  },
];
type Widget = {
  pause: () => void;
  bind: (event: string, cb: (data?: unknown) => void) => void;
  getCurrentSound: (cb: (t: Sound) => void) => void;
  getPosition: (cb: (ms: number) => void) => void;
  getDuration: (cb: (ms: number) => void) => void;
  isPaused: (cb: (paused: boolean) => void) => void;
};
type Factory = ((frame: HTMLIFrameElement) => Widget) & {
  Events: Record<string, string>;
};
type YTPlayer = {
  getDuration: () => number;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  pauseVideo: () => void;
};
type SDK = Window & {
  SC?: { Widget: Factory };
  YT?: {
    ready: (fn: () => void) => void;
    Player: new (
      frame: HTMLIFrameElement,
      options: {
        events: { onError: (e: { data: number }) => void; onReady: () => void };
      },
    ) => YTPlayer;
  };
};
const sdk = window as SDK;
const scripts = new Map<string, Promise<void>>();
function load(src: string) {
  if (!scripts.has(src))
    scripts.set(
      src,
      new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = src;
        s.onload = () => resolve();
        s.onerror = () => {
          scripts.delete(src);
          reject(Error("SDK unavailable · " + new URL(src).hostname));
        };
        document.head.append(s);
      }),
    );
  return scripts.get(src)!;
}
const format = (s: number) => (s > 0 ? s.toFixed(1) + " s" : "—");
function Lab() {
  const [choice, choose] = useState(0),
    [custom, setCustom] = useState("");
  const [run, start] = useState<Sample | null>(null);
  const [serial, bump] = useState(0);
  function test(sample: Sample) {
    start(sample);
    bump((i) => i + 1);
  }
  return (
    <>
      <small>MOYIN AMG / Preview diagnostics</small>
      <h1>Listening test</h1>
      <p>
        Load a recording and press Play in its official player. Confirm you hear
        it, then scroll past the player. Keep this tab active and avoid seeking.
        Only one test runs at a time.
      </p>
      <label>
        Recording
        <select value={choice} onChange={(e) => choose(Number(e.target.value))}>
          {samples.map((t, i) => (
            <option key={i} value={i}>
              {t.provider} · {t.title}
            </option>
          ))}
        </select>
      </label>
      <button onClick={() => test(samples[choice])}>Load test</button>
      <button onClick={() => start(null)}>Stop &amp; clear</button>
      <details>
        <summary>Test a public SoundCloud track</summary>
        <input
          aria-label="Public SoundCloud URL"
          placeholder="https://soundcloud.com/artist/track"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
        />
        <button
          disabled={fromPublicLink(custom)?.provider !== sc}
          onClick={() =>
            test({
              provider: sc,
              title: "Custom track",
              url: new URL(
                fromPublicLink(custom)!.urls.SoundCloud!,
              ).searchParams.get("url")!,
            })
          }
        >
          Load widget
        </button>
      </details>
      <AudiomackInput
        load={(title, url) => test({ provider: "Audiomack", title, url })}
      />
      {run?.provider === "Audiomack" ? (
        <AudiomackTrial key={serial} {...run} />
      ) : (
        run && <Trial key={serial} sample={run} />
      )}
    </>
  );
}
function Trial({ sample: t }: { sample: Sample }) {
  const host = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLElement>(null);
  const [data, set] = useState({
    duration: 0,
    position: 0,
    off: 0,
    away: false,
    state: "Loading",
    detail: "",
    error: "",
    bytes: 0,
    ended: false,
  });
  const [notes, note] = useState<string[]>([]);
  const [heard, confirm] = useState(false);
  const [protection, setProtection] = useState("");
  const [oembed, meta] = useState("");
  const { provider } = t;
  useEffect(() => {
    const el = host.current!,
      abort = new AbortController();
    let timer = 0,
      deadline = 0,
      position = 0,
      previous = 0,
      lastTime = 0,
      away = false,
      off = 0,
      lastMove = performance.now(),
      play = false,
      requested = false;
    const alive = () => !abort.signal.aborted;
    const patch = (updates: Partial<typeof data>) => {
      if (alive()) set((old) => ({ ...old, ...updates }));
    };
    const log = (s: string) => {
      if (alive())
        note((n) => [
          ...n.slice(-18),
          new Date().toLocaleTimeString() + " · " + s,
        ]);
    };
    const error = (s: string) => {
      patch({ error: s, state: "Error" });
      log(s);
    };
    function tick(p: number, d: number, playing: boolean) {
      if (!alive() || !Number.isFinite(p)) return;
      const now = performance.now(),
        delta = p - position,
        dt = (now - lastTime) / 1000;
      if (delta > 0) lastMove = now;
      if (playing !== play) {
        play = playing;
        lastMove = now;
        log((play ? "Play" : "Paused") + " at " + p.toFixed(1) + " s");
      }
      if (
        away &&
        !document.hidden &&
        previous &&
        playing &&
        delta > 0 &&
        dt < 2 &&
        delta <= dt + 0.45
      )
        off += Math.min(delta, dt + 0.1);
      position = p;
      lastTime = now;
      previous = away && !document.hidden ? 1 : 0;
      patch({
        position: p,
        duration: Number.isFinite(d) ? d : 0,
        off,
        state: playing
          ? now - lastMove > 4000
            ? "Clock stalled"
            : delta > 0
              ? "Clock advancing"
              : "Play requested"
          : p
            ? "Paused / ended"
            : requested && now - lastMove > 4000
              ? "No progress after Play"
              : "Waiting for Play",
      });
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        away = !entry.isIntersecting;
        previous = 0;
        patch({ away });
        log(
          (away ? "Outside view" : "Visible") +
            " at " +
            position.toFixed(1) +
            " s",
        );
      },
      { threshold: 0 },
    );
    const frame = (url: string, h: number) => {
      const f = document.createElement("iframe");
      f.height = String(h);
      f.title = t.title;
      f.allow =
        provider === sc
          ? "autoplay; encrypted-media"
          : "encrypted-media; fullscreen";
      f.referrerPolicy = "strict-origin-when-cross-origin";
      f.src = url;
      el.append(f);
      observer.observe(f);
      return f;
    };
    async function init() {
      if (provider === sc) {
        const f = frame(fromPublicLink(t.url)!.urls.SoundCloud!, 166);
        await load("https://w.soundcloud.com/player/api.js");
        if (!alive()) return;
        const api = sdk.SC!.Widget,
          w = api(f),
          events = api.Events;
        let duration = 0,
          paused = true;
        const info = () => {
          w.getCurrentSound((s) => {
            if (!s) return;
            patch({
              detail: [
                s.user?.username,
                s.user?.verified ? "verified account" : "account unconfirmed",
                s.title,
                s.policy || "rights unknown",
                s.streamable === false ? "not streamable" : "",
              ]
                .filter(Boolean)
                .join(" · "),
            });
          });
          w.getDuration((ms) => (duration = ms / 1000));
        };
        w.bind(events.READY, () => {
          log("Widget ready");
          info();
        });
        w.bind(events.ERROR, (e) =>
          error(
            "SoundCloud widget error · " +
              (typeof e === "string" ? e : "No reason supplied"),
          ),
        );
        w.bind(events.PLAY, () => {
          requested = true;
          lastMove = performance.now();
          log("Play event");
          info();
        });
        w.bind(events.PAUSE, () =>
          log("Pause event at " + position.toFixed(1) + " s"),
        );
        w.bind(events.FINISH, () => {
          patch({ ended: true });
          log("Finish event");
        });
        timer = window.setInterval(() => {
          if (!duration) info();
          w.isPaused((b) => (paused = b));
          w.getPosition((ms) => tick(ms / 1000, duration, !paused));
        }, 500);
      } else if (provider === "Apple Music") {
        frame(t.url, 175);
        patch({
          state: "Manual check",
          detail:
            "Apple’s public embed exposes no supported clock here. Read its timer and check by ear.",
        });
      } else if (provider === "YouTube") {
        const f = frame(
          fromPublicLink(t.url)!.urls.YouTube +
            "&enablejsapi=1&origin=" +
            encodeURIComponent(location.origin),
          250,
        );
        await load("https://www.youtube.com/iframe_api");
        if (!alive()) return;
        sdk.YT!.ready(() => {
          if (!alive()) return;
          const yt = new sdk.YT!.Player(f, {
            events: {
              onError: (e) => error("YouTube error " + e.data),
              onReady: () => {
                if (!alive()) return;
                timer = window.setInterval(() => {
                  const playing = yt.getPlayerState() === 1;
                  if (playing && (away || document.hidden)) yt.pauseVideo();
                  tick(yt.getCurrentTime(), yt.getDuration(), playing);
                }, 400);
              },
            },
          });
        });
      } else {
        let url = t.url;
        if (provider === "Audius") {
          const [artist, name] = t.title.split(" · ");
          const track = await resolveSong(
            { artist, name, seconds: t.seconds! },
            AbortSignal.any([abort.signal, AbortSignal.timeout(16000)]),
          );
          if (!alive()) return;
          if (!track?.link)
            throw Error(
              "No matching stream passed the duration and load checks.",
            );
          url = source(track);
          patch({
            detail:
              track.artist +
              " · " +
              track.title +
              " · " +
              track.link +
              " · recording unverified",
          });
        }
        const a = document.createElement("audio");
        a.controls = true;
        a.preload = "metadata";
        el.append(a);
        observer.observe(a);
        a.onerror = () =>
          error(
            "Media error " +
              a.error?.code +
              " · " +
              (a.error?.message || "Stream unavailable"),
          );
        a.onended = () => {
          patch({ ended: true });
          log("Ended");
        };
        a.src = url;
        timer = window.setInterval(() => {
          tick(a.currentTime, a.duration, !a.paused && !a.seeking);
          patch({
            bytes:
              (a as HTMLAudioElement & { webkitAudioDecodedByteCount?: number })
                .webkitAudioDecodedByteCount || 0,
          });
        }, 500);
      }
    }
    deadline = window.setTimeout(() => {
      if (!lastTime && provider !== "Apple Music")
        log(
          "No clock response after 15 s. Check browser permissions, region or network.",
        );
    }, 15000);
    init().catch((e) => error(e.message));
    return () => {
      abort.abort();
      clearInterval(timer);
      clearTimeout(deadline);
      observer.disconnect();
      const a = el.querySelector("audio");
      if (a) {
        a.pause();
        a.removeAttribute("src");
        a.load();
      }
      el.replaceChildren();
    };
  }, [t]);
  async function checkProtectedAudio() {
    try {
      await navigator.requestMediaKeySystemAccess("com.widevine.alpha", [
        {
          initDataTypes: ["cenc"],
          audioCapabilities: [{ contentType: 'audio/mp4; codecs="mp4a.40.2"' }],
        },
      ]);
      setProtection(
        "Widevine audio supported. Track access still depends on SoundCloud.",
      );
    } catch (e) {
      setProtection("Widevine audio check failed · " + String(e));
    }
  }
  async function checkMeta() {
    try {
      const r = await fetch(
        "https://soundcloud.com/oembed?format=json&url=" +
          encodeURIComponent(t.url),
        { credentials: "omit", signal: AbortSignal.timeout(8000) },
      );
      if (!r.ok) throw Error("HTTP " + r.status);
      meta("oEmbed metadata only · " + (await r.json()).title);
    } catch (e) {
      meta(
        "oEmbed unavailable · " +
          String(e) +
          " (network or browser access may be restricted)",
      );
    }
  }
  const report = (
    <>
      <dl>
        {Object.entries({
          Provider: provider,
          State: data.ended ? "Ended" : data.state,
          Position:
            provider === "Apple Music"
              ? "See player"
              : data.position.toFixed(1) + " s",
          Duration: format(data.duration),
          "Outside view": data.away ? "Yes" : "No",
          "Off-screen progress":
            provider === "Apple Music" ? "Manual" : data.off.toFixed(1) + " s",
        }).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <strong>
        {data.error ||
          (provider === "YouTube"
            ? "Video pauses outside view."
            : provider === "Apple Music"
              ? "Manual observation only."
              : data.state === "Clock stalled" ||
                  data.state === "No progress after Play"
                ? "No clock movement. Check provider messages and audio permissions."
                : data.off >= 5
                  ? "Clock advanced outside view."
                  : data.away
                    ? "Checking for continued progress…"
                    : "Scroll away during playback.")}
      </strong>
      <p>{data.detail}</p>
      {data.bytes > 0 && <p>{data.bytes} audio bytes decoded</p>}
      <label>
        <input
          style={{ width: "auto" }}
          type="checkbox"
          checked={heard}
          onChange={(e) => confirm(e.target.checked)}
        />{" "}
        I heard audio while the player was out of view
      </label>
      <pre>{notes.join("\n")}</pre>
    </>
  );
  return (
    <>
      <h2>{t.title}</h2>
      <div ref={host} />
      <button onClick={() => bottom.current?.scrollIntoView()}>
        Scroll past player ↓
      </button>
      {provider === sc && (
        <>
          <button onClick={checkMeta}>Check oEmbed</button>
          <button onClick={checkProtectedAudio}>Check protected audio</button>
          <p>{protection}</p>
          <a
            style={{ color: "#20e6d6" }}
            href={t.url}
            target="_blank"
            rel="noreferrer"
            onClick={() => {
              const f = host.current?.querySelector("iframe");
              if (f && sdk.SC) sdk.SC.Widget(f).pause();
            }}
          >
            Compare on SoundCloud ↗
          </a>
        </>
      )}
      <p>{oembed}</p>
      {report}
      <aside>
        Position and duration come from the provider. Seeking, a listed duration
        or a Play event cannot prove full playback. Listen through the end to
        check for a preview cutoff. Test results stay on this device.
      </aside>
      <section ref={bottom}>
        <small>Scroll check · {t.title}</small>
        {report}
        <button onClick={() => window.scrollTo(0, 0)}>Back to player ↑</button>
      </section>
    </>
  );
}
createRoot(document.getElementById("lab")!).render(<Lab />);
