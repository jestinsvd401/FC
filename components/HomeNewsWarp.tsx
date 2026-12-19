"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnnouncementMedia } from "@/components/ui/AnnouncementMedia";
import { WarpCarousel, type WarpCard } from "@/components/ui/warp-carousel";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { sortNewsChronological } from "@/lib/news-order";
import type { WarpFeedItem } from "@/types/support";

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

function toCard(item: WarpFeedItem, index: number): WarpCard {
  const at = new Date(item.createdAt);
  const valid = !Number.isNaN(at.getTime());
  const value = valid ? String(at.getDate()).padStart(2, "0") : "—";
  const unit = valid ? at.toLocaleString("en", { month: "short" }) : "";
  const footer =
    item.kind === "event"
      ? [item.when, item.city].filter(Boolean).join(" · ").slice(0, 48)
      : item.body.replace(/\s+/g, " ").slice(0, 48);
  const eventLook = item.kind === "event";
  const hasMedia = Boolean(item.mediaUrl) && (item.mediaKind === "image" || item.mediaKind === "video");
  return {
    title: wrapTitle(item.title),
    value,
    unit,
    footer,
    detail: "none",
    numeral: eventLook ? ["#ffffff", "#99f6e4"] : ["#ffffff", "#fde68a"],
    accent: eventLook ? "#14b8a6" : "#fbbf24",
    glow: eventLook ? "#2dd4bf" : "#fbbf24",
    mesh: MESHES[eventLook ? 1 + (index % 2) * 2 : (index % 2) * 2],
    imageUrl: hasMedia ? item.mediaUrl : null,
    mediaKind: hasMedia ? item.mediaKind : null,
  };
}

export function HomeNewsWarp({
  items,
  label,
}: {
  items: WarpFeedItem[];
  label: string;
}) {
  const { dictionary } = useLanguage();
  const [warp, setWarp] = useState(0.4);
  const [front, setFront] = useState(0);
  const [open, setOpen] = useState<WarpFeedItem | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const apply = () => setWarp(window.innerWidth < 768 ? 0.32 : 0.42);
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const feed = useMemo(() => sortNewsChronological(items), [items]);
  const cards = useMemo(() => feed.map(toCard), [feed]);
  if (!cards.length) return null;

  function select(index: number) {
    const n = feed.length;
    const item = feed[((index % n) + n) % n];
    setFront(((index % n) + n) % n);
    setOpen(item);
  }

  const posted = open
    ? new Date(open.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
    : "";
  const eventCount = feed.filter((item) => item.kind === "event").length;

  return (
    <section
      className="space-y-2"
      aria-label={label}
      data-news-count={feed.length}
      data-event-count={eventCount}
    >
      <div className="min-h-[28rem] overflow-hidden rounded-2xl border-4 border-zinc-950">
        <WarpCarousel
          cards={cards}
          index={front}
          onIndexChange={(index) => setFront(((index % feed.length) + feed.length) % feed.length)}
          onSelect={select}
          autoplay={!open}
          interval={7.5}
          step={1}
          warp={warp}
          background="#09090b"
          ariaLabel={label}
          className="min-h-[28rem] w-full"
        />
      </div>
      <p className="text-center text-xs font-black text-zinc-950">
        {dictionary.admin.news} · {feed.length} · Enter / tap
      </p>
      {open ? (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-zinc-950/75 p-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-center"
          role="presentation"
          onClick={() => setOpen(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="news-overlay-title"
            className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl border-4 border-zinc-950 bg-amber-300 p-4 text-zinc-950 shadow-[6px_6px_0_#09090b]"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="news-overlay-title" className="text-2xl font-black leading-tight">
              {open.title}
            </h2>
            {open.kind === "event" ? (
              <div className="mt-1 space-y-1 text-sm font-bold">
                <p>{dictionary.org.events}</p>
                {open.when ? (
                  <p>
                    {dictionary.super.when}: {open.when}
                  </p>
                ) : null}
                {open.city ? (
                  <p>
                    {dictionary.super.city}: {open.city}
                  </p>
                ) : null}
                {open.host ? (
                  <p>
                    {dictionary.super.host}: {open.host}
                  </p>
                ) : null}
                {typeof open.spots === "number" ? (
                  <p>
                    {dictionary.super.spots}: {open.spots}
                  </p>
                ) : null}
              </div>
            ) : posted ? (
              <p className="mt-1 text-sm font-bold">{posted}</p>
            ) : null}
            {open.kind === "news" ? (
              <p className="mt-3 text-base font-semibold leading-snug whitespace-pre-wrap">{open.body}</p>
            ) : null}
            <AnnouncementMedia item={open} />
            <button
              ref={closeRef}
              type="button"
              className="mt-4 min-h-12 w-full rounded-xl border-4 border-zinc-950 bg-zinc-950 text-sm font-black text-amber-300"
              onClick={() => setOpen(null)}
            >
              {dictionary.nav.close}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
