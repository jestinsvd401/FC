"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { Archivo_Black } from "next/font/google";
import { ExternalLink, HeartHandshake, Menu, PanelTopClose } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/components/providers/LanguageProvider";

const wordmark = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
});

const NAV = [
  { href: "/", match: "home", labelKey: "home" as const },
  { href: "/visit?intent=chat", match: "chat", labelKey: "chat" as const },
  { href: "/visit?intent=health", match: "health", labelKey: "health" as const },
  { href: "/visit?intent=safety", match: "safety", labelKey: "safety" as const },
  { href: "/visit?intent=community", match: "community", labelKey: "community" as const },
  { href: "/visit?intent=home-support", match: "home-support", labelKey: "homeSupport" as const },
  { href: "/staff", match: "staff", labelKey: "staff" as const },
];

const MENU_KEY = "mh-header-menu";
const OFFICIAL_SITE = "https://global.goh.org.tw/migrants/";

function navActive(pathname: string, intent: string | null, match: string) {
  if (match === "home") return pathname === "/";
  if (match === "staff") return pathname.startsWith("/staff") || pathname.startsWith("/admin");
  if (pathname === "/visit") return intent === match;
  if (match === "chat") return pathname.startsWith("/chat");
  if (match === "health") return pathname.startsWith("/health");
  if (match === "safety") return pathname.startsWith("/safety");
  if (match === "community") return pathname.startsWith("/community");
  if (match === "home-support") return pathname.startsWith("/home-support");
  return false;
}

function HeaderInner() {
  const { dictionary } = useLanguage();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const intent = searchParams.get("intent");
  const [menuOpen, setMenuOpen] = useState(true);

  useEffect(() => {
    const stored = window.sessionStorage.getItem(MENU_KEY);
    if (stored === "hidden") setMenuOpen(false);
    if (stored === "open") setMenuOpen(true);
  }, []);

  function toggleMenu() {
    setMenuOpen((open) => {
      const next = !open;
      window.sessionStorage.setItem(MENU_KEY, next ? "open" : "hidden");
      return next;
    });
  }

  return (
    <header className="sticky top-0 z-40 border-b-4 border-zinc-950 bg-amber-300">
      <div className="border-b-4 border-zinc-950 bg-zinc-950 text-amber-300">
        <div className="mx-auto flex max-w-3xl min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 sm:px-4">
          <p className="min-w-0 text-sm font-black leading-snug">
            Migrant Helpdesk Created by Jestin George
          </p>
          <a
            href={OFFICIAL_SITE}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg border-2 border-amber-300 bg-amber-300 px-2 text-xs font-black text-zinc-950 hover:bg-white"
          >
            {dictionary.nav.officialSite}
            <ExternalLink className="size-3.5" strokeWidth={2.5} aria-hidden />
          </a>
        </div>
      </div>

      <div className="mx-auto flex max-w-3xl min-w-0 items-center justify-between gap-3 px-3 py-3 sm:px-4">
        <Link href="/" className="group flex min-h-12 min-w-0 items-center gap-3 rounded-xl text-zinc-950">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border-4 border-zinc-950 bg-zinc-950 text-amber-300 shadow-[3px_3px_0_#09090b] group-hover:bg-white group-hover:text-zinc-950">
            <HeartHandshake className="size-7" strokeWidth={2.4} aria-hidden />
          </span>
          <span className="min-w-0">
            <span
              className={`${wordmark.className} block text-[1.65rem] leading-none tracking-tight sm:text-[2rem]`}
            >
              Migrant Helpdesk
            </span>
            <span className="mt-1 block text-[0.7rem] font-black uppercase tracking-[0.16em] text-zinc-800">
              Safety · Health · Support
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={toggleMenu}
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl border-4 border-zinc-950 bg-white text-zinc-950 hover:bg-zinc-950 hover:text-amber-300"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          title={menuOpen ? dictionary.nav.hideMenu : dictionary.nav.showMenu}
        >
          {menuOpen ? (
            <PanelTopClose className="size-6" strokeWidth={2.5} aria-hidden />
          ) : (
            <Menu className="size-6" strokeWidth={2.5} aria-hidden />
          )}
          <span className="sr-only">{menuOpen ? dictionary.nav.hideMenu : dictionary.nav.showMenu}</span>
        </button>
      </div>

      {menuOpen ? (
        <div id="site-menu" className="border-t-4 border-zinc-950 bg-white">
          <nav aria-label="Primary" className="mx-auto max-w-3xl px-2 py-2 sm:px-3">
            <ul className="flex flex-wrap gap-2">
              {NAV.map((item) => {
                const active = navActive(pathname, intent, item.match);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`inline-flex min-h-11 items-center rounded-xl border-4 border-zinc-950 px-3 text-sm font-black ${
                        active
                          ? "bg-zinc-950 text-amber-300"
                          : "bg-amber-300 text-zinc-950 hover:bg-zinc-950 hover:text-amber-300"
                      }`}
                    >
                      {dictionary.nav[item.labelKey]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mx-auto flex max-w-3xl justify-end px-3 pb-2">
            <LanguageSwitcher />
          </div>
        </div>
      ) : null}
    </header>
  );
}

export function Header() {
  return (
    <Suspense fallback={<header className="sticky top-0 z-40 min-h-28 border-b-4 border-zinc-950 bg-amber-300" />}>
      <HeaderInner />
    </Suspense>
  );
}
