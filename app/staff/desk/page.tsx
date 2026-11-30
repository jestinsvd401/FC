"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { LOCALE_LABELS, type Locale } from "@/types/i18n";

export default function LanguageDeskPage() {
  const { dictionary } = useLanguage();
  const [name, setName] = useState("");
  const [lang, setLang] = useState("");

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { item?: { displayName: string; languagePref: string } } | null) => {
        setName(data?.item?.displayName ?? "");
        setLang(data?.item?.languagePref ?? "");
      })
      .catch(() => undefined);
  }, []);

  const label = lang in LOCALE_LABELS ? LOCALE_LABELS[lang as Locale] : lang;

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.staff.deskTitle}</h1>
      <p className="text-lg font-semibold">{dictionary.staff.deskIntro}</p>
      <p className="rounded-xl border-4 border-zinc-950 bg-amber-200 px-3 py-2 font-black">
        {name} · {label}
      </p>
      <Link
        href="/staff/profile"
        className="inline-flex min-h-14 w-full items-center justify-center rounded-xl border-4 border-zinc-950 bg-zinc-950 text-lg font-black text-amber-300"
      >
        {dictionary.staff.updateProfile}
      </Link>
    </div>
  );
}
