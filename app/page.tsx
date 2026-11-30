"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  Globe,
  HeartPulse,
  Hospital,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";
import { ActionArea } from "@/components/ActionArea";
import { DashboardCard } from "@/components/DashboardCard";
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
  staff: UserCog,
};

function defaultRecords(): HomeIconRecord[] {
  return DEFAULT_HOME_ICONS.map((item) => ({ ...item, id: `icon-${item.iconKey}` }));
}

export default function HomePage() {
  const { dictionary, locale } = useLanguage();
  const [icons, setIcons] = useState<HomeIconRecord[]>(defaultRecords);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);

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
  const staffIcon = visible.find((item) => item.iconKey === "staff");

  return (
    <div className="space-y-6">
      <section className="relative min-h-[11rem] overflow-hidden rounded-2xl border-4 border-zinc-950 shadow-[4px_4px_0_#09090b]">
        <Image
          src="/hero-helpdesk.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 100vw, 768px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-zinc-950/75" />
        <div className="relative p-5">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-white">
            {dictionary.appName}
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-amber-300 drop-shadow-[0_2px_0_#09090b] sm:text-4xl">
            At Your Service 24/7
          </h1>
        </div>
      </section>

      <ActionArea />

      {announcements.length > 0 ? (
        <section className="space-y-2" aria-label={dictionary.super.announcements}>
          {announcements.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border-4 border-zinc-950 bg-amber-300 p-4 text-zinc-950 shadow-[4px_4px_0_#09090b]"
            >
              <h2 className="text-xl font-black">{item.title}</h2>
              <p className="mt-1 text-sm font-semibold leading-snug">{item.body}</p>
            </article>
          ))}
        </section>
      ) : null}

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

      {staffIcon ? (
        <section className="space-y-3" aria-label={dictionary.staff.entryTitle}>
          <p className="text-sm font-black uppercase tracking-wide text-zinc-700">
            {dictionary.staff.officeTitle}
          </p>
          <DashboardCard
            href={staffIcon.href}
            tone={iconTone("staff")}
            icon={ICONS.staff}
            title={staffIcon.labelOverride || labels.staff.title}
            hint={staffIcon.hintOverride || labels.staff.hint}
            external={staffIcon.href.startsWith("http")}
          />
        </section>
      ) : null}
    </div>
  );
}
