"use client";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { Hospital, MapPin, PhoneCall } from "lucide-react";
import { KpiCopyButton } from "@/components/KpiCopyButton";
import { LiveKpiCard } from "@/components/LiveKpiCard";
import { ErrorState } from "@/components/ui/ErrorState";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";
import {
  DEFAULT_HEALTH_CITY_ID,
  DEFAULT_HEALTH_KIND,
  HEALTH_CITIES,
  HEALTH_KIND_ORDER,
  HEALTH_REFRESH_MS,
  buildHealthInstitutionsApiUrl,
  formatHealthShowing,
  getHealthCity,
  isHealthKind,
  type HealthInstitution,
  type HealthKind,
} from "@/lib/health-institutions";
import { DISPLAY_TIMEZONE, formatClock } from "@/lib/weather";

type Status = "loading" | "ready" | "error";
type LoadMode = "replace" | "refresh";

type ApiPayload = {
  items?: HealthInstitution[];
  total?: number;
  sourceUpdatedAt?: string | null;
  fetchedAt?: string | null;
};

export function HealthCentersCard() {
  const { dictionary, locale } = useLanguage();
  const copy = dictionary.home;
  const [cityId, setCityId] = useState(DEFAULT_HEALTH_CITY_ID);
  const [kind, setKind] = useState<HealthKind>(DEFAULT_HEALTH_KIND);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("loading");
  const [items, setItems] = useState<HealthInstitution[]>([]);
  const [total, setTotal] = useState(0);
  const [sourceUpdatedAt, setSourceUpdatedAt] = useState<Date | null>(null);
  const [fetchedAt, setFetchedAt] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const kindLabels: Record<HealthKind, string> = {
    center: copy.healthCentersKindCenter,
    hospital: copy.healthCentersKindHospital,
    clinic: copy.healthCentersKindClinic,
    all: copy.healthCentersKindAll,
  };

  const load = useCallback(
    (nextCity: string, nextKind: HealthKind, nextQuery: string, mode: LoadMode, signal?: AbortSignal) => {
      if (mode === "replace") {
        setStatus("loading");
        setRefreshing(false);
        setItems([]);
        setTotal(0);
        setSourceUpdatedAt(null);
        setFetchedAt(null);
      } else {
        setRefreshing(true);
      }
      const href = buildHealthInstitutionsApiUrl({
        cityId: nextCity,
        kind: nextKind,
        q: nextQuery,
      });
      void fetch(href, { cache: "no-store", signal })
        .then((response) => {
          if (!response.ok) throw new Error(`health-institutions ${response.status}`);
          return response.json() as Promise<ApiPayload>;
        })
        .then((payload) => {
          if (signal?.aborted) return;
          const nextItems = payload.items ?? [];
          setItems(nextItems);
          setTotal(payload.total ?? nextItems.length);
          setSourceUpdatedAt(payload.sourceUpdatedAt ? new Date(payload.sourceUpdatedAt) : null);
          setFetchedAt(new Date());
          setRefreshing(false);
          setStatus("ready");
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          setRefreshing(false);
          setStatus("error");
          if (mode === "replace") {
            setItems([]);
            setTotal(0);
            setSourceUpdatedAt(null);
            setFetchedAt(null);
          }
        });
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      load(cityId, kind, query, "replace", controller.signal);
    }, query ? 250 : 0);
    const weekly = window.setInterval(() => {
      load(cityId, kind, query, "refresh");
    }, HEALTH_REFRESH_MS);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      window.clearInterval(weekly);
    };
  }, [cityId, kind, load, query]);

  const showSkeleton = status === "loading" && items.length === 0;
  const sourceClock = sourceUpdatedAt ? formatClock(sourceUpdatedAt, DISPLAY_TIMEZONE, locale) : null;
  const fetchedClock = fetchedAt ? formatClock(fetchedAt, DISPLAY_TIMEZONE, locale) : null;
  const busy = status === "loading" || refreshing;
  const city = getHealthCity(cityId);

  return (
    <LiveKpiCard
      tone="health"
      testId="health-centers-card"
      icon={Hospital}
      title={copy.healthCentersTitle}
      hint={copy.healthCentersHint}
      extra={copy.healthCentersCoverage}
      busy={busy}
      data-city-id={city.id}
      data-kind={kind}
      footer={
        <>
          {refreshing && items.length ? (
            <p data-testid="health-centers-refreshing">{copy.healthCentersRefreshing}</p>
          ) : null}
          {sourceClock ? (
            <p data-testid="health-centers-source-time">
              {copy.healthCentersSourceTime}: {sourceClock}
            </p>
          ) : null}
          {fetchedClock ? (
            <p data-testid="health-centers-fetched-time">
              {copy.healthCentersFetchedTime}: {fetchedClock}
            </p>
          ) : null}
        </>
      }
    >
      <div className="grid gap-3">
        <label className="min-w-0">
          <span className="mb-2 block text-sm font-black">{copy.healthCentersCity}</span>
          <select
            value={cityId}
            onChange={(event: ChangeEvent<HTMLSelectElement>) => setCityId(event.target.value)}
            data-testid="health-centers-city"
            aria-label={copy.healthCentersCity}
            className={`min-h-12 w-full min-w-0 rounded-xl border-4 bg-white px-2 text-sm font-black text-zinc-950 ${iconHoverClass}`}
          >
            {HEALTH_CITIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.names[locale]}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0">
          <span className="mb-2 block text-sm font-black">{copy.healthCentersKind}</span>
          <select
            value={kind}
            onChange={(event: ChangeEvent<HTMLSelectElement>) => {
              if (isHealthKind(event.target.value)) setKind(event.target.value);
            }}
            data-testid="health-centers-kind"
            aria-label={copy.healthCentersKind}
            className={`min-h-12 w-full min-w-0 rounded-xl border-4 bg-white px-2 text-sm font-black text-zinc-950 ${iconHoverClass}`}
          >
            {HEALTH_KIND_ORDER.map((item) => (
              <option key={item} value={item}>
                {kindLabels[item]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="mt-3 block">
        <span className="mb-2 block text-sm font-black">{copy.healthCentersSearch}</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          data-testid="health-centers-search"
          aria-label={copy.healthCentersSearch}
          placeholder={copy.healthCentersSearch}
          className={`min-h-12 w-full rounded-xl border-4 bg-white px-3 text-base font-black text-zinc-950 ${iconHoverClass}`}
        />
      </label>

      {status === "error" ? (
        <div className="mt-4">
          <ErrorState
            message={copy.healthCentersError}
            onRetry={() => load(cityId, kind, query, items.length ? "refresh" : "replace")}
            retryLabel={copy.healthCentersRetry}
          />
        </div>
      ) : null}

      {showSkeleton ? (
        <div className="mt-4 space-y-2" data-testid="health-centers-loading">
          <span className="sr-only">{copy.healthCentersLoading}</span>
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="min-h-[4.5rem] animate-pulse rounded-2xl border-2 border-white/40 bg-rose-700/80"
            />
          ))}
        </div>
      ) : items.length ? (
        <div className="mt-4 min-h-0 flex-1" data-testid="health-centers-list">
          <p className="mb-2 text-xs font-black uppercase tracking-wide text-rose-100">
            {formatHealthShowing(copy.healthCentersShowing, items.length, total)}
          </p>
          <ul className="max-h-72 space-y-2 overflow-y-auto overscroll-contain">
            {items.map((item) => (
              <li
                key={item.id}
                className="rounded-2xl border-2 border-white/70 bg-rose-950/40 px-3 py-3"
                data-testid="health-centers-item"
              >
                <p className="mh-kpi-value text-sm font-black leading-snug">{item.name}</p>
                <p className="mh-kpi-label mt-1 text-xs font-bold leading-snug text-rose-100">
                  {item.address}
                </p>
                <p className="mh-kpi-label mt-1 text-xs font-bold uppercase tracking-wide text-rose-100">
                  {kindLabels[item.kind]}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <KpiCopyButton
                    layout="icon"
                    text={[item.name, item.address].filter(Boolean).join("\n")}
                    label={`${dictionary.common.copy} ${item.name}`}
                    copiedLabel={dictionary.common.copied}
                    testId="health-copy-item"
                    className={`min-h-12 min-w-12 rounded-xl border-4 bg-white px-3 text-rose-800 ${iconHoverClass}`}
                  />
                  {item.telHref ? (
                    <a
                      href={item.telHref}
                      className={`inline-flex min-h-12 min-w-12 items-center gap-1 rounded-xl border-4 bg-white px-3 text-sm font-black text-rose-800 ${iconHoverClass}`}
                    >
                      <PhoneCall className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />
                      {copy.healthCentersCall}
                    </a>
                  ) : null}
                  <a
                    href={item.mapsHref}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex min-h-12 min-w-12 items-center gap-1 rounded-xl border-4 bg-white px-3 text-sm font-black text-rose-800 ${iconHoverClass}`}
                  >
                    <MapPin className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />
                    {copy.healthCentersMap}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : status === "ready" ? (
        <p className="mt-4 text-sm font-bold" data-testid="health-centers-empty">
          {copy.healthCentersEmpty}
        </p>
      ) : null}
    </LiveKpiCard>
  );
}
