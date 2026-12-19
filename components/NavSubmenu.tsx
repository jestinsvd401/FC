"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Above sticky chrome (80), org nav (90), notice/yellow bars, LINE (50). */
const MENU_Z = 10000;

export function NavSubmenu({
  anchor,
  label,
  children,
}: {
  anchor: HTMLElement | null;
  label: string;
  children: ReactNode;
}) {
  const menuRef = useRef<HTMLUListElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 240 });

  useLayoutEffect(() => {
    if (!anchor) return;
    function place() {
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const width = Math.min(280, Math.max(220, window.innerWidth - 16));
      let left = rect.left;
      if (left + width > window.innerWidth - 8) left = window.innerWidth - width - 8;
      if (left < 8) left = 8;
      setPos({ top: rect.bottom + 6, left, width });
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor]);

  useLayoutEffect(() => {
    const node = menuRef.current;
    if (!node || typeof node.showPopover !== "function") return;
    try {
      if (!node.matches(":popover-open")) node.showPopover();
    } catch {
      // Already open or not yet connected.
    }
    return () => {
      try {
        if (node.matches(":popover-open")) node.hidePopover();
      } catch {
        // Already closed.
      }
    };
  }, [anchor]);

  if (!anchor || typeof document === "undefined") return null;

  return createPortal(
    <ul
      ref={menuRef}
      role="menu"
      aria-label={label}
      data-nav-submenu="true"
      popover="manual"
      style={{
        position: "fixed",
        top: pos.top,
        left: pos.left,
        width: pos.width,
        inset: "auto",
        margin: 0,
        zIndex: MENU_Z,
      }}
      className="fixed z-[10000] m-0 max-h-[min(70vh,24rem)] overflow-y-auto rounded-xl border-4 border-zinc-950 bg-zinc-950 p-2 shadow-[4px_4px_0_#fbbf24]"
    >
      {children}
    </ul>,
    document.body,
  );
}
