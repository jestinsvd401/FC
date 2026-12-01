"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export function NavSubmenu({
  anchor,
  label,
  children,
}: {
  anchor: HTMLElement | null;
  label: string;
  children: ReactNode;
}) {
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

  if (!anchor || typeof document === "undefined") return null;

  return createPortal(
    <ul
      role="menu"
      aria-label={label}
      data-nav-submenu="true"
      style={{ top: pos.top, left: pos.left, width: pos.width }}
      className="fixed z-[300] max-h-[min(70vh,24rem)] overflow-y-auto rounded-xl border-4 border-zinc-950 bg-zinc-950 p-2 shadow-[4px_4px_0_#fbbf24]"
    >
      {children}
    </ul>,
    document.body,
  );
}
