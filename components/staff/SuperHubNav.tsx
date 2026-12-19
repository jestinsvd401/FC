"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { UserDropMenu } from "@/components/UserDropMenu";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";

const LINKS = [
  { href: "/staff/super", key: "hub" as const },
  { href: "/staff/super/announcements", key: "announcements" as const },
  { href: "/admin/media", key: "media" as const },
  { href: "/staff/super/content", key: "content" as const },
  { href: "/staff/super/home-icons", key: "homeIcons" as const },
  { href: "/staff/super/nav", key: "navMenu" as const },
  { href: "/staff/super/people", key: "people" as const },
  { href: "/staff/super/mail", key: "mail" as const },
  { href: "/staff/super/chats", key: "traces" as const },
];

export function SuperHubNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { dictionary } = useLanguage();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/staff/login?role=SUPER_ADMIN");
    router.refresh();
  }

  return (
    <nav className="mb-4 flex flex-wrap gap-2" aria-label={dictionary.super.hubTitle}>
      {LINKS.filter((link) => !(link.key === "hub" && pathname === "/staff/super")).map((link) => {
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
            className={`inline-flex min-h-11 items-center rounded-xl border-4 px-3 text-sm font-black ${iconHoverClass} ${
              active ? "bg-zinc-950 text-amber-300" : "bg-amber-300 text-zinc-950 hover:bg-amber-200"
            }`}
          >
            {label}
          </Link>
        );
      })}
      <UserDropMenu />
      <button
        type="button"
        onClick={() => void logout()}
        className={`inline-flex min-h-11 items-center gap-2 rounded-xl border-4 bg-red-600 px-3 text-sm font-black text-white hover:bg-red-500 ${iconHoverClass}`}
      >
        <LogOut className="size-4" strokeWidth={2.5} aria-hidden />
        {dictionary.admin.logout}
      </button>
    </nav>
  );
}
