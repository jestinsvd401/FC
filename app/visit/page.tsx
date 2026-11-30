"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { DeskKindName } from "@/lib/desk";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { isVisitIntent, visitChoices } from "@/lib/visit-intents";
import { isLocale } from "@/lib/staff-roles";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/types/i18n";

type StaffOption = { kind: DeskKindName; staffCount: number; available: boolean; waitingCount?: number };

function VisitFlow() {
  const { dictionary, setLocale } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  const intentParam = params.get("intent");
  const intent = isVisitIntent(intentParam) ? intentParam : "chat";
  const langParam = params.get("lang");
  const language = isLocale(langParam) ? langParam : null;
  const [staffOptions, setStaffOptions] = useState<StaffOption[] | null>(null);
  const [error, setError] = useState(false);
  const choices = useMemo(() => visitChoices(intent), [intent]);

  useEffect(() => {
    if (!language) return;
    setLocale(language);
    if (intent !== "chat") {
      setStaffOptions(null);
      setError(false);
      return;
    }
    setError(false);
    void fetch(`/api/visit/options?language=${encodeURIComponent(language)}`)
      .then((response) => {
        if (!response.ok) throw new Error("options");
        return response.json() as Promise<{ options: StaffOption[] }>;
      })
      .then((data) => setStaffOptions(data.options))
      .catch(() => setError(true));
  }, [intent, language, setLocale]);

  function pickLanguage(locale: Locale) {
    router.push(`/visit?intent=${encodeURIComponent(intent)}&lang=${encodeURIComponent(locale)}`);
  }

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
              onClick={() => pickLanguage(locale)}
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
        {intent === "chat" ? dictionary.visit.chatIntro : dictionary.visit.optionsIntro} ·{" "}
        {LOCALE_LABELS[language]}
      </p>
      {intent === "chat" && error ? (
        <ErrorState message={dictionary.common.error} onRetry={() => pickLanguage(language)} />
      ) : null}
      {intent === "chat" && !staffOptions && !error ? <CardSkeleton /> : null}
      <div className="grid gap-3">
        {choices.map((choice) => {
          const staff = choice.chatKind
            ? staffOptions?.find((item) => item.kind === choice.chatKind)
            : undefined;
          const available = choice.chatKind ? Boolean(staff?.available) : true;
          const href = choice.href(language);
          const className = `flex min-h-16 flex-col justify-center rounded-2xl border-4 border-zinc-950 px-4 text-left ${
            available ? "bg-emerald-800 text-white" : "bg-zinc-200 text-zinc-700"
          }`;
          const body = (
            <>
              <span className="text-xl font-black">{choice.label(dictionary)}</span>
              {choice.hint ? (
                <span className="mt-1 text-sm font-semibold">{choice.hint(dictionary)}</span>
              ) : null}
              {choice.chatKind ? (
                <span className="mt-1 text-sm font-bold">
                  {available
                    ? `${dictionary.visit.available} · ${staff?.staffCount ?? 0}`
                    : dictionary.visit.unavailable}{" "}
                  · {dictionary.staff.queueStatus}: {staff?.waitingCount ?? 0} {dictionary.staff.waiting}
                </span>
              ) : null}
            </>
          );
          if (choice.tel) {
            return (
              <a key={choice.id} href={href} className={`${className} bg-red-600 text-white`}>
                {body}
              </a>
            );
          }
          if (!available) {
            return (
              <div key={choice.id} className={className}>
                {body}
              </div>
            );
          }
          return (
            <Link key={choice.id} href={href} className={className}>
              {body}
            </Link>
          );
        })}
      </div>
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
