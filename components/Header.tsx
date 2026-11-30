"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Archivo_Black } from "next/font/google";
import { ChevronDown, ExternalLink, LogIn, Menu, PanelTopClose } from "lucide-react";
import { ActionArea } from "@/components/ActionArea";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { orgNav } from "@/lib/org-nav";

const wordmark = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
});

const MENU_KEY = "mh-header-menu";
const OFFICIAL_SITE = "https://global.goh.org.tw/migrants/";

export function Header() {
  const { dictionary } = useLanguage();
  const pathname = usePathname();
  const groups = orgNav(dictionary);
  const [menuOpen, setMenuOpen] = useState(true);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [officeOpen, setOfficeOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    const stored = window.sessionStorage.getItem(MENU_KEY);
    if (stored === "hidden") setMenuOpen(false);
    if (stored === "open") setMenuOpen(true);
  }, []);

  useEffect(() => {
    setOpenGroup(null);
    setOfficeOpen(false);
    setLoginOpen(false);
  }, [pathname]);

  function toggleMenu() {
    setMenuOpen((open) => {
      const next = !open;
      window.sessionStorage.setItem(MENU_KEY, next ? "open" : "hidden");
      return next;
    });
    setOpenGroup(null);
    setLoginOpen(false);
  }

  const loginItems = [
    { href: "/staff/login?role=SUPER_ADMIN", label: dictionary.staff.superAdmin },
    { href: "/staff/login?role=ADMIN", label: dictionary.staff.administrators },
    { href: "/staff", label: dictionary.nav.registerUser },
  ];


  return (
    <header className="sticky top-0 z-40 border-b-4 border-zinc-950 bg-amber-300">
      <div className="border-b-4 border-zinc-950 bg-zinc-950 text-amber-300">
        <div className="mx-auto flex max-w-5xl min-w-0 flex-wrap items-center justify-center gap-x-3 gap-y-1 px-3 py-2 text-center sm:px-4">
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

      <div className="relative mx-auto flex max-w-5xl min-w-0 items-center gap-2 px-2 py-3 sm:gap-3 sm:px-4">
        <div className="relative z-10 shrink-0">
          <button
            type="button"
            onClick={() => {
              setOfficeOpen((open) => !open);
              setOpenGroup(null);
              setLoginOpen(false);
            }}
            className="relative block size-16 overflow-hidden rounded-full border-4 border-zinc-950 bg-white shadow-[3px_3px_0_#09090b] sm:size-20"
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
              <Link
                href="/staff/login?role=SUPER_ADMIN"
                onClick={() => setOfficeOpen(false)}
                className="mt-1 block min-h-12 rounded-xl bg-amber-300 px-3 py-2 text-sm font-black text-zinc-950 hover:bg-white"
              >
                {dictionary.staff.superAdmin}
              </Link>
              <Link
                href="/staff/login?role=ADMIN"
                onClick={() => setOfficeOpen(false)}
                className="mt-2 block min-h-12 rounded-xl border-2 border-amber-300 px-3 py-2 text-sm font-black text-amber-300 hover:bg-amber-300 hover:text-zinc-950"
              >
                {dictionary.staff.administrators}
              </Link>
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
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setLoginOpen((open) => !open);
                setOfficeOpen(false);
                setOpenGroup(null);
              }}
              className="inline-flex min-h-12 items-center gap-1 rounded-xl border-4 border-zinc-950 bg-zinc-950 px-2 text-sm font-black text-amber-300 hover:bg-white hover:text-zinc-950 sm:px-3"
              aria-expanded={loginOpen}
              aria-haspopup="menu"
              title={dictionary.nav.loginArea}
            >
              <LogIn className="size-5" strokeWidth={2.5} aria-hidden />
              <span className="hidden sm:inline">{dictionary.nav.loginArea}</span>
            </button>
            {loginOpen ? (
              <div
                role="menu"
                aria-label={dictionary.nav.loginArea}
                className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border-4 border-zinc-950 bg-zinc-950 p-2 shadow-[4px_4px_0_#fbbf24]"
              >
                <p className="px-2 py-1 text-xs font-black uppercase tracking-wide text-amber-300">
                  {dictionary.nav.loginArea}
                </p>
                {loginItems.map((item) => (
                  <Link
                    key={`bar-${item.href}`}
                    role="menuitem"
                    href={item.href}
                    onClick={() => setLoginOpen(false)}
                    className="mt-1 block min-h-12 rounded-xl px-3 py-2 text-sm font-black text-amber-300 hover:bg-amber-300 hover:text-zinc-950"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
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
      </div>

      {menuOpen ? (
        <div id="site-menu" className="border-t-4 border-zinc-950 bg-white">
          <nav aria-label="Primary" className="mx-auto max-w-5xl px-2 py-2 sm:px-3">
            <ul className="flex flex-wrap gap-2">
              {groups.map((group) => {
                const active = pathname === group.href || pathname.startsWith(`${group.href}/`);
                const expanded = openGroup === group.id;
                return (
                  <li key={group.id} className="relative">
                    <div className="flex">
                      <Link
                        href={group.href}
                        className={`inline-flex min-h-11 items-center rounded-l-xl border-4 border-r-0 border-zinc-950 px-3 text-sm font-black ${
                          active
                            ? "bg-zinc-950 text-amber-300"
                            : "bg-amber-300 text-zinc-950 hover:bg-zinc-950 hover:text-amber-300"
                        }`}
                      >
                        {group.label}
                      </Link>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-haspopup="menu"
                        aria-label={`${group.label} menu`}
                        onClick={() => {
                          setOpenGroup(expanded ? null : group.id);
                          setLoginOpen(false);
                          setOfficeOpen(false);
                        }}
                        className={`inline-flex min-h-11 items-center rounded-r-xl border-4 border-zinc-950 px-2 ${
                          expanded || active
                            ? "bg-zinc-950 text-amber-300"
                            : "bg-amber-300 text-zinc-950 hover:bg-zinc-950 hover:text-amber-300"
                        }`}
                      >
                        <ChevronDown
                          className={`size-5 transition ${expanded ? "rotate-180" : ""}`}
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
                          <li key={item.href} role="none">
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
                  </li>
                );
              })}
              <li className="relative">
                <div className="flex">
                  <Link
                    href="/staff"
                    className={`inline-flex min-h-11 items-center rounded-l-xl border-4 border-r-0 border-zinc-950 px-3 text-sm font-black ${
                      pathname.startsWith("/staff")
                        ? "bg-zinc-950 text-amber-300"
                        : "bg-zinc-950 text-amber-300 hover:bg-amber-300 hover:text-zinc-950"
                    }`}
                  >
                    {dictionary.nav.loginArea}
                  </Link>
                  <button
                    type="button"
                    aria-expanded={openGroup === "login"}
                    aria-haspopup="menu"
                    aria-label={`${dictionary.nav.loginArea} menu`}
                    onClick={() => {
                      setOpenGroup(openGroup === "login" ? null : "login");
                      setLoginOpen(false);
                      setOfficeOpen(false);
                    }}
                    className={`inline-flex min-h-11 items-center rounded-r-xl border-4 border-zinc-950 px-2 ${
                      openGroup === "login" || pathname.startsWith("/staff")
                        ? "bg-zinc-950 text-amber-300"
                        : "bg-zinc-950 text-amber-300 hover:bg-amber-300 hover:text-zinc-950"
                    }`}
                  >
                    <ChevronDown
                      className={`size-5 transition ${openGroup === "login" ? "rotate-180" : ""}`}
                      strokeWidth={2.5}
                      aria-hidden
                    />
                  </button>
                </div>
                {openGroup === "login" ? (
                  <ul
                    role="menu"
                    className="absolute right-0 z-50 mt-1 min-w-[16rem] rounded-xl border-4 border-zinc-950 bg-zinc-950 p-2 shadow-[4px_4px_0_#fbbf24] sm:left-0 sm:right-auto"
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
              </li>
            </ul>
          </nav>
          <div className="mx-auto flex max-w-5xl justify-end px-3 pb-2">
            <LanguageSwitcher />
          </div>
        </div>
      ) : null}
    </header>
  );
}
