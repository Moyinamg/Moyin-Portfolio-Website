import { useState, useEffect, useRef, type ReactNode } from "react";
import { Link } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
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
  rooms,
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
    name: "",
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
  const [p, set] = useState(() => draft("butterfly")),
    [room, go] = useState(0),
    [panel, show] = useState<Panel>(),
    [doors, open] = useState(false);
  const [reading, read] = useState<Received>(),
    [sfx, enable] = useState(false),
    [ready, loaded] = useState("loading"),
    [busy, wait] = useState(false),
    [err, error] = useState("");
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
    if (kind !== p.kind)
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
          world.current = gallery(el, (r) => visit.current(r));
          loaded("ready");
        }
      })
      .catch(() => {
        if (active) fail();
      });
    return () => {
      active = false;
      m.removeEventListener("change", sync);
      el.removeEventListener("webglcontextlost", fail);
      world.current?.dispose();
      void sound.current?.close();
    };
  }, []);
  useEffect(() => {
    world.current?.update(room, item, still, doors);
  }, [room, item, ready, still, doors]);
  useEffect(() => {
    if (quiet || !sfx) {
      void sound.current?.close();
      sound.current = undefined;
    }
  }, [quiet, sfx]);
  function play() {
    world.current?.reveal();
    if (!sfx || quiet || !window.AudioContext) return;
    if (sound.current) void sound.current.close();
    const ctx = (sound.current = new AudioContext());
    void ctx.resume();
    const drum = item.kind === "drum",
      horn = item.kind === "keke",
      goat = item.kind === "goat";
    const notes = drum
      ? [162, 111, 0, 184, 108, 0, 171, 193, 109]
      : horn
        ? [390, 0, 460]
        : goat
          ? [448, 420, 466, 392]
          : [523, 659, 784, 1046];
    notes.forEach((hz, i) => {
      if (!hz) return;
      const osc = ctx.createOscillator(),
        gain = ctx.createGain(),
        at = ctx.currentTime + i * 0.164;
      osc.type = horn || goat ? "triangle" : "sine";
      osc.frequency.setValueAtTime(hz, at);
      osc.frequency.exponentialRampToValueAtTime(
        drum ? hz * 0.42 : goat ? hz * 0.74 : hz,
        at + 0.13,
      );
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(0.065, at + 0.009);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        at + (drum || horn ? 0.16 : 0.57),
      );
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.6);
    });
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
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
    <main className="gift-world" data-still={still} aria-label="Gift Room">
      <canvas
        ref={canvas}
        aria-label="3D gallery. Drag to rotate, use WASD to move or choose Camera."
      />
      <header>
        <Link href="/">
          <ArrowLeft /> Portfolio
        </Link>
        <nav>
          <button
            onClick={() => enable(!sfx)}
            aria-label="Gift sounds"
            aria-pressed={sfx}
            title={quiet ? "Quiet during music" : "Gift sounds"}
          >
            {sfx && !quiet ? <Volume2 /> : <VolumeX />}
          </button>
          <button onClick={() => show("Explore")}>
            <Compass />
            Explore
          </button>
        </nav>
      </header>
      <article aria-live="polite">
        <small>
          MOYIN AMG <i /> {rooms[room]}
        </small>
        <h1>
          {room === 0 ? (
            <>
              The Gift <br />
              Room<span>.</span>
            </>
          ) : (
            title
          )}
        </h1>
        {!room && (
          <p>
            Pick a little something for me. Even a private island is free here.
          </p>
        )}
        {ready === "fallback" && (
          <p>3D unavailable. Explore all 26 gifts in text.</p>
        )}
        {ready === "loading" && <p>Lighting the gallery…</p>}
        <div className="actions">
          {!room ? (
            <button className="send" onClick={() => visit.current(1)}>
              Enter gallery <ArrowRight />
            </button>
          ) : reading ? (
            <>
              <button onClick={() => show("View gift")}>Read message</button>
              <button onClick={() => visit.current(0)}>Lock & exit</button>
            </>
          ) : (
            <button className="send" onClick={personalize}>
              {room === 6 ? "Edit gift" : "Make it yours"} <ArrowRight />
            </button>
          )}
          {room === 6 && !reading && (
            <button onClick={() => show("Review")}>Review</button>
          )}
          {ready === "ready" && <button onClick={play}>{action}</button>}
          {item.kind === "amg" && (
            <button onClick={() => open(!doors)}>
              {doors ? "Close" : "Open"} doors
            </button>
          )}
        </div>
      </article>
      <aside>
        {!!room && !reading && (
          <>
            <button aria-label="Previous gift" onClick={() => step(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label="Next gift" onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </>
        )}
        {ready === "ready" && (
          <button onClick={() => show("Camera")}>Camera</button>
        )}
      </aside>
      <nav className="bays" aria-label="Rooms">
        {rooms.slice(0, 6).map((x, i) => (
          <button
            key={x}
            aria-current={room === i ? "location" : undefined}
            onClick={() => visit.current(i)}
          >
            {x}
          </button>
        ))}
      </nav>
      {panel && (
        <Dialog key={panel} title={panel} close={close}>
          {panel === "Explore" && (
            <>
              <button onClick={() => visit.current(0)}>Central hall</button>
              <button onClick={() => visit.current(6)}>Delivery studio</button>
              {(["Quick quiz", "Support", "Vault"] as const).map((x) => (
                <button key={x} onClick={() => show(x)}>
                  {x}
                </button>
              ))}
              {rooms.slice(1, 6).map((name, i) => (
                <section key={name}>
                  <h3>{name}</h3>
                  {kinds
                    .filter((k) => gifts[k][1] === i + 1)
                    .map((k) => (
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
                    <input
                      value={p.plate}
                      maxLength={12}
                      required
                      pattern=".*[A-Z0-9].*"
                      onChange={(e) =>
                        change({
                          plate: e.target.value
                            .toUpperCase()
                            .replace(/[^A-Z0-9 -]/g, ""),
                        })
                      }
                    />
                  </label>
                </>
              )}
              {["goat", "fireworks"].includes(p.kind) && (
                <label>
                  {p.kind === "goat" ? "Name your goat" : "Celebration name"}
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
                From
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
