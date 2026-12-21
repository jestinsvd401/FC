"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardCheck, HeartPulse, Hospital, Images, MessageCircle, Newspaper, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { iconHoverClass } from "@/lib/icon-hover";

type Stats = { activeChats: number; checkIns: number; clinics: number };

export default function AdminDashboardPage() {
  const { dictionary } = useLanguage();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    void fetch("/api/admin/stats")
      .then((response) => {
        if (!response.ok) throw new Error("stats");
        return response.json() as Promise<Stats>;
      })
      .then(setStats)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <CardSkeleton />;
  if (error || !stats) {
    return <ErrorState message={dictionary.common.error} onRetry={load} />;
  }

  const cards: { label: string; value: number; icon: LucideIcon }[] = [
    { label: dictionary.admin.activeChats, value: stats.activeChats, icon: MessageCircle },
    { label: dictionary.admin.checkIns, value: stats.checkIns, icon: HeartPulse },
    { label: dictionary.admin.clinicCount, value: stats.clinics, icon: Hospital },
  ];

  const shortcuts: { href: string; title: string; hint: string; icon: LucideIcon; tone: string; iconWrap: string }[] = [
    {
      href: "/staff/desk",
      title: dictionary.staff.deskTitle,
      hint: dictionary.staff.assignedChatsHint,
      icon: ClipboardCheck,
      tone: "bg-emerald-800 text-white",
      iconWrap: "bg-white text-emerald-800",
    },
    {
      href: "/admin/news",
      title: dictionary.admin.news,
      hint: dictionary.super.announcementsHint,
      icon: Newspaper,
      tone: "bg-white text-zinc-950",
      iconWrap: "bg-zinc-950 text-amber-300",
    },
    {
      href: "/admin/media",
      title: dictionary.admin.media,
      hint: dictionary.admin.mediaHint,
      icon: Images,
      tone: "bg-amber-300 text-zinc-950",
      iconWrap: "bg-white text-zinc-950",
    },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.admin.dashboard}</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.label}
              className={`group rounded-2xl border-4 bg-zinc-950 p-4 text-amber-300 ${iconHoverClass}`}
            >
              <p className="flex items-center gap-2 text-sm font-bold">
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl border-2 bg-white text-zinc-950 ${iconHoverClass}`}>
                  <Icon className="size-5" strokeWidth={2.5} aria-hidden />
                </span>
                {card.label}
              </p>
              <p className="mt-1 text-4xl font-black">{card.value}</p>
            </article>
          );
        })}
      </div>
      {shortcuts.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group flex min-h-[5.5rem] items-center gap-3 rounded-2xl border-4 px-4 py-3 shadow-[4px_4px_0_#09090b] ${iconHoverClass} ${item.tone}`}
          >
            <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl border-2 ${iconHoverClass} ${item.iconWrap}`}>
              <Icon className="size-7" strokeWidth={2.5} aria-hidden />
            </span>
            <span>
              <span className="block text-xl font-black">{item.title}</span>
              <span className="mt-1 block text-sm font-semibold">{item.hint}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
