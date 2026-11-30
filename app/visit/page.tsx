"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { DESK_KINDS, type DeskKindName } from "@/lib/desk";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/types/i18n";

type Option = { kind: DeskKindName; staffCount: number; available: boolean };

const INTENT_HREF: Record<string, string> = {
  "check-in": "/check-in",
  health: "/health",
  safety: "/safety",
  community: "/community",
  "home-support": "/home-support",
};

function VisitFlow() {
  const { dictionary, setLocale } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  const intent = params.get("intent") ?? "chat";
  const [language, setLanguage] = useState<Locale | null>(null);
  const [options, setOptions] = useState<Option[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!language) return;
    setLocale(language);
    setError(false);
    void fetch(`/api/visit/options?language=${encodeURIComponent(language)}`)
      .then((response) => {
        if (!response.ok) throw new Error("options");
        return response.json() as Promise<{ options: Option[] }>;
      })
      .then((data) => setOptions(data.options))
      .catch(() => setError(true));
  }, [language, setLocale]);

  const extra = INTENT_HREF[intent];
  const labels: Record<DeskKindName, string> = {
    COUNSELOR: dictionary.visit.counselor,
    DOCTOR: dictionary.visit.doctor,
    NURSE: dictionary.visit.nurse,
    LEGAL: dictionary.visit.legal,
  };

  if (!language) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-black">{dictionary.visit.pickLanguage}</h1>
        <p className="text-lg font-semibold">{dictionary.visit.pickHint}</p>
        <div className="grid gap-3">
          {LOCALES.map((locale) => (
            <button
              key={locale}
              type="button"
              onClick={() => setLanguage(locale)}
              className="min-h-16 rounded-2xl border-4 border-zinc-950 bg-amber-300 px-4 text-left text-xl font-black"
            >
              {LOCALE_LABELS[locale]}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.visit.optionsTitle}</h1>
      <p className="text-lg font-semibold">
        {dictionary.visit.optionsIntro} · {LOCALE_LABELS[language]}
      </p>
      {error ? <ErrorState message={dictionary.common.error} onRetry={() => setLanguage(language)} /> : null}
      {!options && !error ? <CardSkeleton /> : null}
      <div className="grid gap-3">
        {(options ?? DESK_KINDS.map((kind) => ({ kind, staffCount: 0, available: false }))).map((option) => {
          const href = `/chat?lang=${encodeURIComponent(language)}&kind=${option.kind}`;
          const className = `flex min-h-16 items-center justify-between rounded-2xl border-4 border-zinc-950 px-4 text-left ${
            option.available ? "bg-emerald-800 text-white" : "bg-zinc-200 text-zinc-700"
          }`;
          const body = (
            <>
              <span className="text-xl font-black">{labels[option.kind]}</span>
              <span className="text-sm font-bold">
                {option.available
                  ? `${dictionary.visit.available} · ${option.staffCount}`
                  : dictionary.visit.unavailable}
              </span>
            </>
          );
          return option.available ? (
            <Link key={option.kind} href={href} className={className}>
              {body}
            </Link>
          ) : (
            <div key={option.kind} className={className}>
              {body}
            </div>
          );
        })}
      </div>
      {extra ? (
        <button
          type="button"
          onClick={() => router.push(extra)}
          className="min-h-14 w-full rounded-xl border-4 border-zinc-950 bg-white text-lg font-black"
        >
          {dictionary.visit.openSection}
        </button>
      ) : null}
    </div>
  );
}

export default function VisitPage() {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <VisitFlow />
    </Suspense>
  );
}
