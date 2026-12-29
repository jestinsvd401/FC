"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Archivo_Black } from "next/font/google";
import {
  ChevronDown,
  Globe,
  HandHeart,
  HeartHandshake,
  Home,
  Info,
  LayoutDashboard,
  LogIn,
  Menu,
  Newspaper,
  PanelTopClose,
} from "lucide-react";
import { ActionArea } from "@/components/ActionArea";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { NavMenuLink } from "@/components/NavMenuLink";
import { NavSubmenu } from "@/components/NavSubmenu";
import { SessionBar } from "@/components/SessionBar";
import { UserDropMenu } from "@/components/UserDropMenu";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useAuthSession } from "@/components/providers/AuthSessionProvider";
import { iconHoverClass } from "@/lib/icon-hover";
import { loginOptions } from "@/lib/login-options";
import { backOfficeLabel, backOfficePath } from "@/lib/office-nav";
import { foldScrollDelta, nextMenuPeek } from "@/lib/menu-peek";
import { orgNav, type NavMenuItemRecord } from "@/lib/org-nav";

const wordmark = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
});

const MENU_KEY = "mh-header-menu";

export function Header() {
  const { dictionary } = useLanguage();
  const { user } = useAuthSession();
  const pathname = usePathname();
  const [cmsItems, setCmsItems] = useState<NavMenuItemRecord[] | undefined>(undefined);
  const groups = orgNav(dictionary, cmsItems);
  const [menuOpen, setMenuOpen] = useState(true);
  const [menuPeek, setMenuPeek] = useState(true);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [officeOpen, setOfficeOpen] = useState(false);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [officeAnchor, setOfficeAnchor] = useState<HTMLButtonElement | null>(null);
  const lastScroll = useRef(0);
  const peekRef = useRef(true);
  const cooldownUntilRef = useRef(0);
  const accumRef = useRef(0);
  const scrollIdleRef = useRef(0);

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

  useEffect(() => {
    lastScroll.current = window.scrollY;
    peekRef.current = true;
    accumRef.current = 0;
    function onScroll() {
      const y = window.scrollY;
      const delta = y - lastScroll.current;
      lastScroll.current = y;
      accumRef.current = foldScrollDelta(accumRef.current, delta);

      document.documentElement.dataset.mhScrolling = "";
      window.clearTimeout(scrollIdleRef.current);
      scrollIdleRef.current = window.setTimeout(() => {
        delete document.documentElement.dataset.mhScrolling;
      }, 140);

      const next = nextMenuPeek(
        y,
        accumRef.current,
        peekRef.current,
        performance.now(),
        cooldownUntilRef.current,
      );
      accumRef.current = next.accum;
      cooldownUntilRef.current = next.cooldownUntil;
      if (next.peek === peekRef.current) return;
      peekRef.current = next.peek;
      setMenuPeek(next.peek);
      if (!next.peek) setOpenGroup(null);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(scrollIdleRef.current);
      delete document.documentElement.dataset.mhScrolling;
    };
  }, []);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      const node = event.target as HTMLElement | null;
      if (
        node?.closest("[data-nav-submenu]") ||
        node?.closest("[data-nav-item]") ||
        node?.closest("[data-office-emblem]")
      ) {
        return;
      }
      setOpenGroup(null);
      setOfficeOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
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
  const isBackOffice = pathname.startsWith("/staff") || pathname.startsWith("/admin");
  const officeHref = user ? backOfficePath(user.role, user.staffStatus) : null;
  const showUserDrop = isBackOffice || Boolean(user);
  const showOfficeIcon = Boolean(user && officeHref);
  const officeTitle = user
    ? `${dictionary.nav.backToOffice} · ${backOfficeLabel(user.role, dictionary)}`
    : dictionary.nav.backToOffice;

  return (
    <header
      data-mh-peek={menuPeek ? "1" : "0"}
      className="relative z-[80] overflow-visible border-b-4 border-zinc-950 bg-amber-300 pt-[env(safe-area-inset-top)]"
    >
      <div className="border-b-2 border-zinc-950 bg-zinc-950 text-amber-300">
        <div className="mx-auto max-w-5xl min-w-0 px-2 py-0.5 text-center sm:px-4">
          <p className="min-w-0 text-[10px] font-black leading-tight sm:text-xs">
            Migrant Helpdesk Created by Jestin George
          </p>
        </div>
      </div>

      <SessionBar />

      <div className="relative z-[120] mx-auto flex min-h-[4.5rem] max-w-5xl min-w-0 items-center px-2 py-0.5 sm:min-h-[5rem] sm:px-4">
        <div
          className={`pointer-events-none absolute inset-0 z-[130] flex items-center justify-center px-2 sm:px-4 ${
            showOfficeIcon
              ? "pr-[14rem] md:pr-[19.25rem] lg:pr-[21.25rem]"
              : showUserDrop
                ? "pr-[10rem] md:pr-[16rem] lg:pr-[18rem]"
                : "pr-[6.75rem] md:pr-[12.5rem] lg:pr-[14.5rem]"
          }`}
        >
          <div
            className={`pointer-events-auto flex min-w-0 max-w-full items-center gap-1.5 overflow-hidden sm:gap-2.5 ${
              showOfficeIcon ? "justify-start md:justify-center" : "justify-center"
            }`}
          >
            <div className="relative z-[140] shrink-0">
              {user && officeHref ? (
                <Link
                  href={officeHref}
                  data-office-emblem=""
                  data-testid="back-office-emblem"
                  className={`relative z-[140] block size-[4.25rem] overflow-hidden rounded-full border-4 bg-white shadow-[2px_2px_0_#09090b] sm:size-[4.75rem] ${iconHoverClass}`}
                  title={officeTitle}
                >
                  <Image
                    src="/logo-mark.png"
                    alt={officeTitle}
                    fill
                    sizes="76px"
                    className="object-cover"
                    priority
                  />
                </Link>
              ) : (
                <button
                  type="button"
                  data-office-emblem=""
                  ref={setOfficeAnchor}
                  onClick={() => {
                    setOfficeOpen((open) => !open);
                    setOpenGroup(null);
                  }}
                  className={`relative z-[140] block size-[4.25rem] overflow-hidden rounded-full border-4 bg-white shadow-[2px_2px_0_#09090b] sm:size-[4.75rem] ${iconHoverClass}`}
                  aria-expanded={officeOpen}
                  aria-haspopup="menu"
                  title={dictionary.staff.officeTitle}
                >
                  <Image
                    src="/logo-mark.png"
                    alt="Migrant Help Desk"
                    fill
                    sizes="76px"
                    className="object-cover"
                    priority
                  />
                </button>
              )}
              {!officeHref && officeOpen && officeAnchor ? (
                <NavSubmenu anchor={officeAnchor} label={dictionary.staff.officeTitle}>
                  {loginItems.map((item) => (
                    <li key={`office-${item.href}`} role="none">
                      <Link
                        role="menuitem"
                        href={item.href}
                        onClick={() => setOfficeOpen(false)}
                        className="block min-h-12 rounded-lg px-3 py-2 text-sm font-black text-amber-300 hover:bg-amber-300 hover:text-zinc-950"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </NavSubmenu>
              ) : null}
            </div>

            <Link href="/" className="min-w-0 text-center text-zinc-950">
              <span
                className={`${wordmark.className} block leading-[0.82] tracking-tight lg:hidden ${
                  showOfficeIcon ? "text-[1.25rem] sm:text-[1.85rem]" : "text-[1.55rem] sm:text-[1.95rem]"
                }`}
              >
                Migrant
              </span>
              <span
                className={`${wordmark.className} block leading-[0.82] tracking-tight lg:hidden ${
                  showOfficeIcon ? "text-[1.25rem] sm:text-[1.85rem]" : "text-[1.55rem] sm:text-[1.95rem]"
                }`}
              >
                Helpdesk
              </span>
              <span
                className={`${wordmark.className} hidden whitespace-nowrap text-[2rem] leading-none tracking-tight lg:block xl:text-[2.4rem]`}
              >
                Migrant Helpdesk
              </span>
              <span className="mt-0.5 hidden text-[0.55rem] font-black uppercase tracking-[0.18em] text-zinc-800 sm:block sm:text-[0.65rem]">
                Support · Guidance · Connection
              </span>
            </Link>
          </div>
        </div>

        <div className="relative z-[150] ml-auto flex shrink-0 items-center justify-end gap-1 sm:gap-2">
          <div className="hidden md:block">
            <ActionArea compact />
          </div>
          {showOfficeIcon && officeHref ? (
            <Link
              href={officeHref}
              data-testid="back-office-icon"
              title={officeTitle}
              className={`inline-flex size-12 shrink-0 items-center justify-center rounded-xl border-4 bg-zinc-950 text-amber-300 ${iconHoverClass}`}
            >
              <LayoutDashboard className="size-5" strokeWidth={2.5} aria-hidden />
              <span className="sr-only">{officeTitle}</span>
            </Link>
          ) : null}
          {showUserDrop ? <UserDropMenu /> : null}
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
          <button
            type="button"
            data-nav-item="login"
            ref={(node) => {
              itemRefs.current.login = node;
            }}
            title={dictionary.nav.loginArea}
            aria-expanded={openGroup === "login"}
            aria-haspopup="menu"
            onClick={() => {
              setOpenGroup(openGroup === "login" ? null : "login");
              setOfficeOpen(false);
            }}
            className={`inline-flex size-12 shrink-0 flex-col items-center justify-center rounded-xl border-4 bg-zinc-950 text-amber-300 ${iconHoverClass}`}
          >
            <LogIn className="size-5" strokeWidth={2.5} aria-hidden />
            <span className="sr-only">{dictionary.nav.loginArea}</span>
          </button>
          {openGroup === "login" ? (
            <NavSubmenu anchor={itemRefs.current.login ?? null} label={dictionary.nav.loginArea}>
              {loginItems.map((item) => (
                <li key={`nav-${item.href}`} role="none">
                  <Link
                    role="menuitem"
                    href={item.href}
                    onClick={() => setOpenGroup(null)}
                    className="block min-h-12 rounded-lg px-3 py-2 text-sm font-black text-amber-300 hover:bg-amber-300 hover:text-zinc-950"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </NavSubmenu>
          ) : null}
        </div>
      </div>

      {menuOpen && menuPeek ? (
        <div id="site-menu" className="relative z-[90] overflow-visible border-t-4 border-zinc-950 bg-white">
          <nav aria-label="Primary" className="mx-auto max-w-5xl overflow-visible px-1 py-1">
            <ul className="flex w-full flex-nowrap items-stretch gap-0.5 overflow-visible">
              {pathname.startsWith("/staff/super") ? null : (
                <li className="min-w-0 flex-1">
                  <Link
                    href="/"
                    title={dictionary.nav.home}
                    className={`flex h-full min-h-12 w-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border-2 px-0.5 py-1 ${iconHoverClass} ${
                      pathname === "/"
                        ? "bg-zinc-950 text-amber-300"
                        : "bg-amber-300 text-zinc-950 hover:bg-zinc-950 hover:text-amber-300"
                    }`}
                  >
                    <Home className="size-4" strokeWidth={2.5} aria-hidden />
                    <span className="w-full truncate text-center text-[9px] font-black leading-tight sm:text-[10px]">
                      {dictionary.nav.home}
                    </span>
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
                  <li key={group.id} className="min-w-0 flex-1">
                    <button
                      type="button"
                      data-nav-item={group.id}
                      ref={(node) => {
                        itemRefs.current[group.id] = node;
                      }}
                      title={group.label}
                      aria-expanded={expanded}
                      aria-haspopup="menu"
                      onClick={() => {
                        setOpenGroup(expanded ? null : group.id);
                        setOfficeOpen(false);
                      }}
                      className={`flex h-full min-h-12 w-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border-2 px-0.5 py-1 ${iconHoverClass} ${
                        expanded || active
                          ? "bg-zinc-950 text-amber-300"
                          : "bg-amber-300 text-zinc-950 hover:bg-zinc-950 hover:text-amber-300"
                      }`}
                    >
                      <span className="flex items-center gap-0.5">
                        <GroupIcon className="size-4" strokeWidth={2.5} aria-hidden />
                        <ChevronDown
                          className={`mh-icon-chevron size-3 transition ${expanded ? "rotate-180" : ""}`}
                          strokeWidth={2.5}
                          aria-hidden
                        />
                      </span>
                      <span className="w-full truncate text-center text-[9px] font-black leading-tight sm:text-[10px]">
                        {group.label}
                      </span>
                    </button>
                    {expanded ? (
                      <NavSubmenu anchor={itemRefs.current[group.id] ?? null} label={group.label}>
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
                      </NavSubmenu>
                    ) : null}
                  </li>
                );
              })}
              <li className="flex min-w-0 shrink-0 items-center">
                <LanguageSwitcher compact />
              </li>
            </ul>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
