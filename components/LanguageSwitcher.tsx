"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { LOCALES, LOCALE_LABELS } from "@/types/i18n";

export function LanguageSwitcher({
  compact = false,
  labeled = false,
}: {
  compact?: boolean;
  labeled?: boolean;
}) {
  const { locale, setLocale, dictionary } = useLanguage();

  return (
    <label className={`flex items-center ${compact ? "min-h-12" : "min-h-12 gap-2"}`}>
      <span className={labeled ? "shrink-0 text-sm font-black" : "sr-only"}>{dictionary.language}</span>
      <select
        value={locale}
        onChange={(event) => setLocale(event.target.value as typeof locale)}
        className={
          compact
            ? "icon-hover h-12 w-[4.6rem] cursor-pointer rounded-lg border-2 border-zinc-900 bg-white px-1 text-[10px] font-black text-zinc-950 sm:w-[5.5rem] sm:text-xs"
            : "icon-hover min-h-12 w-[7.5rem] cursor-pointer rounded-xl border-2 border-zinc-900 bg-white px-2 text-sm font-semibold text-zinc-950 shadow-[2px_2px_0_#18181b] sm:w-[10.5rem] sm:px-3 sm:text-base"
        }
        aria-label={dictionary.language}
      >
        {LOCALES.map((code) => (
          <option key={code} value={code}>
            {LOCALE_LABELS[code]}
          </option>
        ))}
      </select>
    </label>
  );
}
