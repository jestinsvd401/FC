"use client";

import Link from "next/link";
import { Flag, Mail } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";

export function ActionArea({ compact = false }: { compact?: boolean }) {
  const { dictionary } = useLanguage();
  const items = [
    {
      href: "/report",
      label: dictionary.org.report,
      hint: dictionary.org.reportHint,
      icon: Flag,
      tone: "bg-red-600 text-white",
      iconWrap: "bg-white text-red-700",
    },
    {
      href: "/contact",
      label: dictionary.org.contact,
      hint: dictionary.org.contactHint,
      icon: Mail,
      tone: "bg-sky-800 text-white",
      iconWrap: "bg-white text-sky-800",
    },
  ];

  if (compact) {
    return (
      <div className="flex shrink-0 items-center gap-2" aria-label="Actions">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={`inline-flex size-12 items-center justify-center rounded-xl border-4 ${item.tone} hover:brightness-110 ${iconHoverClass}`}
            >
              <Icon className="size-6" strokeWidth={2.5} aria-hidden />
              <span className="sr-only">{item.label}</span>
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <section className="grid grid-cols-2 gap-3" aria-label="Actions">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex min-h-[5.5rem] items-center gap-3 rounded-2xl border-4 px-3 py-3 shadow-[4px_4px_0_#09090b] ${iconHoverClass} ${item.tone}`}
          >
            <span
              className={`flex size-12 shrink-0 items-center justify-center rounded-xl border-2 ${iconHoverClass} ${item.iconWrap}`}
            >
              <Icon className="size-7" strokeWidth={2.5} aria-hidden />
            </span>
            <span className="min-w-0 text-left">
              <span className="block text-lg font-black leading-tight">{item.label}</span>
              <span className="mt-0.5 block text-xs font-semibold leading-snug opacity-95">{item.hint}</span>
            </span>
          </Link>
        );
      })}
    </section>
  );
}
