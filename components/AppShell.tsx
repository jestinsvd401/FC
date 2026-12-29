"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { FlowChrome } from "@/components/FlowChrome";
import { Header } from "@/components/Header";
import { LineFloatButton } from "@/components/LineFloatButton";
import { SiteFooter } from "@/components/SiteFooter";
import { AuthSessionProvider } from "@/components/providers/AuthSessionProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { SpaceBackground } from "@/components/ui/space-background";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin") || pathname.startsWith("/staff");
  const isHome = pathname === "/";
  const isSuper = pathname.startsWith("/staff/super");

  return (
    <LanguageProvider>
      <AuthSessionProvider>
        <div className="sticky top-0 z-[80] overflow-visible will-change-transform">
          <Header />
          <FlowChrome />
        </div>
        {isSuper ? (
          <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-zinc-950" aria-hidden>
            <SpaceBackground particleCount={450} particleColor="#e0f2fe" backgroundColor="#09090b" />
          </div>
        ) : null}
        <main
          className={
            isHome
              ? "w-full min-w-0 flex-1 overflow-x-clip pb-0"
              : `mx-auto w-full min-w-0 max-w-3xl flex-1 overflow-x-clip px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-4 sm:pt-4${
                  isAdmin ? "" : " pr-20 sm:pr-4"
                }${isSuper ? " relative z-10" : ""}`
          }
        >
          {children}
        </main>
        {isAdmin ? null : (
          <div className="pb-24">
            <SiteFooter className={isHome ? "mt-3" : "mt-8"} />
          </div>
        )}
        {isAdmin ? null : <BottomNav />}
        {isAdmin ? null : <LineFloatButton />}
      </AuthSessionProvider>
    </LanguageProvider>
  );
}
