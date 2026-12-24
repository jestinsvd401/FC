"use client";

import { useEffect, useState } from "react";
import { Bell, HeartPulse, Users } from "lucide-react";
import { StatKpiCard } from "@/components/StatKpiCard";
import { ErrorState } from "@/components/ui/ErrorState";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { formatKpiNumber, type HomeKpiStats } from "@/lib/kpi-model";
import { formatClock } from "@/lib/weather";

type Status = "loading" | "ready" | "error";

function fetchHomeStats(signal?: AbortSignal) {
  return fetch("/api/home/stats", { cache: "no-store", signal }).then((response) => {
    if (!response.ok) throw new Error("home-stats");
    return response.json() as Promise<HomeKpiStats>;
  });
}

export function HomeKpiCards() {
  const { dictionary, locale } = useLanguage();
  const copy = dictionary.home;
  const [status, setStatus] = useState<Status>("loading");
  const [stats, setStats] = useState<HomeKpiStats | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetchHomeStats(controller.signal)
      .then((data) => {
        setStats(data);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setStatus("error");
      });
    return () => controller.abort();
  }, []);

  function retry() {
    setStatus("loading");
    void fetchHomeStats()
      .then((data) => {
        setStats(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }

  if (status === "error") {
    return <ErrorState message={copy.kpiError} onRetry={retry} retryLabel={copy.kpiRetry} />;
  }

  const busy = status === "loading";
  const footer = stats
    ? `${copy.kpiLive} · ${copy.kpiUpdated} ${formatClock(new Date(stats.fetchedAt), undefined, locale)}`
    : copy.kpiLoading;
  const dash = busy ? "…" : "0";

  return (
    <div
      className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3 [&>*]:h-full [&>*]:min-w-0"
      data-testid="home-kpi-cards"
    >
      <StatKpiCard
        tone="users"
        icon={Users}
        title={copy.kpiUsers}
        hint={copy.kpiUsersHint}
        value={busy || !stats ? dash : formatKpiNumber(stats.totalUsers, locale)}
        footer={footer}
        testId="home-kpi-users"
        busy={busy}
      />
      <StatKpiCard
        tone="selfcheck"
        icon={HeartPulse}
        title={copy.kpiSelfcheck}
        hint={copy.kpiSelfcheckHint}
        value={busy || !stats ? dash : formatKpiNumber(stats.selfcheckUsers, locale)}
        footer={footer}
        testId="home-kpi-selfcheck"
        busy={busy}
      />
      <StatKpiCard
        tone="announcements"
        icon={Bell}
        title={copy.kpiAnnouncements}
        hint={copy.kpiAnnouncementsHint}
        value={busy || !stats ? dash : formatKpiNumber(stats.announcements, locale)}
        footer={footer}
        testId="home-kpi-announcements"
        busy={busy}
      />
    </div>
  );
}
