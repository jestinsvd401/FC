"use client";

import { useEffect, useState } from "react";
import { Bell, Download, Globe, HeartPulse, MessageCircle, UserPlus, Users } from "lucide-react";
import { StatKpiCard } from "@/components/StatKpiCard";
import { KpiBarChart, KpiLineChart, KpiPieChart } from "@/components/staff/KpiCharts";
import { ErrorState } from "@/components/ui/ErrorState";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";
import { formatKpiNumber, kpiXlsxFilename, type SuperKpiStats } from "@/lib/kpi-model";
import { LOCALE_LABELS, type Locale } from "@/types/i18n";

function fetchSuperStats() {
  return fetch("/api/super/stats", { cache: "no-store" }).then((response) => {
    if (!response.ok) throw new Error("super-stats");
    return response.json() as Promise<SuperKpiStats>;
  });
}

function localeLabel(code: string | null, fallback: string) {
  if (!code) return fallback;
  return LOCALE_LABELS[code as Locale] ?? code;
}

function shortLocale(code: string) {
  if (code === "zh-TW") return "ZH";
  return code.toUpperCase();
}

export function SuperKpiDashboard() {
  const { dictionary, locale } = useLanguage();
  const home = dictionary.home;
  const copy = dictionary.super;
  const [stats, setStats] = useState<SuperKpiStats | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    void fetchSuperStats()
      .then(setStats)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  function retry() {
    setLoading(true);
    setError(false);
    void fetchSuperStats()
      .then(setStats)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }

  async function downloadExcel() {
    setDownloading(true);
    try {
      const response = await fetch("/api/super/stats/csv", { cache: "no-store" });
      if (!response.ok) throw new Error("xlsx");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const header = response.headers.get("Content-Disposition");
      const match = header?.match(/filename="([^"]+)"/);
      link.href = url;
      link.download = match?.[1] || kpiXlsxFilename();
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError(true);
    } finally {
      setDownloading(false);
    }
  }

  if (loading) return <CardSkeleton />;
  if (error || !stats) {
    return <ErrorState message={copy.kpiError} onRetry={retry} retryLabel={copy.kpiRetry} />;
  }

  const live = home.kpiLive;
  const caseLabels: Record<string, string> = {
    COUNSELOR: dictionary.visit.counselor,
    MEDICAL: dictionary.visit.medical,
    LEGAL: dictionary.visit.legal,
  };

  return (
    <section className="space-y-4" data-testid="super-kpi-dashboard">
      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 [&>*]:h-full [&>*]:min-w-0">
        <StatKpiCard
          tone="pending"
          icon={UserPlus}
          title={copy.kpiPending}
          hint={copy.kpiPendingHint}
          value={formatKpiNumber(stats.pendingApprovals, locale)}
          footer={live}
          testId="super-kpi-pending"
        />
        <StatKpiCard
          tone="language"
          icon={Globe}
          title={copy.kpiMostUsedLanguage}
          hint={copy.kpiMostUsedLanguageHint}
          value={localeLabel(stats.mostUsedLanguage, copy.kpiNone)}
          extra={
            stats.mostUsedLanguage
              ? formatKpiNumber(stats.mostUsedLanguageUsers, locale)
              : undefined
          }
          footer={live}
          testId="super-kpi-language"
        />
        <StatKpiCard
          tone="users"
          icon={Users}
          title={home.kpiUsers}
          hint={home.kpiUsersHint}
          value={formatKpiNumber(stats.totalUsers, locale)}
          footer={live}
          testId="super-kpi-users"
        />
        <StatKpiCard
          tone="selfcheck"
          icon={HeartPulse}
          title={home.kpiSelfcheck}
          hint={home.kpiSelfcheckHint}
          value={formatKpiNumber(stats.selfcheckUsers, locale)}
          footer={live}
          testId="super-kpi-selfcheck"
        />
        <StatKpiCard
          tone="announcements"
          icon={Bell}
          title={home.kpiAnnouncements}
          hint={home.kpiAnnouncementsHint}
          value={formatKpiNumber(stats.announcements, locale)}
          footer={live}
          testId="super-kpi-announcements"
        />
        <StatKpiCard
          tone="chats"
          icon={MessageCircle}
          title={copy.kpiActiveChats}
          hint={copy.kpiActiveChatsHint}
          value={formatKpiNumber(stats.activeChats, locale)}
          footer={live}
          testId="super-kpi-chats"
        />
      </div>

      <KpiBarChart
        title={copy.kpiLanguageChart}
        hint={copy.kpiLanguageChartHint}
        emptyLabel={copy.kpiNoData}
        testId="super-chart-language"
        items={stats.languageUsers.map((row) => ({
          label: shortLocale(row.language),
          value: row.users,
        }))}
      />
      <KpiLineChart
        title={copy.kpiWeatherChart}
        hint={copy.kpiWeatherChartHint}
        emptyLabel={copy.kpiNoData}
        minLabel={copy.kpiMin}
        meanLabel={copy.kpiMean}
        maxLabel={copy.kpiMax}
        testId="super-chart-weather"
        points={stats.weather.map((day) => ({
          label: day.date,
          min: day.min,
          mean: day.mean,
          max: day.max,
        }))}
      />
      <KpiPieChart
        title={copy.kpiCaseChart}
        hint={copy.kpiCaseChartHint}
        emptyLabel={copy.kpiNoData}
        testId="super-chart-cases"
        items={stats.caseTypes.map((row) => ({
          label: caseLabels[row.kind] ?? row.kind,
          value: row.count,
          color:
            row.kind === "MEDICAL" ? "#075985" : row.kind === "LEGAL" ? "#9f1239" : "#065f46",
        }))}
      />

      <button
        type="button"
        onClick={() => void downloadExcel()}
        disabled={downloading}
        data-testid="super-csv-download"
        className={`flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl border-4 border-zinc-950 bg-amber-300 px-4 text-lg font-black text-zinc-950 shadow-[4px_4px_0_#09090b] disabled:opacity-70 ${iconHoverClass}`}
      >
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl border-2 bg-white text-zinc-950 ${iconHoverClass}`}>
          <Download className="size-5" strokeWidth={2.5} aria-hidden />
        </span>
        {copy.kpiDownloadCsv}
      </button>
      <p className="text-sm font-semibold leading-snug">{copy.kpiDownloadHint}</p>
    </section>
  );
}
