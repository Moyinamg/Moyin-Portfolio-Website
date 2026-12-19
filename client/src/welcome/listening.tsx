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
