"use client";

import Link from "next/link";
import { Bell, Images, Inbox, LayoutGrid, Menu, MessageSquareText, PanelsTopLeft, Users } from "lucide-react";
import { SuperHubNav } from "@/components/staff/SuperHubNav";
import { SuperKpiDashboard } from "@/components/staff/SuperKpiDashboard";
import { SuperPasswordResetRequests } from "@/components/staff/SuperPasswordResetRequests";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";

export default function SuperAdminHubPage() {
  const { dictionary } = useLanguage();
  const cards = [
    {
      href: "/staff/super/announcements",
      title: dictionary.super.announcements,
      hint: dictionary.super.announcementsHint,
      icon: Bell,
      tone: "bg-amber-300 text-zinc-950",
    },
    {
      href: "/admin/media",
      title: dictionary.admin.media,
      hint: dictionary.admin.mediaHint,
      icon: Images,
      tone: "bg-white text-zinc-950",
    },
    {
      href: "/staff/super/content",
      title: dictionary.super.content,
      hint: dictionary.super.contentHint,
      icon: LayoutGrid,
      tone: "bg-sky-800 text-white",
    },
    {
      href: "/staff/super/home-icons",
      title: dictionary.super.homeIcons,
      hint: dictionary.super.homeIconsHint,
      icon: PanelsTopLeft,
      tone: "bg-zinc-950 text-amber-300",
    },
    {
      href: "/staff/super/nav",
      title: dictionary.super.navMenu,
      hint: dictionary.super.navMenuHint,
      icon: Menu,
      tone: "bg-rose-700 text-white",
    },
    {
      href: "/staff/super/people",
      title: dictionary.super.people,
      hint: dictionary.super.peopleHint,
      icon: Users,
      tone: "bg-emerald-800 text-white",
    },
    {
      href: "/staff/super/mail",
      title: dictionary.super.mail,
      hint: dictionary.super.mailHint,
      icon: Inbox,
      tone: "bg-orange-700 text-white",
    },
    {
      href: "/staff/super/chats",
      title: dictionary.staff.traces,
      hint: dictionary.staff.tracesHint,
      icon: MessageSquareText,
      tone: "bg-violet-800 text-white",
    },
  ];

  return (
    <div className="space-y-4">
      <SuperHubNav />
      <h1 className="text-3xl font-black">{dictionary.super.hubTitle}</h1>
      <p className="text-base font-semibold leading-snug">{dictionary.super.hubIntro}</p>
      <SuperPasswordResetRequests />
      <SuperKpiDashboard />
      <section className="grid gap-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className={`group flex min-h-[5.5rem] items-center gap-3 rounded-2xl border-4 px-4 py-3 shadow-[4px_4px_0_#09090b] ${iconHoverClass} ${card.tone}`}
            >
              <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl border-2 bg-white text-zinc-950 ${iconHoverClass}`}>
                <Icon className="size-7" strokeWidth={2.5} aria-hidden />
              </span>
              <span>
                <span className="block text-xl font-black">{card.title}</span>
                <span className="mt-1 block text-sm font-semibold leading-snug">{card.hint}</span>
              </span>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
