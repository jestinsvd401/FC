"use client";

import Link from "next/link";
import { Languages, Shield, UserCog } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { LOCALES, LOCALE_LABELS } from "@/types/i18n";

export default function StaffOfficePage() {
  const { dictionary } = useLanguage();

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border-4 border-zinc-950 bg-zinc-950 p-5 text-amber-300">
        <h1 className="text-3xl font-black">{dictionary.staff.officeTitle}</h1>
        <p className="mt-2 text-lg font-semibold text-white">{dictionary.staff.officeIntro}</p>
      </section>

      <Link
        href="/staff/login?role=SUPER_ADMIN"
        className="flex min-h-[6.5rem] items-center gap-4 rounded-2xl border-4 border-zinc-950 bg-zinc-950 px-4 py-4 text-amber-300 shadow-[4px_4px_0_#09090b]"
      >
        <span className="flex size-14 items-center justify-center rounded-2xl border-2 border-zinc-950 bg-amber-300 text-zinc-950">
          <Shield className="size-8" strokeWidth={2.5} aria-hidden />
        </span>
        <span>
          <span className="block text-xl font-black">{dictionary.staff.superAdmin}</span>
          <span className="mt-1 block text-sm font-semibold text-white">{dictionary.staff.superAdminHint}</span>
        </span>
      </Link>

      <div className="rounded-2xl border-4 border-zinc-950 bg-white p-4">
        <div className="flex items-center gap-3">
          <UserCog className="size-8" strokeWidth={2.5} aria-hidden />
          <div>
            <h2 className="text-2xl font-black">{dictionary.staff.administrators}</h2>
            <p className="font-semibold">{dictionary.staff.administratorsHint}</p>
          </div>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Link
            href="/staff/register?role=ADMIN"
            className="inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-amber-300 text-lg font-black"
          >
            {dictionary.staff.register}
          </Link>
          <Link
            href="/staff/login?role=ADMIN"
            className="inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-zinc-950 text-lg font-black text-amber-300"
          >
            {dictionary.staff.login}
          </Link>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <Languages className="size-8" strokeWidth={2.5} aria-hidden />
          <h2 className="text-2xl font-black">{dictionary.staff.languageDesk}</h2>
        </div>
        <p className="font-semibold">{dictionary.staff.languageDeskHint}</p>
        <div className="grid gap-3">
          {LOCALES.map((locale) => (
            <Link
              key={locale}
              href={`/staff/register?role=LANGUAGE_STAFF&lang=${encodeURIComponent(locale)}`}
              className="flex min-h-16 items-center justify-between rounded-2xl border-4 border-zinc-950 bg-sky-700 px-4 text-white"
            >
              <span className="text-xl font-black">{LOCALE_LABELS[locale]}</span>
              <span className="text-sm font-bold">{dictionary.staff.register}</span>
            </Link>
          ))}
        </div>
        <Link
          href="/staff/login?role=LANGUAGE_STAFF"
          className="inline-flex min-h-14 w-full items-center justify-center rounded-xl border-4 border-zinc-950 bg-white text-lg font-black"
        >
          {dictionary.staff.login}
        </Link>
      </div>
    </div>
  );
}
