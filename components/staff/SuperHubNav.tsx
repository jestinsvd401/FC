"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Images,
  Inbox,
  Layers,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquareText,
  PanelsTopLeft,
  Users,
  type LucideIcon,
} from "lucide-react";
import { UserDropMenu } from "@/components/UserDropMenu";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";

const LINKS: { href: string; key: "hub" | "announcements" | "media" | "content" | "homeIcons" | "navMenu" | "people" | "mail" | "traces"; icon: LucideIcon }[] = [
  { href: "/staff/super", key: "hub", icon: LayoutGrid },
  { href: "/staff/super/announcements", key: "announcements", icon: Bell },
  { href: "/admin/media", key: "media", icon: Images },
  { href: "/staff/super/content", key: "content", icon: Layers },
  { href: "/staff/super/home-icons", key: "homeIcons", icon: PanelsTopLeft },
  { href: "/staff/super/nav", key: "navMenu", icon: Menu },
  { href: "/staff/super/people", key: "people", icon: Users },
  { href: "/staff/super/mail", key: "mail", icon: Inbox },
  { href: "/staff/super/chats", key: "traces", icon: MessageSquareText },
];

export function SuperHubNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { dictionary } = useLanguage();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include", cache: "no-store" });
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
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`group inline-flex min-h-11 items-center gap-2 rounded-xl border-4 px-3 text-sm font-black ${iconHoverClass} ${
              active ? "bg-zinc-950 text-amber-300" : "bg-amber-300 text-zinc-950 hover:bg-amber-200"
            }`}
          >
            <Icon className="size-4" strokeWidth={2.5} aria-hidden />
            {label}
          </Link>
        );
      })}
      <UserDropMenu />
      <button
        type="button"
        onClick={() => void logout()}
        className={`group inline-flex min-h-11 items-center gap-2 rounded-xl border-4 bg-red-600 px-3 text-sm font-black text-white hover:bg-red-500 ${iconHoverClass}`}
      >
        <LogOut className="size-4" strokeWidth={2.5} aria-hidden />
        {dictionary.admin.logout}
      </button>
    </nav>
  );
}
