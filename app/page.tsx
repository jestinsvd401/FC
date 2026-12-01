"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Globe,
  HeartPulse,
  Hospital,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { DashboardCard } from "@/components/DashboardCard";
import { HeroBackdrop } from "@/components/HeroBackdrop";
import { AnnouncementMedia } from "@/components/ui/AnnouncementMedia";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  DEFAULT_HOME_ICONS,
  HOME_ICON_KEYS,
  iconTone,
  type HomeIconKey,
  type HomeIconRecord,
} from "@/lib/home-icons";
import type { AnnouncementRecord } from "@/types/support";

const ICONS: Record<HomeIconKey, LucideIcon> = {
  emergency: PhoneCall,
  chat: MessageCircle,
  "check-in": HeartPulse,
  health: Hospital,
  safety: ShieldCheck,
  community: Users,
  "home-support": Globe,
  staff: PhoneCall,
};

function defaultRecords(): HomeIconRecord[] {
  return DEFAULT_HOME_ICONS.map((item) => ({ ...item, id: `icon-${item.iconKey}` }));
}

export default function HomePage() {
  const { dictionary, locale } = useLanguage();
  const [icons, setIcons] = useState<HomeIconRecord[]>(defaultRecords);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [hero, setHero] = useState<AnnouncementRecord | null>(null);

  useEffect(() => {
    void fetch("/api/home-icons")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: { items?: HomeIconRecord[] }) => {
        if (data.items?.length) setIcons(data.items);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    void fetch(`/api/announcements?language=${locale}`)
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: { items?: AnnouncementRecord[] }) => setAnnouncements(data.items ?? []))
      .catch(() => undefined);
  }, [locale]);

  useEffect(() => {
    void fetch("/api/hero")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: { item?: AnnouncementRecord | null }) => setHero(data.item ?? null))
      .catch(() => setHero(null));
  }, []);

  const labels = useMemo(
    () =>
      ({
        emergency: {
          title: dictionary.home.emergencyHotlines,
          hint: dictionary.home.emergencyHotlinesHint,
        },
        chat: {
          title: dictionary.home.anonymousChat,
          hint: dictionary.home.anonymousChatHint,
        },
        "check-in": {
          title: dictionary.home.selfCheck,
          hint: dictionary.home.selfCheckHint,
        },
        health: {
          title: dictionary.home.healthNavigation,
          hint: dictionary.home.healthNavigationHint,
        },
        safety: {
          title: dictionary.home.workplaceSafety,
          hint: dictionary.home.workplaceSafetyHint,
        },
        community: {
          title: dictionary.extra.community,
          hint: dictionary.extra.communityHint,
        },
        "home-support": {
          title: dictionary.extra.homeCountry,
          hint: dictionary.extra.homeCountryHint,
        },
        staff: {
          title: dictionary.staff.entryTitle,
          hint: dictionary.staff.entryHint,
        },
      }) satisfies Record<HomeIconKey, { title: string; hint: string }>,
    [dictionary],
  );

  const visible = icons
    .filter((item) => item.enabled && HOME_ICON_KEYS.includes(item.iconKey))
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const visitorIcons = visible.filter((item) => item.iconKey !== "staff");
  const cards = announcements.filter((item) => item.published);

  return (
    <div className="space-y-6">
      <section className="relative min-h-[22rem] overflow-hidden rounded-2xl border-4 border-zinc-950 shadow-[4px_4px_0_#09090b] sm:min-h-[28rem]">
        <HeroBackdrop src={hero?.mediaUrl ?? null} kind={hero?.mediaKind ?? "video"} />
        <div className="absolute inset-0 bg-zinc-950/20" />
        <div className="relative flex min-h-[22rem] items-center justify-center p-4 sm:min-h-[28rem] sm:p-8">
          <div className="w-full max-w-3xl rounded-2xl border-4 border-zinc-950 bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500 px-4 py-6 text-center shadow-[6px_6px_0_#09090b] sm:px-8 sm:py-10">
            <h1 className="text-4xl font-black leading-[1.05] tracking-tight text-zinc-950 sm:text-6xl">
              At Your Service 24/7
            </h1>
            <p className="mt-4 text-xl font-black leading-snug text-white [text-shadow:0_2px_0_#09090b,2px_2px_0_#09090b] sm:text-3xl">
              Serving the migrants in Taiwan- Especially for their physical and mental health
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4" aria-label="Quick access">
        {visitorIcons.map((item) => (
          <DashboardCard
            key={item.id}
            href={item.href}
            tone={iconTone(item.iconKey)}
            icon={ICONS[item.iconKey]}
            title={item.labelOverride || labels[item.iconKey].title}
            hint={item.hintOverride || labels[item.iconKey].hint}
            external={item.href.startsWith("http")}
          />
        ))}
      </section>

      {cards.length > 0 ? (
        <section className="space-y-1.5" aria-label={dictionary.super.announcements}>
          {cards.map((item) => (
            <article
              key={item.id}
              className="rounded-lg border-2 border-zinc-950 bg-amber-300 px-3 py-1.5 text-zinc-950"
            >
              <h2 className="text-sm font-black leading-tight">{item.title}</h2>
              <p className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug">{item.body}</p>
              <AnnouncementMedia
                item={item}
                className="mt-1 max-h-20 w-full rounded-md border-2 border-zinc-950"
              />
            </article>
          ))}
        </section>
      ) : null}
    </div>
  );
}
