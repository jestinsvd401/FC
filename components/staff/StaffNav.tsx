"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardCheck,
  History,
  IdCard,
  Images,
  LayoutDashboard,
  LogOut,
  Newspaper,
  User,
  type LucideIcon,
} from "lucide-react";
import { UserDropMenu } from "@/components/UserDropMenu";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";

export function StaffNav({ role, status }: { role?: string | null; status?: string | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { dictionary } = useLanguage();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include", cache: "no-store" });
    router.push("/staff/login");
    router.refresh();
  }

  if (
    pathname === "/staff" ||
    pathname.startsWith("/staff/login") ||
    pathname.startsWith("/staff/register") ||
    pathname.startsWith("/staff/forgot") ||
    pathname.startsWith("/staff/reset") ||
    pathname.startsWith("/staff/super")
  ) {
    return null;
  }

  const admitted = status === "ADMITTED";
  const links: { href: string; label: string; show: boolean; icon: LucideIcon }[] = [
    { href: "/account", label: dictionary.staff.userAccount, show: role === "WORKER" && admitted, icon: User },
    { href: "/account/history", label: dictionary.staff.activityHistory, show: role === "WORKER" && admitted, icon: History },
    { href: "/staff", label: dictionary.staff.officeTitle, show: role !== "WORKER" && admitted, icon: LayoutDashboard },
    { href: "/staff/profile", label: dictionary.staff.updateProfile, show: admitted, icon: IdCard },
    {
      href: "/staff/desk",
      label: dictionary.staff.deskTitle,
      show: admitted && (role === "LANGUAGE_STAFF" || role === "SUPER_ADMIN" || role === "ADMIN"),
      icon: ClipboardCheck,
    },
    {
      href: "/admin/dashboard",
      label: dictionary.admin.dashboard,
      show: admitted && (role === "ADMIN" || role === "SUPER_ADMIN"),
      icon: LayoutDashboard,
    },
    { href: "/staff/news", label: dictionary.admin.news, show: admitted && role === "LANGUAGE_STAFF", icon: Newspaper },
    { href: "/admin/news", label: dictionary.admin.news, show: admitted && (role === "ADMIN" || role === "SUPER_ADMIN"), icon: Newspaper },
    { href: "/admin/media", label: dictionary.admin.media, show: admitted && (role === "ADMIN" || role === "SUPER_ADMIN"), icon: Images },
  ];

  return (
    <nav className="mb-4 flex flex-wrap gap-2">
      {links
        .filter((link) => link.show)
        .map((link) => {
          const active =
            link.href === "/staff/super"
              ? pathname.startsWith("/staff/super")
              : pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`group inline-flex min-h-12 items-center gap-2 rounded-xl border-4 px-3 py-2 text-sm font-black ${iconHoverClass} ${
                active ? "bg-zinc-950 text-amber-300" : "bg-white hover:bg-amber-200"
              }`}
            >
              <Icon className="size-5" strokeWidth={2.5} aria-hidden />
              {link.label}
            </Link>
          );
        })}
      <UserDropMenu />
      <button
        type="button"
        onClick={() => void logout()}
        className={`group inline-flex min-h-12 items-center gap-2 rounded-xl border-4 bg-red-600 px-3 text-sm font-black text-white hover:bg-red-500 ${iconHoverClass}`}
      >
        <LogOut className="size-5" strokeWidth={2.5} aria-hidden />
        {dictionary.admin.logout}
      </button>
    </nav>
  );
}
