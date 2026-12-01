"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Home, X } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { isVisitIntent, intentFromPath } from "@/lib/visit-intents";
import { iconHoverClass } from "@/lib/icon-hover";
import { isLocale } from "@/lib/staff-roles";

function FlowChromeInner() {
  const { dictionary } = useLanguage();
  const pathname = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const langParam = params.get("lang");
  const language = isLocale(langParam) ? langParam : null;
  const intentParam = params.get("intent");
  const pathIntent = intentFromPath(pathname);
  const intent = isVisitIntent(intentParam) ? intentParam : pathIntent;

  let backHref = "/";
  if (pathname.startsWith("/visit") && language) {
    backHref = `/visit?intent=${encodeURIComponent(intentParam && isVisitIntent(intentParam) ? intentParam : "chat")}`;
  } else if (pathname.startsWith("/visit")) {
    backHref = "/";
  } else if (intent) {
    const visit = `/visit?intent=${encodeURIComponent(intent)}`;
    backHref = language ? `${visit}&lang=${encodeURIComponent(language)}` : visit;
  }

  function goBack() {
    if (pathname.startsWith("/visit") && language) {
      router.push(backHref);
      return;
    }
    if (intent) {
      router.push(backHref);
      return;
    }
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  }

  return (
    <FlowBar
      backHref={backHref}
      onBack={goBack}
      backLabel={dictionary.nav.back}
      closeLabel={dictionary.nav.close}
      homeLabel={dictionary.nav.home}
    />
  );
}

export function FlowChrome() {
  const pathname = usePathname();
  const { dictionary } = useLanguage();
  if (pathname === "/") return null;
  if (pathname.startsWith("/staff") || pathname.startsWith("/admin")) return null;

  return (
    <Suspense
      fallback={
        <FlowBar
          backHref="/"
          backLabel={dictionary.nav.back}
          closeLabel={dictionary.nav.close}
          homeLabel={dictionary.nav.home}
        />
      }
    >
      <FlowChromeInner />
    </Suspense>
  );
}

function FlowBar({
  backHref,
  onBack,
  backLabel,
  closeLabel,
  homeLabel,
}: {
  backHref: string;
  onBack?: () => void;
  backLabel: string;
  closeLabel: string;
  homeLabel: string;
}) {
  return (
    <nav aria-label={backLabel} className="border-b-4 border-zinc-950 bg-white">
      <div className="mx-auto grid max-w-5xl grid-cols-3 gap-2 px-2 py-2 sm:px-4">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className={`inline-flex min-h-12 items-center justify-center gap-1 rounded-xl border-4 bg-amber-300 px-2 text-sm font-black text-zinc-950 hover:bg-zinc-950 hover:text-amber-300 ${iconHoverClass}`}
          >
            <ArrowLeft className="size-5 shrink-0" strokeWidth={2.5} aria-hidden />
            {backLabel}
          </button>
        ) : (
          <Link
            href={backHref}
            className={`inline-flex min-h-12 items-center justify-center gap-1 rounded-xl border-4 bg-amber-300 px-2 text-sm font-black text-zinc-950 hover:bg-zinc-950 hover:text-amber-300 ${iconHoverClass}`}
          >
            <ArrowLeft className="size-5 shrink-0" strokeWidth={2.5} aria-hidden />
            {backLabel}
          </Link>
        )}
        <Link
          href="/"
            className={`inline-flex min-h-12 items-center justify-center gap-1 rounded-xl border-4 bg-zinc-200 px-2 text-sm font-black text-zinc-950 hover:bg-zinc-950 hover:text-amber-300 ${iconHoverClass}`}
        >
          <X className="size-5 shrink-0" strokeWidth={2.5} aria-hidden />
          {closeLabel}
        </Link>
        <Link
          href="/"
          className={`inline-flex min-h-12 items-center justify-center gap-1 rounded-xl border-4 bg-zinc-950 px-2 text-sm font-black text-amber-300 hover:bg-amber-300 hover:text-zinc-950 ${iconHoverClass}`}
        >
          <Home className="size-5 shrink-0" strokeWidth={2.5} aria-hidden />
          {homeLabel}
        </Link>
      </div>
    </nav>
  );
}
