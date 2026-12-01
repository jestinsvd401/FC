"use client";

import { useEffect, useMemo, useState } from "react";
import { WarpCarousel, type WarpCard } from "@/components/ui/warp-carousel";
import type { AnnouncementRecord } from "@/types/support";

const MESHES: string[][] = [
  ["#3f2a00", "#5c3d00", "#7a4d00", "#a16207", "#ca8a04", "#fbbf24", "#3f2a00", "#09090b", "#18181b", "#27272a", "#3f3f46", "#52525b", "#09090b", "#1c1917", "#292524", "#44403c", "#78716c", "#a8a29e", "#09090b", "#422006", "#78350f", "#9a3412", "#c2410c", "#ea580c", "#09090b", "#1c1917", "#292524", "#44403c", "#fbbf24", "#fde68a", "#09090b", "#18181b", "#27272a", "#3f3f46", "#f59e0b", "#fcd34d"],
  ["#042f2e", "#134e4a", "#0f766e", "#0d9488", "#14b8a6", "#5eead4", "#042f2e", "#09090b", "#18181b", "#14532d", "#166534", "#22c55e", "#09090b", "#052e16", "#14532d", "#166534", "#4ade80", "#bbf7d0", "#09090b", "#0c4a6e", "#075985", "#0369a1", "#0ea5e9", "#7dd3fc", "#09090b", "#18181b", "#27272a", "#3f3f46", "#2dd4bf", "#99f6e4", "#09090b", "#18181b", "#27272a", "#3f3f46", "#14b8a6", "#5eead4"],
  ["#4c0519", "#881337", "#9f1239", "#be123c", "#e11d48", "#fb7185", "#4c0519", "#09090b", "#18181b", "#3f0d12", "#7f1d1d", "#ef4444", "#09090b", "#1c1917", "#44403c", "#78716c", "#fca5a5", "#fecaca", "#09090b", "#1e3a8a", "#1d4ed8", "#2563eb", "#60a5fa", "#93c5fd", "#09090b", "#18181b", "#27272a", "#3f3f46", "#fb7185", "#fecdd3", "#09090b", "#18181b", "#27272a", "#3f3f46", "#f43f5e", "#fda4af"],
  ["#1e1b4b", "#312e81", "#3730a3", "#4338ca", "#6366f1", "#a5b4fc", "#1e1b4b", "#09090b", "#18181b", "#27272a", "#3f3f46", "#818cf8", "#09090b", "#0f172a", "#1e293b", "#334155", "#94a3b8", "#e2e8f0", "#09090b", "#713f12", "#a16207", "#ca8a04", "#facc15", "#fde047", "#09090b", "#18181b", "#27272a", "#3f3f46", "#c4b5fd", "#ddd6fe", "#09090b", "#18181b", "#27272a", "#3f3f46", "#818cf8", "#c7d2fe"],
];

function wrapTitle(title: string) {
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return title;
  const mid = Math.ceil(words.length / 2);
  return `${words.slice(0, mid).join(" ")}\n${words.slice(mid).join(" ")}`;
}

function toCard(item: AnnouncementRecord, index: number): WarpCard {
  const at = new Date(item.createdAt);
  const valid = !Number.isNaN(at.getTime());
  const value = valid ? String(at.getDate()).padStart(2, "0") : "—";
  const unit = valid ? at.toLocaleString("en", { month: "short" }) : "";
  return {
    title: wrapTitle(item.title),
    value,
    unit,
    footer: item.body.replace(/\s+/g, " ").slice(0, 48),
    detail: "none",
    numeral: ["#ffffff", "#fde68a"],
    accent: "#fbbf24",
    glow: "#fbbf24",
    mesh: MESHES[index % MESHES.length],
  };
}

export function HomeNewsWarp({
  items,
  label,
}: {
  items: AnnouncementRecord[];
  label: string;
}) {
  const [warp, setWarp] = useState(0.4);

  useEffect(() => {
    const apply = () => setWarp(window.innerWidth < 768 ? 0.32 : 0.42);
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  const cards = useMemo(() => items.map(toCard), [items]);
  if (!cards.length) return null;

  return (
    <section className="min-h-[28rem] overflow-hidden rounded-2xl border-4 border-zinc-950" aria-label={label}>
      <WarpCarousel
        cards={cards}
        autoplay
        interval={7.5}
        step={1}
        warp={warp}
        background="#09090b"
        ariaLabel={label}
        className="min-h-[28rem] w-full"
      />
    </section>
  );
}
