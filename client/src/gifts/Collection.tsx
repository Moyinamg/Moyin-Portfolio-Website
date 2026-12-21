import { countFor, levels } from "@shared/paradise";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { gifts, type Kind } from "@shared/gifts";
import "./collection.css";

export const shelves: { title: string; tone: string; list: Kind[] }[] = [
  {
    title: "Luxury Collection",
    tone: "sage",
    list: ["amg", "crown", "necklace"],
  },
  {
    title: "Something Sweet",
    tone: "linen",
    list: ["bear", "flowers", "butterfly"],
  },
  {
    title: "Dream Big",
    tone: "sky",
    list: ["island", "house", "jet", "earth", "fireworks"],
  },
  {
    title: "Nature Collection",
    tone: "fern",
    list: ["garden", "lion", "peacock", "horse", "fish"],
  },
  {
    title: "Made in Nigeria",
    tone: "clay",
    list: [
      "garri",
      "drum",
      "keke",
      "goat",
      "fan",
      "broom",
      "can",
      "generator",
      "slippers",
    ],
  },
];
const all = shelves.flatMap((c) => c.list);
export const imageOf = (kind: Kind) => "/collection/" + kind + ".webp";
const seen = "moyin:gift-entrance:paradise";
let played = false;
function firstVisit() {
  try {
    return !played && !localStorage.getItem(seen);
  } catch {
    return !played;
  }
}
export function Ribbon() {
  return (
    <svg
      viewBox="0 0 64 50"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.3"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M32 24C12 -10 -5 11 9 21C16 26 26 24 32 24C41 24 52 24 57 18C65 6 46 -6 32 24C29 32 22 40 10 42M32 24C34 30 40 41 53 43" />
    </svg>
  );
}
type Props = {
  sound: boolean;
  onSound?: () => void;
  active: Kind;
  hidden: boolean;
  select: (k: Kind) => void;
  enter: () => void;
  still: boolean;
  chime: (strong?: boolean) => void;
  fallback: boolean;
  arrived: () => void;
  blocked: boolean;
  owned: Partial<Record<Kind, unknown>>;
};
export function Collection({
  sound,
  onSound,
  active,
  hidden,
  select,
  enter,
  still,
  chime,
  fallback,
  blocked,
  owned,
  arrived,
}: Props) {
  const [intro, setIntro] = useState(() => !still && firstVisit());
  const [section, setSection] = useState(-1);
  const tabs = useRef<HTMLDivElement>(null),
    rail = useRef<HTMLDivElement>(null),
    opener = useRef<HTMLButtonElement>(null);
  const [leaving, leave] = useState(false);
  const start = useRef<number>();
  const current = shelves.findIndex((c) => c.list.includes(active));
  const list = section < 0 ? all : shelves[section].list;
  const index = list.indexOf(active);
  const title = gifts[active][0];
  const level = countFor(active);
  const wasAway = useRef(false);
  function move(n: number) {
    if (leaving) return;
    chime();
    select(list[(index + n + list.length) % list.length]);
  }
  function launch() {
    if (leaving || hidden) return;
    chime(true);
    if (still) enter();
    else leave(true);
  }
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => {
      leave(false);
      enter();
    }, 460);
    return () => clearTimeout(timer);
  }, [leaving]);
  useEffect(() => {
    if (!intro) {
      arrived();
      return;
    }
    played = true;
    try {
      localStorage.setItem(seen, "1");
    } catch {}
    const timer = setTimeout(() => setIntro(false), still ? 0 : 2450);
    return () => clearTimeout(timer);
  }, [intro, still, arrived]);
  useEffect(() => {
    if (hidden || blocked) return;
    function key(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        document.querySelector("dialog[open]") ||
        (e.target instanceof HTMLElement &&
          e.target.closest(".dock, input,textarea,select"))
      )
        return;
      if (intro) {
        if (e.target instanceof HTMLButtonElement && e.key !== "Escape") return;
        if (["Escape", "Enter", " "].includes(e.key)) {
          e.preventDefault();
          setIntro(false);
        }
        return;
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        move(e.key === "ArrowRight" ? 1 : -1);
      } else if (e.key === "Enter" && e.target === document.body) launch();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  useLayoutEffect(() => {
    if (hidden) {
      wasAway.current = true;
      return;
    }
    if (!list.includes(active)) setSection(-1);
    for (const strip of [tabs.current, rail.current]) {
      const button = strip?.querySelector<HTMLElement>("[aria-pressed=true]");
      if (!strip || !button) continue;
      const rect = button.getBoundingClientRect(),
        bounds = strip.getBoundingClientRect();
      if (rect.left < bounds.left - 1 || rect.right > bounds.right + 1)
        strip.scrollBy({
          left: rect.left - bounds.left + (rect.width - bounds.width) / 2,
          behavior: still || wasAway.current ? "instant" : "smooth",
        });
    }
    if (wasAway.current) {
      opener.current?.focus({ preventScroll: true });
      wasAway.current = false;
    }
  }, [hidden, active, section, still]);
  return (
    <div
      hidden={hidden}
      className="collection"
      data-tone={shelves[current].tone}
      data-leaving={leaving}
      data-intro={intro}
    >
      {intro && (
        <div className="premiere">
          <div>
            <Ribbon />
            <em>Welcome to</em>
            <span>Paradise</span>
            <em>The Gift Room by Moyin AMG</em>
          </div>
          {onSound && (
            <button
              className="premiere-sound"
              aria-pressed={sound}
              onClick={onSound}
            >
              Sound {sound ? "on" : "off"}
            </button>
          )}
          <button onClick={() => setIntro(false)} autoFocus>
            Skip intro <ArrowRight />
          </button>
        </div>
      )}
      <div
        className="catalogue"
        ref={(el) => {
          if (el) el.inert = intro || leaving;
        }}
      >
        <div
          className="categories"
          ref={tabs}
          role="group"
          aria-label="Collections"
        >
          {["All gifts", ...shelves.map((c) => c.title)].map((name, i) => (
            <button
              key={name}
              aria-pressed={section === i - 1}
              onClick={() => {
                setSection(i - 1);
                select(i ? shelves[i - 1].list[0] : "amg");
                chime();
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div
          className="curation"
          onTouchStart={(e) => {
            start.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (start.current !== undefined) {
              const dx = e.changedTouches[0].clientX - start.current;
              if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
              start.current = undefined;
            }
          }}
        >
          <div className="caption">
            <div key={active} aria-live="polite">
              <small>
                {active === "amg"
                  ? "Moyin’s signature gift"
                  : shelves[current].title}
              </small>
              <h1>
                {active === "amg" ? (
                  <>
                    Mercedes-AMG
                    <br />
                    <em>GT 63 PRO</em>
                  </>
                ) : (
                  title
                )}
              </h1>
              <div className="difficulty">
                {levels[level - 1]}{" "}
                <span aria-hidden="true">{"◆".repeat(level)}</span>{" "}
                {owned[active]
                  ? "Earned"
                  : level === 1
                    ? "1 question"
                    : level + " questions"}
              </div>
            </div>
            <button className="enter" ref={opener} onClick={launch}>
              Explore gift <ArrowRight />
            </button>
          </div>
          <button
            className="display"
            aria-label={"Explore " + title}
            onClick={launch}
          >
            {fallback && <img key={active} src={imageOf(active)} alt="" />}
          </button>
        </div>
        <div className="reel">
          <button aria-label="Previous gift" onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <div
            className="rail"
            role="group"
            aria-label="Choose a gift"
            ref={rail}
          >
            {list.map((k) => (
              <button
                key={k}
                aria-label={"Preview " + gifts[k][0]}
                aria-pressed={active === k}
                onClick={() => {
                  if (k === active) launch();
                  else {
                    chime();
                    select(k);
                  }
                }}
              >
                <img src={imageOf(k)} alt="" draggable={false} />
                <span>
                  {owned[k] ? "✓ " : ""}
                  {k === "amg" ? "AMG GT 63 PRO" : gifts[k][0]}
                </span>
              </button>
            ))}
          </div>
          <button aria-label="Next gift" onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
        <output>
          {String(index + 1).padStart(2, "0")} / {list.length}
        </output>
      </div>
    </div>
  );
}
