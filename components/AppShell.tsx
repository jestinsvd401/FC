"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { FlowChrome } from "@/components/FlowChrome";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { LanguageProvider } from "@/components/providers/LanguageProvider";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin") || pathname.startsWith("/staff");

  return (
    <LanguageProvider>
      <div className="sticky top-0 z-[80] overflow-visible">
        <Header />
        <FlowChrome />
      </div>
      <main className="mx-auto w-full min-w-0 max-w-3xl flex-1 overflow-x-hidden px-3 pb-4 pt-4 sm:px-4 sm:pt-6">
        {children}
      </main>
      {isAdmin ? null : (
        <div className="pb-24">
          <SiteFooter />
        </div>
      )}
      {isAdmin ? null : <BottomNav />}
    </LanguageProvider>
  );
}
