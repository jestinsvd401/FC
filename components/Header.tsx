"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Archivo_Black } from "next/font/google";
import {
  ChevronDown,
  ExternalLink,
  Globe,
  HandHeart,
  HeartHandshake,
  Home,
  Info,
  LogIn,
  Menu,
  Newspaper,
  PanelTopClose,
} from "lucide-react";
import { ActionArea } from "@/components/ActionArea";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { NavMenuLink } from "@/components/NavMenuLink";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";
import { loginOptions } from "@/lib/login-options";
import { orgNav, type NavMenuItemRecord } from "@/lib/org-nav";

const wordmark = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
});

const MENU_KEY = "mh-header-menu";
const OFFICIAL_SITE = "https://global.goh.org.tw/migrants/";

export function Header() {
  const { dictionary } = useLanguage();
  const pathname = usePathname();
  const [cmsItems, setCmsItems] = useState<NavMenuItemRecord[] | undefined>(undefined);
  const groups = orgNav(dictionary, cmsItems);
  const [menuOpen, setMenuOpen] = useState(true);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [officeOpen, setOfficeOpen] = useState(false);

  useEffect(() => {
    const stored = window.sessionStorage.getItem(MENU_KEY);
    if (stored === "hidden") setMenuOpen(false);
    if (stored === "open") setMenuOpen(true);
  }, []);

  useEffect(() => {
    setOpenGroup(null);
    setOfficeOpen(false);
  }, [pathname]);

  useEffect(() => {
    void fetch("/api/nav-menu")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: { items?: NavMenuItemRecord[] }) => setCmsItems(data.items ?? []))
      .catch(() => setCmsItems(undefined));
  }, []);

  function toggleMenu() {
    setMenuOpen((open) => {
      const next = !open;
      window.sessionStorage.setItem(MENU_KEY, next ? "open" : "hidden");
      return next;
    });
    setOpenGroup(null);
  }

  const loginItems = loginOptions(dictionary);


  return (
    <header className="border-b-4 border-zinc-950 bg-amber-300">
      <div className="border-b-4 border-zinc-950 bg-zinc-950 text-amber-300">
        <div className="mx-auto flex max-w-5xl min-w-0 flex-wrap items-center justify-center gap-x-3 gap-y-1 px-3 py-2 text-center sm:px-4">
          <p className="min-w-0 text-sm font-black leading-snug">
            Migrant Helpdesk Created by Jestin George
          </p>
          <a
            href={OFFICIAL_SITE}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg border-2 border-amber-300 bg-amber-300 px-2 text-xs font-black text-zinc-950 hover:bg-white ${iconHoverClass}`}
          >
            {dictionary.nav.officialSite}
            <ExternalLink className="size-3.5" strokeWidth={2.5} aria-hidden />
          </a>
        </div>
      </div>

      <div className="relative mx-auto flex max-w-5xl min-w-0 items-center gap-2 px-2 py-3 sm:gap-3 sm:px-4">
        <div className="relative z-10 shrink-0">
          <button
            type="button"
            onClick={() => {
              setOfficeOpen((open) => !open);
              setOpenGroup(null);
            }}
            className={`relative block size-16 overflow-hidden rounded-full border-4 bg-white shadow-[3px_3px_0_#09090b] sm:size-20 ${iconHoverClass}`}
            aria-expanded={officeOpen}
            aria-haspopup="dialog"
            title={dictionary.staff.officeTitle}
          >
            <Image
              src="/logo-mark.png"
              alt="Migrant Help Desk"
              fill
              sizes="80px"
              className="object-cover"
              priority
            />
          </button>
          {officeOpen ? (
            <div
              role="dialog"
              aria-label={dictionary.staff.officeTitle}
              className="absolute left-0 top-full z-50 mt-2 w-64 rounded-2xl border-4 border-zinc-950 bg-zinc-950 p-2 shadow-[4px_4px_0_#fbbf24]"
            >
              <p className="px-2 py-1 text-xs font-black uppercase tracking-wide text-amber-300">
                {dictionary.staff.officeTitle}
              </p>
              {loginItems
                .filter((item) => item.role !== "WORKER")
                .map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOfficeOpen(false)}
                    className="mt-1 block min-h-12 rounded-xl bg-amber-300 px-3 py-2 text-sm font-black text-zinc-950 hover:bg-white"
                  >
                    {item.label}
                  </Link>
                ))}
            </div>
          ) : null}
        </div>

        <Link
          href="/"
          className="min-w-0 flex-1 px-1 text-center text-zinc-950"
        >
          <span
            className={`${wordmark.className} block text-[1.85rem] leading-[0.9] tracking-tight sm:text-5xl`}
          >
            Migrant
          </span>
          <span
            className={`${wordmark.className} block text-[1.85rem] leading-[0.9] tracking-tight sm:text-5xl`}
          >
            Helpdesk
          </span>
          <span className="mt-2 block text-[0.65rem] font-black uppercase tracking-[0.22em] text-zinc-800 sm:text-xs">
            Support · Guidance · Connection
          </span>
        </Link>

        <div className="relative z-10 flex shrink-0 items-center gap-2">
          <ActionArea compact />
          <button
            type="button"
            onClick={toggleMenu}
            className={`inline-flex size-12 shrink-0 items-center justify-center rounded-xl border-4 bg-white text-zinc-950 hover:bg-zinc-950 hover:text-amber-300 ${iconHoverClass}`}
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
      </div>

      {menuOpen ? (
        <div id="site-menu" className="border-t-4 border-zinc-950 bg-white">
          <nav aria-label="Primary" className="mx-auto max-w-5xl px-2 py-2 sm:px-3">
            <ul className="flex flex-nowrap gap-2 overflow-x-auto pb-1">
              {pathname.startsWith("/staff/super") ? null : (
                <li className="shrink-0">
                  <Link
                    href="/"
                    title={dictionary.nav.home}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-xl border-4 px-3 text-sm font-black ${iconHoverClass} ${
                      pathname === "/"
                        ? "bg-zinc-950 text-amber-300"
                        : "bg-amber-300 text-zinc-950 hover:bg-zinc-950 hover:text-amber-300"
                    }`}
                  >
                    <Home className="size-5" strokeWidth={2.5} aria-hidden />
                    <span>{dictionary.nav.home}</span>
                  </Link>
                </li>
              )}
              {groups.map((group) => {
                const active = pathname === group.href || pathname.startsWith(`${group.href}/`);
                const expanded = openGroup === group.id;
                const GroupIcon =
                  group.id === "about"
                    ? Info
                    : group.id === "news"
                      ? Newspaper
                      : group.id === "services"
                        ? HeartHandshake
                        : group.id === "international"
                          ? Globe
                          : HandHeart;
                return (
                  <li
                    key={group.id}
                    className="relative shrink-0"
                    onMouseEnter={() => {
                      setOpenGroup(group.id);
                      setOfficeOpen(false);
                    }}
                    onMouseLeave={() => setOpenGroup((current) => (current === group.id ? null : current))}
                  >
                    <div className="flex">
                      <Link
                        href={group.href}
                        className={`inline-flex min-h-11 items-center gap-1.5 rounded-l-xl border-4 border-r-0 px-3 text-sm font-black ${iconHoverClass} ${
                          active
                            ? "bg-zinc-950 text-amber-300"
                            : "bg-amber-300 text-zinc-950 hover:bg-zinc-950 hover:text-amber-300"
                        }`}
                      >
                        <GroupIcon className="size-5" strokeWidth={2.5} aria-hidden />
                        {group.label}
                      </Link>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-haspopup="menu"
                        aria-label={`${group.label} menu`}
                        onClick={() => {
                          setOpenGroup(expanded ? null : group.id);
                          setOfficeOpen(false);
                        }}
                        className={`inline-flex min-h-11 items-center rounded-r-xl border-4 px-2 ${iconHoverClass} ${
                          expanded || active
                            ? "bg-zinc-950 text-amber-300"
                            : "bg-amber-300 text-zinc-950 hover:bg-zinc-950 hover:text-amber-300"
                        }`}
                      >
                        <ChevronDown
                          className={`mh-icon-chevron size-5 transition ${expanded ? "rotate-180" : ""}`}
                          strokeWidth={2.5}
                          aria-hidden
                        />
                      </button>
                    </div>
                    {expanded ? (
                      <ul
                        role="menu"
                        className="absolute left-0 z-50 mt-1 min-w-[16rem] rounded-xl border-4 border-zinc-950 bg-zinc-950 p-2 shadow-[4px_4px_0_#fbbf24]"
                      >
                        {group.items.map((item) => (
                          <li key={item.id} role="none">
                            <NavMenuLink
                              kind={item.kind}
                              target={item.target}
                              label={item.label}
                              onDone={() => setOpenGroup(null)}
                            />
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            <div className="relative mt-2 flex items-center justify-between gap-2">
              <div className="relative">
                <Link
                  href="/staff/login"
                  title={dictionary.nav.loginArea}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl border-4 px-3 text-sm font-black ${iconHoverClass} ${
                    pathname.startsWith("/staff") || pathname.startsWith("/admin") || pathname.startsWith("/account")
                      ? "bg-zinc-950 text-amber-300"
                      : "bg-zinc-950 text-amber-300 hover:bg-amber-300 hover:text-zinc-950"
                  }`}
                >
                  <LogIn className="size-5" strokeWidth={2.5} aria-hidden />
                  <span>{dictionary.nav.loginArea}</span>
                </Link>
                <button
                  type="button"
                  aria-expanded={openGroup === "login"}
                  aria-haspopup="menu"
                  aria-label={`${dictionary.nav.loginArea} menu`}
                  onClick={() => {
                    setOpenGroup(openGroup === "login" ? null : "login");
                    setOfficeOpen(false);
                  }}
                  className={`ml-1 inline-flex min-h-11 items-center rounded-xl border-4 bg-zinc-950 px-2 text-amber-300 hover:bg-amber-300 hover:text-zinc-950 ${iconHoverClass}`}
                >
                  <ChevronDown
                    className={`size-5 transition ${openGroup === "login" ? "rotate-180" : ""}`}
                    strokeWidth={2.5}
                    aria-hidden
                  />
                </button>
                {openGroup === "login" ? (
                  <ul
                    role="menu"
                    className="absolute left-0 z-50 mt-1 min-w-[16rem] rounded-xl border-4 border-zinc-950 bg-zinc-950 p-2 shadow-[4px_4px_0_#fbbf24]"
                  >
                    {loginItems.map((item) => (
                      <li key={`nav-${item.href}`} role="none">
                        <Link
                          role="menuitem"
                          href={item.href}
                          onClick={() => setOpenGroup(null)}
                          className="block min-h-11 rounded-lg px-3 py-2 text-sm font-black text-amber-300 hover:bg-amber-300 hover:text-zinc-950"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <LanguageSwitcher />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
