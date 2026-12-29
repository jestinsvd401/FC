"use client";

import { Globe, HeartPulse, History, Home, IdCard, LogOut, MessageCircle, Scale } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DashboardCard } from "@/components/DashboardCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { DESK_KINDS, mapDeskKind, type DeskKindName } from "@/lib/desk";
import { isLocale } from "@/lib/staff-roles";
import type { Dictionary } from "@/types/i18n";
import type { ChatHistoryItem, CheckInRecord } from "@/types/support";
import { AdmissionStatus } from "@/components/staff/AdmissionStatus";
import { UserActivityHistory } from "@/components/account/UserActivityHistory";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { iconHoverClass } from "@/lib/icon-hover";

type DeskOption = {
  kind: DeskKindName;
  staffCount: number;
  available: boolean;
  waitingCount: number;
};

const DESK_CARDS: {
  kind: DeskKindName;
  tone: "health" | "safety" | "chat";
  icon: typeof HeartPulse;
  label: (dictionary: Dictionary) => string;
}[] = [
  { kind: "MEDICAL", tone: "health", icon: HeartPulse, label: (d) => d.visit.medical },
  { kind: "LEGAL", tone: "safety", icon: Scale, label: (d) => d.visit.legal },
  { kind: "COUNSELOR", tone: "chat", icon: MessageCircle, label: (d) => d.visit.counselor },
];

export default function UserAccountPage() {
  const { dictionary, locale } = useLanguage();
  const router = useRouter();
  const [name, setName] = useState("");
  const [staffStatus, setStaffStatus] = useState<string | null>(null);
  const [language, setLanguage] = useState(locale);
  const [items, setItems] = useState<ChatHistoryItem[] | null>(null);
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>([]);
  const [options, setOptions] = useState<DeskOption[] | null>(null);

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { item?: { displayName: string; languagePref?: string; staffStatus?: string } } | null) => {
        setName(data?.item?.displayName ?? "");
        setStaffStatus(data?.item?.staffStatus ?? null);
        if (isLocale(data?.item?.languagePref)) setLanguage(data.item.languagePref);
      })
      .catch(() => undefined);
    void fetch("/api/account/chats")
      .then((response) => (response.ok ? response.json() : { items: [], checkIns: [] }))
      .then((data: { items?: ChatHistoryItem[]; checkIns?: CheckInRecord[] }) => {
        setItems(data.items ?? []);
        setCheckIns(data.checkIns ?? []);
      })
      .catch(() => {
        setItems([]);
        setCheckIns([]);
      });
  }, []);

  useEffect(() => {
    const lang = isLocale(language) ? language : locale;
    void fetch(`/api/visit/options?language=${encodeURIComponent(lang)}`)
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: { options?: DeskOption[] }) => setOptions(data.options ?? []))
      .catch(() =>
        setOptions(
          DESK_KINDS.map((kind) => ({ kind, staffCount: 0, available: false, waitingCount: 0 })),
        ),
      );
  }, [language, locale]);

  const chatsByKind = useMemo(() => {
    const map = new Map<DeskKindName, ChatHistoryItem>();
    for (const item of items ?? []) {
      const kind = mapDeskKind(item.serviceKind);
      if (!map.has(kind)) map.set(kind, item);
    }
    return map;
  }, [items]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include", cache: "no-store" });
    router.push("/");
    router.refresh();
  }

  const lang = isLocale(language) ? language : locale;

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.staff.userAccount}</h1>
      <p className="font-semibold">
        {name ? `${name} · ${dictionary.staff.userAccountHint}` : dictionary.staff.userAccountHint}
      </p>
      <AdmissionStatus status={staffStatus} />
      <h2 className="text-2xl font-black">{dictionary.staff.servicesTitle}</h2>
      {options === null ? <CardSkeleton /> : null}
      <section className="grid gap-3 sm:grid-cols-2">
        {DESK_CARDS.map((card) => {
          const staff = options?.find((item) => item.kind === card.kind);
          const chat = chatsByKind.get(card.kind);
          const available = Boolean(staff?.available);
          const waiting = staff?.waitingCount ?? 0;
          const href = chat
            ? `/chat?lang=${encodeURIComponent(lang)}&kind=${card.kind}&session=${encodeURIComponent(chat.id)}`
            : `/chat?lang=${encodeURIComponent(lang)}&kind=${card.kind}`;
          const hint = [
            available
              ? `${dictionary.visit.available} · ${staff?.staffCount ?? 0}`
              : dictionary.visit.unavailable,
            `${dictionary.staff.queueStatus}: ${waiting} ${dictionary.staff.waiting}`,
            chat ? `${dictionary.staff.yourChat}: ${chat.status}` : null,
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            <DashboardCard
              key={card.kind}
              href={href}
              title={card.label(dictionary)}
              hint={hint}
              icon={card.icon}
              tone={card.tone}
            />
          );
        })}
        <DashboardCard
          href="/check-in"
          title={dictionary.checkIn.title}
          hint={dictionary.visit.checkMood}
          icon={HeartPulse}
          tone="chat"
        />
        <DashboardCard
          href={`/visit?intent=home-support&lang=${encodeURIComponent(lang)}`}
          title={dictionary.extra.homeCountry}
          hint={dictionary.extra.homeCountryHint}
          icon={Globe}
          tone="home"
        />
      </section>
      <div className="grid gap-2 sm:grid-cols-2">
        <Link
          href="/account/history"
          className={`group inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border-4 bg-zinc-950 px-4 text-lg font-black text-amber-300 ${iconHoverClass}`}
        >
          <History className="size-5" strokeWidth={2.5} aria-hidden />
          {dictionary.staff.activityHistory}
        </Link>
        <Link
          href="/"
          className={`group inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border-4 bg-amber-300 text-lg font-black ${iconHoverClass}`}
        >
          <Home className="size-5" strokeWidth={2.5} aria-hidden />
          {dictionary.nav.home}
        </Link>
        <Link
          href="/staff/profile"
          className={`group inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border-4 bg-white text-lg font-black ${iconHoverClass}`}
        >
          <IdCard className="size-5" strokeWidth={2.5} aria-hidden />
          {dictionary.staff.updateProfile}
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          className={`group inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border-4 bg-red-600 text-lg font-black text-white sm:col-span-2 ${iconHoverClass}`}
        >
          <LogOut className="size-5" strokeWidth={2.5} aria-hidden />
          {dictionary.admin.logout}
        </button>
      </div>
      <section id="history" className="space-y-3 scroll-mt-28">
        <h2 className="text-2xl font-black">{dictionary.staff.activityHistory}</h2>
        <p className="text-base font-semibold leading-snug">{dictionary.staff.activityHistoryHint}</p>
        {items === null ? <CardSkeleton /> : null}
        <UserActivityHistory items={items} checkIns={checkIns} />
      </section>
    </div>
  );
}
