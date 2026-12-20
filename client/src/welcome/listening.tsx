import { useLayoutEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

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
  recovering = false,
  children,
}: {
  recovering?: boolean;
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
      place === "footer" ? "music-listening" : place + "-listening",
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
        recovering
          ? "studio booth"
          : place === "footer"
            ? "studio footer-listening audiomack-footer"
            : "studio am-selection"
      }
    >
      {children}
    </div>,
    mount,
  );
}
