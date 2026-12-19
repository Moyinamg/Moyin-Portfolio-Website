import { useLayoutEffect, useState, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

export function FooterListening({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  const [footer, setFooter] = useState<HTMLElement | null>(null);
  const row = useRef<HTMLDivElement>(null);
  useLayoutEffect(
    () => setFooter(document.getElementById("youtube-listening")),
    [],
  );
  useLayoutEffect(() => {
    const frame = row.current?.querySelector("iframe");
    if (!footer || !frame) return;
    const center = () =>
      frame.scrollIntoView({ block: "center", behavior: "instant" });
    center();
    // The intro can finish before images above the footer settle.
    // Stop following layout changes as soon as the visitor scrolls.
    let initialY = window.scrollY;
    const layout = new ResizeObserver(() => {
      if (window.scrollY !== initialY) return layout.disconnect();
      center();
      initialY = window.scrollY;
    });
    layout.observe(footer.closest(".portfolio-shell")!);
    return () => layout.disconnect();
  }, [footer, title]);
  const [artist, track] = title.split(" · ");
  return (
    footer &&
    createPortal(
      <div ref={row} className="studio youtube-footer footer-listening">
        <div className="video-info">
          <small>YOUTUBE</small>
          <b>{track || title}</b>
          {track && <span>{artist}</span>}
          <p>Pauses when the video leaves view.</p>
        </div>
        {children}
      </div>,
      footer,
    )
  );
}

// Moving an iframe with appendChild or changing a portal's target reloads it.
// Only offer in-selection playback when the browser can preserve the document.
type AtomicParent = HTMLElement & {
  moveBefore(node: Node, child: Node | null): void;
};
export const canTransfer =
  typeof HTMLElement !== "undefined" &&
  typeof (HTMLElement.prototype as AtomicParent).moveBefore === "function";

export function parkIntroPlayer() {
  const node = document.querySelector("#intro-listening > .am-mount");
  const dock = document.getElementById("am-handoff");
  if (node && dock && canTransfer)
    (dock as AtomicParent).moveBefore(node, null);
}

export function AudiomackListening({
  place,
  children,
}: {
  place: "intro" | "dialog" | "footer";
  children: ReactNode;
}) {
  const [mount] = useState(() => {
    const el = document.createElement("div");
    el.className = "am-mount";
    return el;
  });
  useLayoutEffect(() => () => mount.remove(), [mount]);
  useLayoutEffect(() => {
    const target = document.getElementById(
      place === "footer" ? "youtube-listening" : place + "-listening",
    );
    if (!target || mount.parentElement === target) return;
    if (mount.isConnected) (target as AtomicParent).moveBefore(mount, null);
    else target.appendChild(mount);
    // A manual handoff should leave the visitor's scroll position alone.
    if (place === "footer" && !canTransfer) {
      mount.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }, [place, mount]);
  return createPortal(
    <div
      className={
        place === "footer"
          ? "studio footer-listening audiomack-footer"
          : "studio am-selection"
      }
    >
      {children}
    </div>,
    mount,
  );
}
