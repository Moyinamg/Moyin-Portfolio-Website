import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

const corners = ["Bottom left", "Bottom right", "Top left", "Top right"];
const key = "moyin.youtube.position";
export function useListening() {
  const [saved] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      if (
        typeof value?.floating === "boolean" &&
        corners.includes(value.corner)
      )
        return {
          floating: value.floating as boolean,
          corner: value.corner as string,
        };
    } catch {
      /* Storage is optional. */
    }
    return null;
  });
  const [remember, setRemember] = useState(!!saved);
  const [floating, setFloating] = useState(saved?.floating ?? false);
  const [corner, setCorner] = useState(saved?.corner ?? corners[0]);
  useEffect(() => {
    try {
      if (remember)
        localStorage.setItem(key, JSON.stringify({ floating, corner }));
      else localStorage.removeItem(key);
    } catch {
      /* Storage is optional. */
    }
  }, [remember, floating, corner]);
  return {
    floating,
    setFloating,
    corner,
    settings: (
      <>
        <label>
          YouTube
          <select
            value={floating ? "float" : "footer"}
            onChange={(e) => setFloating(e.target.value === "float")}
          >
            <option value="footer">Footer mode</option>
            <option value="float">Listen While Browsing</option>
          </select>
        </label>
        <label>
          Floating player position
          <select value={corner} onChange={(e) => setCorner(e.target.value)}>
            {corners.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Remember my preference
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
        </label>
      </>
    ),
  };
}

// Only the caption is portaled. Reparenting the iframe would reload the video.
export function FooterListening({
  title,
  float,
}: {
  title: string;
  float: () => void;
}) {
  const slot = useRef<HTMLDivElement>(null);
  const [footer, setFooter] = useState<HTMLElement | null>(null);
  useLayoutEffect(
    () => setFooter(document.getElementById("youtube-listening")),
    [],
  );
  const [artist, track] = title.split(" · ");
  useLayoutEffect(() => {
    const target = slot.current;
    const video = document.querySelector<HTMLElement>(".youtube-footer");
    if (!target || !video) return;
    function align() {
      const rect = target!.getBoundingClientRect();
      video!.style.top = rect.top + window.scrollY + "px";
      video!.style.left = rect.left + window.scrollX + "px";
    }
    align();
    target.scrollIntoView({ block: "center", behavior: "instant" });
    // Recenter after late image and font layout only until the visitor scrolls.
    let initialScroll = window.scrollY;
    const observer = new ResizeObserver(() => {
      align();
      if (window.scrollY !== initialScroll) {
        initialScroll = NaN;
      } else {
        target.scrollIntoView({ block: "center", behavior: "instant" });
        initialScroll = window.scrollY;
      }
    });
    observer.observe(document.querySelector(".portfolio-shell")!);
    observer.observe(target.parentElement!);
    window.addEventListener("resize", align);
    return () => {
      observer.disconnect();
      video.style.top = "";
      video.style.left = "";
      window.removeEventListener("resize", align);
    };
  }, [footer]);
  return footer
    ? createPortal(
        <div className="footer-listening">
          <div ref={slot} />
          <div>
            <small>YOUTUBE</small>
            <b>{track || title}</b>
            {track && <span>{artist}</span>}
            <button onClick={float}>Listen While Browsing</button>
          </div>
        </div>,
        footer,
      )
    : null;
}
