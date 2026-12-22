"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { CloudSun, Droplets, Thermometer, Wind } from "lucide-react";
import { KpiCopyButton } from "@/components/KpiCopyButton";
import { LiveKpiCard } from "@/components/LiveKpiCard";
import { ErrorState } from "@/components/ui/ErrorState";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";
import {
  DEFAULT_WEATHER_PLACE_ID,
  DISPLAY_TIMEZONE,
  WEATHER_COUNTRY_ORDER,
  WEATHER_REFRESH_MS,
  buildOpenMeteoUrl,
  formatClock,
  formatObservedClock,
  formatWeatherValue,
  getWeatherPlace,
  parseCurrentWeather,
  placesForCountry,
  type CurrentWeather,
  type OpenMeteoForecast,
  type WeatherCountry,
} from "@/lib/weather";

type Status = "loading" | "ready" | "error";
type LoadMode = "replace" | "refresh";

export function WeatherCard() {
  const { dictionary, locale } = useLanguage();
  const copy = dictionary.home;
  const [placeId, setPlaceId] = useState(DEFAULT_WEATHER_PLACE_ID);
  const [status, setStatus] = useState<Status>("loading");
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [fetchedAt, setFetchedAt] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const placeIdRef = useRef(placeId);
  placeIdRef.current = placeId;
  const place = getWeatherPlace(placeId);
  const countryLabels: Record<WeatherCountry, string> = {
    TW: copy.weatherCountryTaiwan,
    VN: copy.weatherCountryVietnam,
    ID: copy.weatherCountryIndonesia,
    TH: copy.weatherCountryThailand,
    PH: copy.weatherCountryPhilippines,
  };

  const load = useCallback((nextPlaceId: string, mode: LoadMode, signal?: AbortSignal) => {
    const nextPlace = getWeatherPlace(nextPlaceId);
    if (mode === "replace") {
      setStatus("loading");
      setRefreshing(false);
      setWeather(null);
      setFetchedAt(null);
    } else {
      setRefreshing(true);
    }
    void fetch(buildOpenMeteoUrl(nextPlace), { cache: "no-store", signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Open-Meteo ${response.status}`);
        return response.json();
      })
      .then((payload: unknown) => {
        if (signal?.aborted || placeIdRef.current !== nextPlaceId) return;
        const parsed = parseCurrentWeather(payload as OpenMeteoForecast, nextPlace.timezone);
        if (!parsed) throw new Error("Incomplete Open-Meteo payload");
        setWeather(parsed);
        setFetchedAt(new Date());
        setRefreshing(false);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        if (placeIdRef.current !== nextPlaceId) return;
        setRefreshing(false);
        setStatus("error");
        if (mode === "replace") {
          setWeather(null);
          setFetchedAt(null);
        }
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(placeId, "replace", controller.signal);
    const timer = window.setInterval(() => {
      load(placeId, "refresh");
    }, WEATHER_REFRESH_MS);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [load, placeId]);

  function onPlaceChange(event: ChangeEvent<HTMLSelectElement>) {
    setPlaceId(event.target.value);
  }

  const showSkeleton = status === "loading" && !weather;
  const sourceClock = weather
    ? formatObservedClock(weather.observedAt, weather.timezone || place.timezone, locale)
    : null;
  const fetchedClock = fetchedAt ? formatClock(fetchedAt, DISPLAY_TIMEZONE, locale) : null;
  const busy = status === "loading" || refreshing;

  return (
    <LiveKpiCard
      tone="weather"
      testId="weather-card"
      icon={CloudSun}
      title={copy.weatherTitle}
      hint={copy.weatherHint}
      busy={busy}
      data-place-id={place.id}
      footer={
        <>
          {refreshing && weather ? (
            <p data-testid="weather-refreshing">{copy.weatherRefreshing}</p>
          ) : null}
          <p>
            {place.names[locale]} · {place.timezone}
          </p>
          {sourceClock ? (
            <p data-testid="weather-source-time">
              {copy.weatherSourceTime}: {sourceClock}
            </p>
          ) : null}
          {fetchedClock ? (
            <p data-testid="weather-fetched-time">
              {copy.weatherFetchedTime}: {fetchedClock}
            </p>
          ) : null}
        </>
      }
    >
      <label className="mb-4 block">
        <span className="mb-2 block text-sm font-black">{copy.weatherLocation}</span>
        <select
          value={placeId}
          onChange={onPlaceChange}
          data-testid="weather-location"
          aria-label={copy.weatherLocation}
          className={`min-h-12 w-full rounded-xl border-4 bg-white px-3 text-base font-black text-zinc-950 ${iconHoverClass}`}
        >
          {WEATHER_COUNTRY_ORDER.map((country) => (
            <optgroup key={country} label={countryLabels[country]}>
              {placesForCountry(country).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.names[locale]}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      {status === "error" ? (
        <div className="mb-4">
          <ErrorState
            message={copy.weatherError}
            onRetry={() => load(placeId, weather ? "refresh" : "replace")}
            retryLabel={copy.weatherRetry}
          />
        </div>
      ) : null}

      {showSkeleton ? (
        <div className="grid grid-cols-2 gap-3" data-testid="weather-loading">
          <span className="sr-only">{copy.weatherLoading}</span>
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="min-h-[5.5rem] animate-pulse rounded-2xl border-2 border-white/40 bg-sky-700/80"
            />
          ))}
        </div>
      ) : weather ? (
        <div className="grid grid-cols-2 gap-3">
          <Metric
            icon={Thermometer}
            label={copy.temperature}
            value={formatWeatherValue(weather.temperature, weather.temperatureUnit)}
            copyLabel={dictionary.common.copy}
            copiedLabel={dictionary.common.copied}
            testId="weather-copy-temperature"
          />
          <Metric
            icon={Droplets}
            label={copy.humidity}
            value={formatWeatherValue(weather.humidity, weather.humidityUnit, 0)}
            copyLabel={dictionary.common.copy}
            copiedLabel={dictionary.common.copied}
            testId="weather-copy-humidity"
          />
          <Metric
            icon={Thermometer}
            label={copy.feelsLike}
            value={formatWeatherValue(weather.apparentTemperature, weather.apparentUnit)}
            copyLabel={dictionary.common.copy}
            copiedLabel={dictionary.common.copied}
            testId="weather-copy-feels-like"
          />
          <Metric
            icon={Wind}
            label={copy.wind}
            value={formatWeatherValue(weather.windSpeed, weather.windUnit)}
            copyLabel={dictionary.common.copy}
            copiedLabel={dictionary.common.copied}
            testId="weather-copy-wind"
          />
        </div>
      ) : null}
    </LiveKpiCard>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  copyLabel,
  copiedLabel,
  testId,
}: {
  icon: typeof Thermometer;
  label: string;
  value: string;
  copyLabel: string;
  copiedLabel: string;
  testId: string;
}) {
  return (
    <KpiCopyButton
      text={value}
      label={`${copyLabel} ${label}`}
      copiedLabel={copiedLabel}
      testId={testId}
      className="min-h-[5.5rem] rounded-2xl border-2 border-white/70 bg-sky-950/40 px-3 py-3 text-left"
    >
      <span className="mh-kpi-label flex items-center gap-2 pr-7 text-sm font-bold leading-snug opacity-95">
        <Icon className="size-5 shrink-0" strokeWidth={2.5} aria-hidden />
        {label}
      </span>
      <span className="mh-kpi-value mt-1 text-2xl font-black leading-tight">{value}</span>
    </KpiCopyButton>
  );
}
