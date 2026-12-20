import { lazy, Suspense } from "react";
import { useLocation } from "wouter";
const GiftRoom = lazy(() => import("../gifts/GiftRoom"));
import "./welcome.css";
import { useDeck, preferences } from "./useDeck";
import { parkIntroPlayer } from "./listening";
import { Booth, Counter } from "./Studio";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Home from "@/pages/home";

const memory = "moyin.welcome.completed";
const scenes = ["eclipse", "look", "curiosity", "sound"];
const actions = [
  "Whatever you do, don't click this.",
  "Let's pretend you didn't do that.",
  "Set the mood.",
];
function shouldShow() {
  if (location.hash) return false;
  if (preferences().show) return true;
  if (new URLSearchParams(location.search).get("intro") === "replay")
    return true;
  try {
    return localStorage.getItem(memory) !== "yes";
  } catch {
    return true;
  }
}

function Arrow() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M3 17 17 3M4 3h13v13" />
    </svg>
  );
}
function RecordArt() {
  return (
    <div className="vinyl">
      <div className="label">
        MOYIN
        <br />
        <i />
        AMG
      </div>
    </div>
  );
}

function Frame({ scene }: { scene: string }) {
  switch (scene) {
    case "eclipse":
      return (
        <>
          <p className="question">
            You weren't looking for an ordinary portfolio, were you?
          </p>
          <h1 tabIndex={-1} aria-label="MOYIN AMG">
            {["MOYIN", "AMG"].map((word, i) => (
              <span key={word}>
                {word.split("").map((letter, j) => (
                  <b
                    key={j}
                    style={{ animationDelay: (i * 5 + j) * 55 + "ms" }}
                  >
                    {letter}
                  </b>
                ))}
              </span>
            ))}
          </h1>
          <div className="horizon" aria-hidden>
            <div className="planet" />
            <div className="orbit">
              <i />
            </div>
          </div>
          <div className="hello">
            <em>Welcome to my little corner of the universe.</em>
            <p>
              A collection of things I've created, things I've learned, and
              everything I'm still becoming.
            </p>
          </div>
        </>
      );
    case "look":
      return (
        <>
          <div className="eye" aria-hidden>
            <div />
          </div>
          <h1 tabIndex={-1}>
            Ah. So you're
            <br />
            <em>that kind</em> of person.
          </h1>
          <p>I like you already.</p>
        </>
      );
    case "curiosity":
      return (
        <>
          <div className="press" aria-hidden>
            <RecordArt />
          </div>
          <div className="script">
            <h1 tabIndex={-1}>
              Okay, you're definitely not good at following instructions.
            </h1>
            <p>Which is fine. Neither am I when curiosity gets involved.</p>
            <p>Before I let you in, we need to establish one thing.</p>
            <em>Every good journey deserves a soundtrack.</em>
          </div>
        </>
      );
    default:
      return (
        <>
          <div className="sleeve" aria-hidden>
            <RecordArt />
            <div className="cover">
              MOYIN
              <br />
              AMG
              <div />
            </div>
          </div>
        </>
      );
  }
}

export default function Welcome() {
  const deck = useDeck();
  const [path] = useLocation();
  const gifting = path === "/gift-room";
  const resume = useRef<number>();
  useLayoutEffect(() => {
    if (gifting) {
      resume.current = scrollY;
      document.querySelectorAll("video").forEach(v => v.pause());
      window.scrollTo({top: 0, behavior: "instant"});
    } else if (resume.current !== undefined) {
      window.scrollTo({top: resume.current, behavior: "instant"});
    }
  }, [gifting]);
  const [step, setStep] = useState(() => (!gifting && shouldShow() ? 0 : -1));
  const [leaving, setLeaving] = useState(false);
  const stage = useRef<HTMLElement>(null);
  const entered = useRef(false);
  const scene = scenes[step];
  function finish() {
    try {
      localStorage.setItem(memory, "yes");
    } catch {
      /* Storage may be disabled. */
    }
    parkIntroPlayer();
    entered.current = true;
    setStep(-1);
    setLeaving(false);
  }
  function transition() {
    if (leaving) return;
    if (
      deck.prefs.reduce ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      advance();
    else setLeaving(true);
  }
  function advance() {
    if (step === scenes.length - 1) finish();
    else {
      setStep(step + 1);
      setLeaving(false);
    }
  }
  useLayoutEffect(() => {
    if (step === -1) {
      if (location.hash) {
        const target = document.getElementById(location.hash.slice(1));
        const frame = requestAnimationFrame(() =>
          target?.scrollIntoView({ behavior: "instant" }),
        );
        return () => cancelAnimationFrame(frame);
      }
      if (entered.current)
        document
          .querySelector<HTMLElement>("[data-testid=link-logo]")
          ?.focus({ preventScroll: true });
      return;
    }
    const url = new URL(location.href);
    if (url.searchParams.get("intro") === "replay") {
      url.searchParams.delete("intro");
      history.replaceState(history.state, "", url);
    }
    stage.current?.querySelector("h1")?.focus({ preventScroll: true });
    stage.current?.scrollTo(0, 0);
  }, [step]);
  useEffect(() => {
    if (step === -1) return;
    function hash() {
      if (location.hash) {
        finish();
      }
    }
    window.addEventListener("hashchange", hash);
    return () => window.removeEventListener("hashchange", hash);
  }, [step]);

  return (
    <>
      {gifting && <Suspense fallback={<p>Entering the Gift Room…</p>}>
        <GiftRoom reduced={deck.prefs.reduce} quiet={!!deck.embed || deck.playing} />
      </Suspense>}
      <audio ref={deck.audio} {...deck.events} preload="none" />
      {(step === -1 || (leaving && scene === "sound")) && (
        <div
          className={gifting ? "gifting" : undefined}
          style={{ display: "contents" }}
          ref={(el) => {
            if (el) el.inert = step !== -1;
          }}
        >
          <Home />
        </div>
      )}
      <Booth deck={deck} enter={step === -1 ? undefined : transition} />
      {step !== -1 && (
        <main
          ref={stage}
          tabIndex={-1}
          aria-label="Moyin AMG introduction"
          className={"universe " + scene + (leaving ? " leaving" : "")}
          onPointerMove={(e) => {
            if (
              e.pointerType !== "mouse" ||
              deck.prefs.reduce ||
              matchMedia("(prefers-reduced-motion: reduce)").matches
            )
              return;
            const style = e.currentTarget.style;
            style.setProperty("--x", String(e.clientX / innerWidth - 0.5));
            style.setProperty("--y", String(e.clientY / innerHeight - 0.5));
          }}
          onAnimationEnd={(e) => {
            if (
              leaving &&
              e.target === e.currentTarget &&
              e.animationName.startsWith("exit")
            )
              advance();
          }}
        >
          <div className="canvas" data-playing={deck.playing} key={scene}>
            <header>
              <strong>
                <svg viewBox="0 0 40 40" aria-hidden>
                  <path
                    fill="currentColor"
                    d="M20 0Q22 17 40 20Q22 22 20 40Q18 22 0 20Q18 17 20 0"
                  />
                </svg>{" "}
                MOYIN AMG
              </strong>
              <button onClick={finish}>
                Skip introduction{" "}
                <span aria-hidden>
                  <Arrow />
                </span>
              </button>
            </header>
            <div className="art" aria-live="polite">
              <Frame scene={scene} />
            </div>
            {scene === "sound" ? (
              <Counter deck={deck} enter={transition} />
            ) : (
              <button className="trigger" onClick={transition}>
                <span>{actions[step]}</span>
                <i aria-hidden>
                  <Arrow />
                </i>
                {!step && <small>Seriously. I mean it.</small>}
              </button>
            )}
          </div>
        </main>
      )}
    </>
  );
}
