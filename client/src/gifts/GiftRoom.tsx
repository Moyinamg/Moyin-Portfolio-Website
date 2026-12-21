import { Collection, Ribbon, shelves } from "./Collection";
import { useState, useEffect, useRef, type ReactNode } from "react";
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

type Panel =
  | "Explore"
  | "Vault"
  | "Support"
  | "Quick quiz"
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
      kind === "island"
        ? "Moyin Island"
        : kind === "house"
          ? "Moyin Estate"
          : "",
    plate: "MOYIN AMG",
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
const quiz = [
  [
    "Which project won Best Community Impact at the Amazon Hackathon?",
    "Everbite",
    "Ada’s Journey",
  ],
  ["What does Ada want to become?", "A computer scientist", "An architect"],
];
function Quiz() {
  const [n, next] = useState(0),
    [hint, set] = useState(false);
  if (n === quiz.length)
    return <p>Two for two. You really did explore my universe!</p>;
  return (
    <>
      <p>{quiz[n][0]}</p>
      {(n ? [2, 1] : [1, 2]).map((i) => (
        <button
          key={i}
          onClick={() => {
            set(i !== 1);
            if (i === 1) next(n + 1);
          }}
        >
          {quiz[n][i]}
        </button>
      ))}
      {hint && <p role="status">One more guess?</p>}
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
  const item = reading || p;
  const [title, area, action, finish, options] = gifts[item.kind];
  const visit = useRef((r: number) => {});
  function choose(kind: Kind, r: number = gifts[kind][1]) {
    read(undefined);
    open(false);
    show(undefined);
    error("");
    if (r !== 0) select(kind);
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
    if (r === 6) show("Personalize");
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
  useEffect(() => {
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
      void sound.current?.close();
      sound.current = undefined;
    };
  }, []);
  useEffect(() => {
    world.current?.update(room, room ? item : preview, still, !!room && doors);
  }, [room, item, preview, ready, still, doors]);
  useEffect(() => {
    if (quiet || !sfx) {
      void sound.current?.close();
      sound.current = undefined;
    }
  }, [quiet, sfx]);
  const giftAudio = useRef<HTMLAudioElement>();
  useEffect(() => {
    if (
      (item.kind !== "drum" && item.kind !== "goat") ||
      !room ||
      quiet ||
      !sfx
    )
      return;
    const audio = new Audio(
      item.kind === "goat"
        ? "/gift-assets/goat.mp3"
        : "/gift-assets/dundun.mp3",
    );
    audio.volume = 0.47;
    giftAudio.current = audio;
    return () => {
      audio.pause();
      giftAudio.current = undefined;
    };
  }, [item.kind, room, quiet, sfx]);
  function play() {
    world.current?.reveal(item.kind === "drum" ? giftAudio.current : undefined);
    if (!sfx || quiet) return;
    if (item.kind === "drum" || item.kind === "goat") {
      const recording = giftAudio.current;
      if (recording) {
        recording.currentTime = 0;
        void recording.play().catch(() => {});
      }
      return;
    }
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
    if (busy) return;
    wait(true);
    error("");
    try {
      const r = await fetch("/api/gifts/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      if (r.status === 429)
        return error("The vault is busy. Please retry later.");
      if (r.status !== 201 || (await r.json()).id !== p.id) throw Error();
      show("Delivered");
      play();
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
    go(6);
    show("Personalize");
  }
  return (
    <main
      className="gift-world"
      data-still={still}
      aria-label="Gift Room"
      data-room={room ? item.kind : "hall"}
    >
      <Collection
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
                {room === 6 ? "Edit gift" : "Give this gift"} <ArrowRight />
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
                {action}
              </button>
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
          {panel === "Explore" && (
            <>
              {!!room && (
                <button onClick={() => visit.current(0)}>Gift Room</button>
              )}

              {(["Quick quiz", "Support", "Vault"] as const).map((x) => (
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
          {panel === "Quick quiz" && <Quiz />}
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
          {panel === "Personalize" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                show("Review");
              }}
            >
              <h3>{title}</h3>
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
              {["goat", "fireworks", "house", "island"].includes(p.kind) && (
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
          {panel === "Review" && (
            <>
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
