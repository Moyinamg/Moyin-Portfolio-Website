import { useEffect, useRef, useState } from "react";

const targets = [
  "Abefe",
  "FOLA alone Bhadboi OML",
  "Asake Terminator",
  "Davido FEEL",
  "Wizkid Essence Tems",
  "Burna Boy Last Last",
  "BNXN Pray",
  "Rema Calm Down",
  "Ayra Starr Rush",
  "Fireboy DML Peru",
  "Tems Free Mind",
  "Zlatan Zanku",
  "Mayorkun True Kizz Daniel",
  "Kunmie Arike",
  "Alex Warren Ordinary",
  "Billie Eilish bad guy",
  "The Weeknd Blinding Lights",
  "Karol G Provenza",
  "Tyla Water",
];

// Never inject pasted markup or forward arbitrary attributes to the player.
function songEmbed(code: string) {
  const src = code
    .trim()
    .match(/^<iframe\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/i)?.[1];
  if (
    !src ||
    !/^https:\/\/audiomack\.com\/embed\/(?:song\/[\w-]+|[\w-]+\/song)\/[\w-]+\/?(?:\?[^#]*)?$/.test(
      src,
    )
  )
    return;
  const url = new URL(src.replaceAll("&amp;", "&"));
  if (
    Array.from(url.searchParams.keys()).some((k) =>
      /autoplay|token|secret|private/i.test(k),
    )
  )
    return;
  return url.href;
}

export function AudiomackInput({
  load,
}: {
  load: (title: string, url: string) => void;
}) {
  const [target, select] = useState(targets[0]);
  const [code, paste] = useState("");
  const url = songEmbed(code);
  return (
    <details>
      <summary>Test an Audiomack song · manual check</summary>
      <label>
        Search target (availability unconfirmed)
        <select
          value={target}
          onChange={(e) => {
            select(e.target.value);
            paste("");
          }}
        >
          {targets.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <a
        style={{ color: "#20e6d6" }}
        href={"https://audiomack.com/search?q=" + encodeURIComponent(target)}
        target="_blank"
        rel="noreferrer"
      >
        Check artist and release on Audiomack ↗
      </a>
      <p>
        Use the artist or label’s public upload. Check credits and version. Only
        continue if Share offers Embed for this song. Paste the official iframe
        code below.
      </p>
      <input
        aria-label="Audiomack iframe code"
        value={code}
        onChange={(e) => paste(e.target.value)}
        placeholder="Paste Audiomack song embed code"
      />
      {code && !url && (
        <p>Expected a public audiomack.com song iframe without autoplay.</p>
      )}
      <button disabled={!url} onClick={() => url && load(target, url)}>
        Load Audiomack
      </button>
    </details>
  );
}

export function AudiomackTrial({ title, url }: { title: string; url: string }) {
  const player = useRef<HTMLIFrameElement>(null);
  const bottom = useRef<HTMLElement>(null);
  const [away, setAway] = useState(false);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setAway(!entry.isIntersecting),
    );
    observer.observe(player.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!away) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setSeconds((n) => n + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [away]);
  return (
    <>
      <h2>Audiomack · target {title}</h2>
      <pre>{new URL(url).pathname}</pre>
      <p>
        Check the actual title in the player. Start signed out. Record the
        player clock before scrolling and on return. Listen through the end to
        check for a cutoff.
      </p>
      <iframe ref={player} title="Audiomack song" src={url} height="252" />
      <button onClick={() => bottom.current?.scrollIntoView()}>
        Scroll past player ↓
      </button>
      <aside>
        Manual readings only. This lab cannot read the Audiomack clock or detect
        audible output. Results clear when you stop or switch.
      </aside>
      {[
        "Actual artist and song",
        "Country and sign-in status",
        "Duration shown",
        "Position before scrolling",
        "Position on return",
        "Full song, preview, silence or error details",
      ].map((label) => (
        <label key={label}>
          {label}
          <input />
        </label>
      ))}
      <section ref={bottom}>
        <small>Audiomack · {away ? "Out of view" : "In view"}</small>
        <p>
          {seconds}s total outside the viewport in the active tab. This measures
          scrolling only.
        </p>
        <label>
          <input style={{ width: "auto" }} type="checkbox" /> I heard continuous
          audio out of view
        </label>
        <br />
        <button onClick={() => player.current?.scrollIntoView()}>
          Back to player ↑
        </button>
      </section>
    </>
  );
}
