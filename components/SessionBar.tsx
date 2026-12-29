"use client";

import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useAuthSession } from "@/components/providers/AuthSessionProvider";
import { officeInterfaceTitle } from "@/lib/office-nav";

export function SessionBar() {
  const { dictionary } = useLanguage();
  const pathname = usePathname();
  const { user } = useAuthSession();

  if (!user) return null;

  const title = officeInterfaceTitle(user.role, pathname, dictionary);
  const who = user.displayName || user.email;

  return (
    <div className="border-b-4 border-zinc-950 bg-emerald-800 px-2 py-1.5 text-white">
      <div className="mx-auto flex max-w-5xl min-w-0 flex-col items-center justify-center gap-0.5 text-center sm:flex-row sm:gap-3">
        <p className="text-base font-black leading-tight sm:text-lg">{title}</p>
        <p className="max-w-full truncate text-xs font-bold leading-tight sm:text-sm">
          {dictionary.nav.signedInAs} {who}
        </p>
      </div>
    </div>
  );
}
