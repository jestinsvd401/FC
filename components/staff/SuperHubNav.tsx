"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageProvider";

const LINKS = [
  { href: "/staff/super", key: "hub" as const },
  { href: "/staff/super/announcements", key: "announcements" as const },
  { href: "/admin/media", key: "media" as const },
  { href: "/staff/super/content", key: "content" as const },
  { href: "/staff/super/home-icons", key: "homeIcons" as const },
  { href: "/staff/super/people", key: "people" as const },
  { href: "/staff/super/mail", key: "mail" as const },
  { href: "/staff/super/chats", key: "traces" as const },
];

export function SuperHubNav() {
  const pathname = usePathname();
  const { dictionary } = useLanguage();

  return (
    <nav className="mb-4 flex flex-wrap gap-2" aria-label={dictionary.super.hubTitle}>
      {LINKS.map((link) => {
        const active =
          link.href === "/staff/super"
            ? pathname === "/staff/super"
            : pathname === link.href || pathname.startsWith(`${link.href}/`);
        const label =
          link.key === "hub"
            ? dictionary.super.hubTitle
            : link.key === "traces"
              ? dictionary.staff.traces
              : dictionary.super[link.key];
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`inline-flex min-h-11 items-center rounded-xl border-4 border-zinc-950 px-3 text-sm font-black ${
              active ? "bg-zinc-950 text-amber-300" : "bg-amber-300 text-zinc-950 hover:bg-amber-200"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
