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
import { AnnouncementMedia } from "@/components/ui/AnnouncementMedia";
import { ScrollExpandMedia } from "@/components/ui/scroll-expansion-hero";
import {
  DEFAULT_HERO_POSTER,
  DEFAULT_HERO_VIDEO,
  HERO_BODY,
  HERO_BRAND,
  HERO_TITLE,
} from "@/lib/hero";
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
  const heroIsImage = hero?.mediaKind === "image" && Boolean(hero.mediaUrl);
  const heroSrc = heroIsImage
    ? hero!.mediaUrl!
    : hero?.mediaKind === "video" && hero.mediaUrl
      ? hero.mediaUrl
      : DEFAULT_HERO_VIDEO;

  return (
    <ScrollExpandMedia
      mediaType={heroIsImage ? "image" : "video"}
      mediaSrc={heroSrc}
      posterSrc={DEFAULT_HERO_POSTER}
      bgImageSrc={DEFAULT_HERO_POSTER}
      title={HERO_BRAND}
      date={HERO_TITLE}
      scrollToExpand="Scroll to expand"
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <p className="text-center text-sm font-black leading-snug text-zinc-950 sm:text-base">
          {HERO_BODY}
        </p>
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
    </ScrollExpandMedia>
  );
}
