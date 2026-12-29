"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, LayoutDashboard, User } from "lucide-react";
import { NavSubmenu } from "@/components/NavSubmenu";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useAuthSession } from "@/components/providers/AuthSessionProvider";
import { iconHoverClass } from "@/lib/icon-hover";
import { loginOptions } from "@/lib/login-options";
import { backOfficeLabel, backOfficePath } from "@/lib/office-nav";

export function UserDropMenu() {
  const { dictionary } = useLanguage();
  const { user } = useAuthSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [openPath, setOpenPath] = useState(pathname);
  const items = loginOptions(dictionary);
  const officeHref = user ? backOfficePath(user.role, user.staffStatus) : null;
  const officeName = user ? backOfficeLabel(user.role, dictionary) : null;

  if (openPath !== pathname) {
    setOpenPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      const node = event.target as HTMLElement | null;
      if (node?.closest("[data-user-drop]") || node?.closest("[data-nav-submenu]")) return;
      setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <div className="relative" data-user-drop="">
      <button
        type="button"
        ref={setAnchor}
        data-nav-item="user"
        data-testid="user-drop-menu"
        title={user ? dictionary.nav.backToOffice : dictionary.staff.userAccount}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex size-12 shrink-0 flex-col items-center justify-center rounded-xl border-4 bg-zinc-950 text-amber-300 ${iconHoverClass}`}
      >
        <span className="flex items-center gap-0.5">
          <User className="size-5" strokeWidth={2.5} aria-hidden />
          <ChevronDown
            className={`mh-icon-chevron size-3 transition ${open ? "rotate-180" : ""}`}
            strokeWidth={2.5}
            aria-hidden
          />
        </span>
        <span className="sr-only">
          {user ? dictionary.nav.backToOffice : dictionary.staff.userAccount}
        </span>
      </button>
      {open && anchor ? (
        <NavSubmenu
          anchor={anchor}
          label={user ? dictionary.nav.backToOffice : dictionary.staff.userAccount}
        >
          {officeHref && officeName ? (
            <li role="none">
              <Link
                role="menuitem"
                href={officeHref}
                data-testid="user-drop-office"
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center gap-2 rounded-lg bg-amber-300 px-3 py-2 text-sm font-black text-zinc-950 hover:bg-white"
              >
                <LayoutDashboard className="size-5 shrink-0" strokeWidth={2.5} aria-hidden />
                <span className="min-w-0">
                  <span className="block leading-tight">{dictionary.nav.backToOffice}</span>
                  <span className="block text-xs font-bold leading-tight">{officeName}</span>
                </span>
              </Link>
            </li>
          ) : null}
          {items.map((item) => (
            <li key={`user-${item.href}`} role="none">
              <Link
                role="menuitem"
                href={item.href}
                onClick={() => setOpen(false)}
                className="block min-h-12 rounded-lg px-3 py-2 text-sm font-black text-amber-300 hover:bg-amber-300 hover:text-zinc-950"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </NavSubmenu>
      ) : null}
    </div>
  );
}
