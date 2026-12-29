"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

type SessionUser = {
  displayName: string;
  email: string;
  role: string;
};

function interfaceTitle(
  role: string,
  pathname: string,
  dictionary: ReturnType<typeof useLanguage>["dictionary"],
) {
  if (role === "SUPER_ADMIN") return dictionary.nav.interfaceSuper;
  if (role === "WORKER") return dictionary.nav.interfaceUser;
  if (pathname.startsWith("/admin")) return dictionary.nav.interfaceAdmin;
  return dictionary.nav.interfaceStaff;
}

export function SessionBar() {
  const { dictionary } = useLanguage();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    void fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { item?: SessionUser } | null) => {
        if (data?.item?.role) {
          setUser({
            displayName: data.item.displayName ?? "",
            email: data.item.email ?? "",
            role: data.item.role,
          });
        } else {
          setUser(null);
        }
      })
      .catch(() => setUser(null));
  }, [pathname]);

  if (!user) return null;

  const title = interfaceTitle(user.role, pathname, dictionary);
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
