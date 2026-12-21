import { Challenge, Award } from "./Earn";
import { countFor, earned, type Answer } from "@shared/paradise";
import { stops, recipe, cues } from "./timeline";
import { Collection, Ribbon, shelves } from "./Collection";
import {
  useCallback,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { Link } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  RotateCcw,
  RotateCw,
  Minus,
  Plus,
  X,
  Compass,
  Volume2,
  VolumeX,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import {
  gifts,
  kinds,
  shows,
  type Kind,
  type Parcel,
  type Received,
} from "@shared/gifts";
import type { gallery } from "./gallery";
import "./gift.css";
import "./paradise.css";

type Panel =
  | "Explore"
  | "Vault"
  | "Support"
  | "Earn your gift"
  | "It’s yours"
  | "Explore the estate"
  | "Personalize"
  | "Review"
  | "Delivered"
  | "View gift"
  | "Camera";
function draft(kind: Kind): Parcel {
  return {
    kind,
    finish: gifts[kind][4][0],
    show: "Golden hour",
    anonymous: true,
    sender: "",
    message: "",
    id: crypto.randomUUID(),
    name:
      kind === "jet"
        ? "MOYIN"
        : kind === "earth"
          ? "For Moyin"
          : kind === "island"
            ? "Moyin Island"
            : kind === "house"
              ? "Moyin Estate"
              : "",
    plate: "MOYIN AMG",
    ownerName: "",
    rims: "Silver",
    interior: "Cognac",
  };
}
function Choices({
  name,
  options,
  value,
  set,
}: {
  name: string;
  options: readonly string[];
  value: string;
  set: (v: string) => void;
}) {
  return (
    <label>
      {name}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
function Dialog({
  close,
  title,
  children,
}: {
  close: () => void;
  title: Panel;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className="gift-dialog"
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <h2>{title}</h2>
        <button type="button" aria-label="Close" onClick={close}>
          <X />
        </button>
      </header>
      {children}
    </dialog>
  );
}
function Support() {
  const handle = import.meta.env.VITE_GIFT_HANDLE?.slice(0, 120);
  const url = import.meta.env.VITE_GIFT_PAYMENT_URL;
  const target = url && url.length <= 512 && /^https:\/\//.test(url) ? url : "";
  return (
    <>
      <p>All virtual gifts are free. Want to help me build my next project?</p>
      {(handle || target) && (
        <section>
          <QRCodeSVG
            value={target || handle}
            size={152}
            marginSize={3}
            title="Support Moyin"
          />
          <p>{handle}</p>
          {target && (
            <a href={target} target="_blank" rel="noopener noreferrer">
              Open payment page ↗
            </a>
          )}
        </section>
      )}
      <a
        className="send"
        href="mailto:moyin817@gmail.com?subject=Project%20sponsorship"
      >
        Ask about sponsorship
      </a>
    </>
  );
}
function Notes({ p }: { p: Parcel }) {
  return (
    <>
      <h3>{gifts[p.kind][0]}</h3>
      <p>
        {[
          p.finish,
          p.show,
          p.name,
          ...(p.kind === "amg" ? [p.plate, p.interior, p.rims + " rims"] : []),
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {p.ownerName && <p>Virtual ownership · {p.ownerName}</p>}
      <blockquote>{p.message}</blockquote>
      <p>From {p.anonymous ? "Anonymous" : p.sender}</p>
    </>
  );
}
function Vault({ view }: { view: (p: Received) => void }) {
  const [items, list] = useState<Received[]>(),
    [busy, wait] = useState(false),
    [err, error] = useState(""),
    [archive, tab] = useState(false);
  const key = useRef("");
  async function act(op: string, id?: string, value?: boolean) {
    if (busy) return;
    wait(true);
    error("");
    try {
      const r = await fetch("/api/gifts/vault", {
        method: "POST",
        cache: "no-store",
        headers: {
          Authorization: "Bearer " + key.current,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ op, id, value }),
      });
      if (!r.ok) throw Error();
      const data = await r.json();
      if (!Array.isArray(data.items)) throw Error();
      list(data.items);
      if (op === "opened") view(data.items.find((v: Received) => v.id === id));
    } catch {
      error("Vault unavailable. Check your owner key and connection.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      {err && <p role="alert">{err}</p>}
      {!items ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            key.current = String(new FormData(e.currentTarget).get("key"));
            e.currentTarget.reset();
            void act("list");
          }}
        >
          <label>
            Private owner key
            <input name="key" type="password" required autoComplete="off" />
          </label>
          <button disabled={busy}>Unlock vault</button>
        </form>
      ) : (
        <fieldset disabled={busy}>
          <button onClick={() => tab(!archive)}>
            {archive ? "Show inbox" : "Show archive"}
          </button>
          <button
            onClick={() => {
              key.current = "";
              list(undefined);
            }}
          >
            Lock
          </button>
          {!items.some((p) => p.archived === archive) && (
            <p>Nothing here yet.</p>
          )}
          {items
            .filter((p) => p.archived === archive)
            .map((p) => (
              <section key={p.id}>
                <p>
                  {!p.opened && "New · "}
                  {gifts[p.kind][0]} · {p.anonymous ? "Anonymous" : p.sender}
                </p>
                <small>{new Date(p.created).toLocaleString()}</small>
                <div>
                  <button onClick={() => act("opened", p.id, true)}>
                    Open
                  </button>
                  <button onClick={() => act("favorite", p.id, !p.favorite)}>
                    {p.favorite ? "Unfavorite" : "Favorite"}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(archive ? "Restore gift?" : "Archive gift?"))
                        void act("archived", p.id, !archive);
                    }}
                  >
                    {archive ? "Restore" : "Archive"}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Permanently delete this gift and message?"))
                        void act("delete", p.id, true);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </section>
            ))}
        </fieldset>
      )}
    </>
  );
}

const scenes = ["amg", "garri", "goat", "garden"];
export default function GiftRoom({
  reduced,
  quiet,
}: {
  reduced: boolean;
  quiet: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    world = useRef<ReturnType<typeof gallery>>(),
    sound = useRef<AudioContext>();
  const [p, set] = useState(() => draft("amg")),
    [room, go] = useState(0),
    [panel, show] = useState<Panel>(),
    [doors, open] = useState(false);
  const [reading, read] = useState<Received>(),
    [sfx, enable] = useState(false),
    [ready, loaded] = useState("loading"),
    [busy, wait] = useState(false),
    [err, error] = useState("");
  const [selection, select] = useState<Kind>("amg");
  const [preview, setPreview] = useState(() => draft("amg"));
  useEffect(() => {
    if (room) return;
    const timer = setTimeout(
      () => setPreview(selection === p.kind ? p : draft(selection)),
      75,
    );
    const i = scenes.indexOf(selection);
    if (i >= 0 || selection === "house" || selection === "island") {
      const img = new Image();
      img.src = i < 0 ? "/gift-assets/bay.webp" : "/estate/set" + i + ".webp";
    }
    return () => clearTimeout(timer);
  }, [selection, p, room]);
  function chime(strong = false, force = false) {
    if (quiet || (!sfx && !force) || !window.AudioContext) return;
    try {
      const ctx = (sound.current ??= new AudioContext());
      void ctx.resume();
      const now = ctx.currentTime;
      (strong ? [220, 329.63, 493.88] : [440]).forEach((hz, i) => {
        const osc = ctx.createOscillator(),
          gain = ctx.createGain(),
          at = now + 0.093 * i;
        osc.frequency.value = hz;
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(0.034, at + 0.04);
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          at + (strong ? 1.36 : 0.33),
        );
        osc.connect(gain).connect(ctx.destination);
        osc.start(at);
        osc.stop(at + 1.45);
      });
    } catch {}
  }
  const [motion, reduce] = useState(
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const still = reduced || motion;
  const [wins, unlock] = useState<Partial<Record<Kind, Answer[]>>>({});
  const proof = wins[p.kind] || [];
  const owns = earned(p.kind, proof);
  const item = reading || p;
  const [title, area, action, finish, options] = gifts[item.kind];
  const visit = useRef((r: number) => {});
  function choose(kind: Kind, r: number = gifts[kind][1]) {
    read(undefined);
    open(false);
    show(undefined);
    error("");
    if (r !== 0 && kind !== "bag") select(kind);
    if (r !== 0 && kind !== p.kind)
      set({
        ...draft(kind),
        anonymous: p.anonymous,
        sender: p.sender,
        message: p.message,
        show: p.show,
      });
    go(r);
    world.current?.reset();
  }
  visit.current = (r) => {
    choose(
      r === 0
        ? "butterfly"
        : r === 6
          ? p.kind
          : kinds.find((k) => gifts[k][1] === r)!,
      r,
    );
    if (r === 6) personalize();
  };
  function step(n: number) {
    const group =
      room === 0 || room >= 5
        ? kinds
        : kinds.filter((k) => gifts[k][1] === room);
    choose(group[(group.indexOf(item.kind) + n + group.length) % group.length]);
  }
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)"),
      sync = () => reduce(m.matches);
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);
  // Let the first visit finish its intro before GPU initialization.
  const [arrived, enterGallery] = useState(false);
  const arrive = useCallback(() => enterGallery(true), []);
  useEffect(
    () => () => {
      void sound.current?.close();
      sound.current = undefined;
    },
    [],
  );
  useEffect(() => {
    if (!arrived) return;
    let active = true;
    const el = canvas.current!;
    function fail() {
      world.current?.dispose();
      world.current = undefined;
      loaded("fallback");
    }
    el.addEventListener("webglcontextlost", fail);
    import("./gallery")
      .then(({ gallery }) => {
        if (active) {
          world.current = gallery(el);
          loaded("ready");
        }
      })
      .catch(() => {
        if (active) fail();
      });
    return () => {
      active = false;
      loaded("loading");
      el.removeEventListener("webglcontextlost", fail);
      world.current?.dispose();
      world.current = undefined;
    };
  }, [arrived]);
  useEffect(() => {
    world.current?.update(room, room ? item : preview, still, !!room && doors);
  }, [room, item, preview, ready, still, doors]);
  useEffect(() => {
    if (quiet || !sfx) {
      void sound.current?.close();
      sound.current = undefined;
    }
  }, [quiet, sfx]);
  const [stop, at] = useState(0),
    [guided, guide] = useState(false);
  const [running, run] = useState(false),
    [stepIndex, stage] = useState(0),
    [pitch, tune] = useState(1);
  const sounds = useRef<HTMLAudioElement[]>([]),
    clocks = useRef<number[]>([]);
  function silence() {
    sounds.current.forEach((a) => a.pause());
    sounds.current = [];
  }
  function clear() {
    clocks.current.forEach((n) => clearTimeout(n));
    clocks.current = [];
    silence();
  }
  useEffect(() => {
    at(0);
    guide(false);
    run(false);
    stage(0);
    world.current?.stop();
    return clear;
  }, [room, item.kind]);
  const muted = useRef(true);
  muted.current = quiet || !sfx;
  useEffect(() => {
    if (quiet || !sfx) silence();
  }, [quiet, sfx]);
  useEffect(() => {
    if (item.kind !== "house" || !room) {
      world.current?.tour(0, false);
      return;
    }
    world.current?.tour(stop, guided);
    if (!guided || still) return;
    const timer = setTimeout(
      () => {
        if (stop === stops.length - 1) guide(false);
        else at(stop + 1);
      },
      stop ? 3900 : 8300,
    );
    return () => clearTimeout(timer);
  }, [guided, stop, still, item.kind, room, ready]);
  function jump(i: number) {
    guide(false);
    at(i);
    show(undefined);
  }
  function play() {
    const id = item.kind;
    if (id === "house") {
      if (still) jump((stop + 1) % stops.length);
      else if (guided || stop) jump(0);
      else guide(true);
      return;
    }
    clear();
    if (id === "generator" && running) {
      run(false);
      world.current?.stop();
      return;
    }
    const enabled = !quiet && (sfx || id === "drum");
    if (enabled && !sfx) enable(true);
    function later(fn: () => void, ms: number) {
      clocks.current.push(window.setTimeout(fn, ms));
    }
    function clip(name: string, delay = 0) {
      if (!enabled) return;
      const sample = name === "goat" || name === "dundun";
      const a = new Audio(
        (sample ? "/gift-assets/" : "/paradise/") + name + ".mp3",
      );
      a.volume = name === "idle" ? 0.19 : 0.49;
      a.loop = name === "idle";
      if (name === "dundun") {
        a.preservesPitch = false;
        a.playbackRate = pitch;
      }
      sounds.current.push(a);
      const start = () => void a.play().catch(() => {});
      if (delay)
        later(() => {
          if (!muted.current) start();
        }, delay);
      else start();
      return a;
    }
    world.current?.reveal(id === "drum" ? clip("dundun") : undefined);
    if (id === "drum") return;
    if (id === "goat") {
      clip("goat");
      return;
    }
    if (id === "generator") {
      run(true);
      clip("pull");
      clip("start", 510);
      clip("idle", 3630);
      return;
    }
    if (id === "garri") {
      stage(still ? 7 : 0);
      if (!still) {
        run(true);
        cues.forEach((u, i) =>
          later(() => {
            stage(i);
            if (i === 7) run(false);
          }, u * 10000),
        );
        clip("pour", 600);
        clip("pour", 2300);
        clip("ice", 5800);
        clip("stir", 7000);
      } else clip("ice");
      return;
    }
    if (id === "broom") {
      clip("sweep");
      if (!still) clip("sweep", 2500);
      return;
    }
    if (!still && (id === "amg" || id === "island")) {
      run(true);
      later(() => run(false), id === "amg" ? 7000 : 9000);
    }
    if (!enabled) return;
    if (!window.AudioContext) return;
    const ctx = (sound.current ??= new AudioContext());
    void ctx.resume();
    const horn = item.kind === "keke";
    const notes = horn ? [390, 0, 460] : [523, 659, 784, 1046];
    notes.forEach((hz, i) => {
      if (!hz) return;
      const osc = ctx.createOscillator(),
        gain = ctx.createGain(),
        at = ctx.currentTime + i * 0.164;
      osc.type = horn ? "triangle" : "sine";
      osc.frequency.setValueAtTime(hz, at);
      osc.frequency.exponentialRampToValueAtTime(hz, at + 0.13);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(0.065, at + 0.009);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + (horn ? 0.16 : 0.57));
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.6);
    });
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        !room ||
        panel ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        document.querySelector('dialog[open], [role="dialog"]') ||
        (e.target instanceof HTMLElement &&
          e.target.closest("input,select,textarea,.dock"))
      )
        return;
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "arrowright") {
        e.preventDefault();
        step(k === "arrowleft" ? -1 : 1);
      }
      if (["a", "s", "d", "w"].includes(k))
        world.current?.move(
          k === "a" ? -0.36 : k === "d" ? 0.36 : 0,
          k === "w" ? -0.36 : k === "s" ? 0.36 : 0,
        );
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  function change(v: Partial<Parcel>) {
    set({ ...p, ...v, id: crypto.randomUUID() });
    error("");
  }
  async function send() {
    if (busy || !owns) return;
    wait(true);
    error("");
    try {
      const r = await fetch("/api/gifts/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...p, answers: proof }),
      });
      if (r.status === 429)
        return error("The vault is busy. Please retry later.");
      if (r.status !== 201 || (await r.json()).id !== p.id) throw Error();
      if (!still) await new Promise((resolve) => setTimeout(resolve, 850));
      show("Delivered");
      chime(true);
      unlock(({ [p.kind]: _, ...rest }) => rest);
    } catch {
      error(
        "Delivery unconfirmed. Retry here with the same gift ID. Editing creates a new gift.",
      );
    } finally {
      wait(false);
    }
  }
  function close() {
    if (busy) return;
    if (panel === "Personalize" && !p.plate.trim())
      change({ plate: "MOYIN AMG" });
    if (panel === "Delivered") {
      set(draft(p.kind));
      go(area);
    }
    show(undefined);
  }
  function personalize() {
    if (!owns) {
      show("Earn your gift");
      return;
    }
    go(6);
    show("Personalize");
  }
  return (
    <main
      className="gift-world"
      data-still={still}
      data-powered={item.kind === "generator" && running}
      aria-label="Gift Room"
      data-room={room ? item.kind : "hall"}
    >
      <Collection
        arrived={arrive}
        owned={wins}
        active={selection}
        hidden={!!room}
        select={select}
        enter={() => choose(selection)}
        still={still}
        fallback={ready !== "ready" || selection !== preview.kind}
        blocked={!!panel}
        sound={sfx}
        onSound={
          quiet
            ? undefined
            : () => {
                enable(!sfx);
                if (!sfx) chime(true, true);
              }
        }
        chime={chime}
      />
      {!!room && (
        <div
          key={"vista-" + item.kind}
          className="vista"
          style={{
            backgroundImage:
              item.kind === "house" || item.kind === "island"
                ? "url(/gift-assets/bay.webp)"
                : scenes.includes(item.kind)
                  ? "url(/estate/set" + scenes.indexOf(item.kind) + ".webp)"
                  : undefined,
          }}
        />
      )}
      <canvas
        data-changing={
          !room && (selection !== preview.kind || ready !== "ready")
        }
        aria-hidden={!room}
        ref={canvas}
        aria-label="3D gift. Drag to explore, use WASD to move or choose Camera."
      />
      <header>
        {room ? (
          <button onClick={() => visit.current(0)}>
            <ArrowLeft /> Gift Room
          </button>
        ) : (
          <Link href="/">
            <ArrowLeft /> Portfolio
          </Link>
        )}
        {!room && (
          <strong className="collection-logo">
            <Ribbon />
            The Gift Room
          </strong>
        )}
        <nav>
          {!!room && ready === "ready" && (
            <button aria-label="Camera" onClick={() => show("Camera")}>
              <Camera />
            </button>
          )}
          <button
            onClick={() => {
              enable(!sfx);
              if (!sfx) chime(true, true);
            }}
            aria-label="Gift sounds"
            aria-pressed={sfx}
            title={quiet ? "Quiet during music" : "Gift sounds"}
          >
            {sfx && !quiet ? <Volume2 /> : <VolumeX />}
          </button>
          <button onClick={() => show("Explore")}>
            {room ? (
              <>
                <Compass /> Explore
              </>
            ) : (
              "Index"
            )}
          </button>
        </nav>
      </header>
      {!!room && (
        <article key={item.kind} aria-live="polite">
          <div>
            <h1>{title}</h1>
            {ready === "fallback" ? (
              <p>3D unavailable. You can still personalize your gift.</p>
            ) : ready === "loading" ? (
              <p>Preparing your view…</p>
            ) : (
              <p>
                {item.kind === "drum" ? (
                  <a
                    href="/gift-assets/credits.txt"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Drum · Bamidele S. Ajayi · CC BY-SA 4.0
                  </a>
                ) : item.kind === "garden" ? (
                  "Drag to explore the garden"
                ) : (
                  "Drag to turn · Camera to zoom"
                )}
              </p>
            )}
          </div>
          <div className="actions">
            {reading ? (
              <>
                <button onClick={() => show("View gift")}>Read message</button>
                <button onClick={() => visit.current(0)}>Lock & exit</button>
              </>
            ) : (
              <button className="send" onClick={personalize}>
                {!owns
                  ? "Earn this gift"
                  : room === 6
                    ? "Edit gift"
                    : "Personalize gift"}{" "}
                <ArrowRight />
              </button>
            )}
            {room === 6 && !reading && (
              <button onClick={() => show("Review")}>Review</button>
            )}
            {!!room && ready === "ready" && (
              <button
                onClick={() => {
                  if (item.kind === "amg") open(false);
                  play();
                }}
              >
                {item.kind === "house"
                  ? still
                    ? "Next room"
                    : guided || stop
                      ? "Exit tour"
                      : action
                  : item.kind === "generator" && running
                    ? "Switch off"
                    : action}
              </button>
            )}
            {running && (item.kind === "amg" || item.kind === "island") && (
              <button
                onClick={() => {
                  clear();
                  run(false);
                  world.current?.skip();
                }}
              >
                Skip animation
              </button>
            )}
            {ready === "ready" && item.kind === "house" && (
              <>
                <button onClick={() => show("Explore the estate")}>
                  Rooms · {stops[stop]}
                </button>
                {guided && (
                  <button onClick={() => jump((stop + 1) % stops.length)}>
                    Skip to next
                  </button>
                )}
              </>
            )}
            {ready === "ready" && item.kind === "garri" && (
              <>
                {running ? (
                  <button
                    onClick={() => {
                      clear();
                      stage(7);
                      run(false);
                      world.current?.skip();
                    }}
                  >
                    {recipe[stepIndex]} · Skip
                  </button>
                ) : (
                  stepIndex === 7 && <span className="served">{recipe[7]}</span>
                )}
              </>
            )}
            {ready === "ready" && item.kind === "drum" && !quiet && (
              <select
                aria-label="Drum pitch"
                value={pitch}
                onChange={(e) => {
                  const rate = Number(e.target.value);
                  tune(rate);
                  sounds.current.forEach((a) => (a.playbackRate = rate));
                }}
              >
                <option value={0.81}>Low pitch</option>
                <option value={1}>Natural pitch</option>
                <option value={1.22}>High pitch</option>
              </select>
            )}
            {!!room && item.kind === "amg" && (
              <button onClick={() => open(!doors)}>
                {doors ? "Close" : "Open"} doors
              </button>
            )}
          </div>
        </article>
      )}
      {panel && (
        <Dialog key={panel} title={panel} close={close}>
          {panel === "Explore the estate" && (
            <section className="rooms">
              {stops.map((name, i) => (
                <button
                  key={name}
                  aria-pressed={stop === i}
                  onClick={() => jump(i)}
                >
                  {name}
                </button>
              ))}
            </section>
          )}
          {panel === "Explore" && (
            <>
              {!!room && (
                <button onClick={() => visit.current(0)}>Gift Room</button>
              )}

              {(["Support", "Vault"] as const).map((x) => (
                <button key={x} onClick={() => show(x)}>
                  {x}
                </button>
              ))}
              {shelves.map(({ title: name, list }) => (
                <section key={name}>
                  <h3>{name}</h3>
                  {list.map((k) => (
                    <button key={k} onClick={() => choose(k)}>
                      {gifts[k][0]}
                    </button>
                  ))}
                </section>
              ))}
            </>
          )}
          {panel === "Camera" && (
            <>
              <p>
                Drag to turn. Use W A S D to move and arrow keys to browse
                gifts.
              </p>
              <button
                aria-label="Turn left"
                onClick={() => world.current?.spin(-0.52)}
              >
                <RotateCcw />
              </button>
              <button
                aria-label="Turn right"
                onClick={() => world.current?.spin(0.52)}
              >
                <RotateCw />
              </button>
              <button
                aria-label="Zoom out"
                onClick={() => world.current?.magnify(0.86)}
              >
                <Minus />
              </button>
              <button
                aria-label="Zoom in"
                onClick={() => world.current?.magnify(1.16)}
              >
                <Plus />
              </button>
              <div>
                {["Left", "Right", "Forward", "Back"].map((n, i) => (
                  <button
                    key={n}
                    onClick={() =>
                      world.current?.move(
                        [-0.65, 0.65, 0, 0][i],
                        [0, 0, -0.5, 0.5][i],
                      )
                    }
                  >
                    {n}
                  </button>
                ))}
              </div>
              <button onClick={() => world.current?.reset()}>Reset view</button>
            </>
          )}
          {panel === "Support" && <Support />}
          {panel === "Earn your gift" && (
            <Challenge
              kind={p.kind}
              win={(answers) => {
                unlock({ ...wins, [p.kind]: answers });
                chime(true);
                show("It’s yours");
              }}
            />
          )}
          {panel === "It’s yours" && <Award kind={p.kind} next={personalize} />}
          {panel === "Vault" && (
            <Vault
              view={(v) => {
                read(v);
                go(gifts[v.kind][1]);
                show("View gift");
              }}
            />
          )}
          {panel === "View gift" && reading && (
            <>
              <Notes p={reading} />
              <p>{new Date(reading.created).toLocaleString()}</p>
              <button
                className="send"
                onClick={() => {
                  close();
                  play();
                }}
              >
                Unwrap gift
              </button>
            </>
          )}
          {panel === "Personalize" && owns && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                show("Review");
              }}
            >
              <h3>{title}</h3>
              <label>
                Virtual ownership name (optional)
                <input
                  maxLength={40}
                  value={p.ownerName || ""}
                  placeholder="Name on the certificate"
                  onChange={(e) => change({ ownerName: e.target.value })}
                />
              </label>
              <Choices
                name={finish}
                options={options}
                value={p.finish}
                set={(finish) => change({ finish })}
              />
              {p.kind === "amg" && (
                <>
                  <Choices
                    name="Rims"
                    options={["Silver", "Gold", "Black"]}
                    value={p.rims}
                    set={(rims) => change({ rims })}
                  />
                  <Choices
                    name="Interior"
                    options={["Cognac", "Ivory", "Red"]}
                    value={p.interior}
                    set={(interior) => change({ interior })}
                  />
                  <label>
                    License plate
                    <input readOnly value="MOYIN AMG" />
                  </label>
                </>
              )}
              {[
                "goat",
                "fireworks",
                "house",
                "island",
                "jet",
                "earth",
              ].includes(p.kind) && (
                <label>
                  {p.kind === "goat"
                    ? "Name your goat"
                    : p.kind === "fireworks"
                      ? "Celebration name"
                      : "Dedication"}
                  <input
                    maxLength={26}
                    value={p.name}
                    onChange={(e) => change({ name: e.target.value })}
                  />
                </label>
              )}
              <Choices
                name="Presentation"
                options={shows}
                value={p.show}
                set={(show) => change({ show: show as Parcel["show"] })}
              />
              <label>
                From · leave blank to send anonymously
                <input
                  placeholder="Anonymous"
                  maxLength={60}
                  value={p.sender}
                  onChange={(e) =>
                    change({
                      sender: e.target.value,
                      anonymous: !e.target.value.trim(),
                    })
                  }
                />
              </label>
              <label>
                Private note for Moyin
                <textarea
                  placeholder="Dear Moyin…"
                  maxLength={600}
                  rows={3}
                  value={p.message}
                  onChange={(e) => change({ message: e.target.value })}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  close();
                  play();
                }}
              >
                {ready === "ready" ? "Preview in 3D" : "Return to studio"}
              </button>
              <button className="send">Review gift</button>
            </form>
          )}
          {panel === "Review" && owns && (
            <>
              <div
                className="wrapping"
                data-flight={busy}
                data-level={countFor(p.kind)}
              >
                <img src={"/collection/" + p.kind + ".webp"} alt="" />
                <i />
                <b />
              </div>
              <Notes p={p} />
              <p>Free delivery to Moyin’s private vault.</p>
              {err && <p role="alert">{err}</p>}
              <button disabled={busy} onClick={personalize}>
                Edit
              </button>
              <button className="send" disabled={busy} onClick={send}>
                {busy ? "Sending…" : err ? "Retry delivery" : "Send to Moyin"}
              </button>
            </>
          )}
          {panel === "Delivered" && (
            <>
              <div className="thank">✧</div>
              <h3>Thank you{p.anonymous ? "" : ", " + p.sender}!</h3>
              <p>
                Your {title} reached my vault. You just made my universe a
                little brighter.
              </p>
              <button onClick={close}>Back to the gallery</button>
            </>
          )}
        </Dialog>
      )}
    </main>
  );
}
