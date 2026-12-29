"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Hospital,
  Images,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Users,
  type LucideIcon,
} from "lucide-react";
import { UserDropMenu } from "@/components/UserDropMenu";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";

const LINKS: {
  href: string;
  key: "dashboard" | "news" | "media" | "clinics" | "guides" | "users";
  icon: LucideIcon;
}[] = [
  { href: "/admin/dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/admin/news", key: "news", icon: Newspaper },
  { href: "/admin/media", key: "media", icon: Images },
  { href: "/admin/clinics", key: "clinics", icon: Hospital },
  { href: "/admin/guides", key: "guides", icon: BookOpen },
  { href: "/admin/users", key: "users", icon: Users },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { dictionary } = useLanguage();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { item?: { role: string } } | null) => setRole(data?.item?.role ?? null))
      .catch(() => setRole(null));
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include", cache: "no-store" });
    router.push("/admin/login");
    router.refresh();
  }

  if (pathname.startsWith("/admin/login")) return null;

  return (
    <nav className="mb-4 flex flex-wrap gap-2">
      {LINKS.filter((link) => link.key !== "users" || role === "SUPER_ADMIN").map((link) => {
        const active = pathname === link.href;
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
            {dictionary.admin[link.key]}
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
