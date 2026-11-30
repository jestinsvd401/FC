"use client";

import { Globe, HeartPulse, MessageCircle, Scale } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DashboardCard } from "@/components/DashboardCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { DESK_KINDS, mapDeskKind, type DeskKindName } from "@/lib/desk";
import { isLocale } from "@/lib/staff-roles";
import type { Dictionary } from "@/types/i18n";
import type { ChatSessionRecord } from "@/types/support";
import { CardSkeleton } from "@/components/ui/Skeleton";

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
  const [language, setLanguage] = useState(locale);
  const [items, setItems] = useState<ChatSessionRecord[] | null>(null);
  const [options, setOptions] = useState<DeskOption[] | null>(null);

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { item?: { displayName: string; languagePref?: string } } | null) => {
        setName(data?.item?.displayName ?? "");
        if (isLocale(data?.item?.languagePref)) setLanguage(data.item.languagePref);
      })
      .catch(() => undefined);
    void fetch("/api/account/chats")
      .then((response) => (response.ok ? response.json() : { items: [] }))
      .then((data: { items?: ChatSessionRecord[] }) => setItems(data.items ?? []))
      .catch(() => setItems([]));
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
    const map = new Map<DeskKindName, ChatSessionRecord>();
    for (const item of items ?? []) {
      const kind = mapDeskKind(item.serviceKind);
      if (!map.has(kind)) map.set(kind, item);
    }
    return map;
  }, [items]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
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
      <h2 className="text-2xl font-black">{dictionary.staff.servicesTitle}</h2>
      {options === null ? <CardSkeleton /> : null}
      <section className="grid gap-3 sm:grid-cols-2">
        {DESK_CARDS.map((card) => {
          const staff = options?.find((item) => item.kind === card.kind);
          const chat = chatsByKind.get(card.kind);
          const available = Boolean(staff?.available);
          const waiting = staff?.waitingCount ?? 0;
          const href = `/chat?lang=${encodeURIComponent(lang)}&kind=${card.kind}`;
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
          href={`/visit?intent=home-support&lang=${encodeURIComponent(lang)}`}
          title={dictionary.extra.homeCountry}
          hint={dictionary.extra.homeCountryHint}
          icon={Globe}
          tone="home"
        />
      </section>
      <div className="grid gap-2 sm:grid-cols-2">
        <Link
          href="/"
          className="inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-amber-300 text-lg font-black"
        >
          {dictionary.nav.home}
        </Link>
        <Link
          href="/staff/profile"
          className="inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-white text-lg font-black"
        >
          {dictionary.staff.updateProfile}
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-red-600 text-lg font-black text-white sm:col-span-2"
        >
          {dictionary.admin.logout}
        </button>
      </div>
      <h2 className="text-2xl font-black">{dictionary.staff.myChats}</h2>
      {items === null ? <CardSkeleton /> : null}
      {items && items.length === 0 ? (
        <p className="rounded-xl border-4 border-zinc-950 bg-white px-4 py-3 font-black">{dictionary.staff.inboxEmpty}</p>
      ) : null}
      <ul className="space-y-2">
        {(items ?? []).map((item) => {
          const kind = mapDeskKind(item.serviceKind);
          const label =
            kind === "MEDICAL"
              ? dictionary.visit.medical
              : kind === "LEGAL"
                ? dictionary.visit.legal
                : dictionary.visit.counselor;
          return (
            <li key={item.id}>
              <Link
                href={`/chat?lang=${encodeURIComponent(item.language)}&kind=${encodeURIComponent(kind)}`}
                className="block rounded-xl border-4 border-zinc-950 bg-white px-4 py-3 font-black"
              >
                {label} · {item.language} · {item.status}
                {item.staffName || item.staffEmail ? ` · ${item.staffName || item.staffEmail}` : ""}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
