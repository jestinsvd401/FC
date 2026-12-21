"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { CloudSun, Droplets, Thermometer, Wind } from "lucide-react";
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
    <section aria-label={copy.weatherTitle} data-testid="weather-card" className="min-w-0">
      <article
        className={`group rounded-2xl border-4 bg-sky-800 p-4 text-white shadow-[4px_4px_0_#09090b] ${iconHoverClass}`}
        aria-busy={busy}
        data-place-id={place.id}
      >
        <header className="mb-4 flex items-center gap-3">
          <span
            className={`flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 bg-white text-sky-800 ${iconHoverClass}`}
          >
            <CloudSun className="size-8" strokeWidth={2.5} aria-hidden />
          </span>
          <div className="min-w-0 text-left">
            <h2 className="text-xl font-black leading-tight">{copy.weatherTitle}</h2>
            <p className="mt-1 text-sm font-semibold leading-snug opacity-95">{copy.weatherHint}</p>
          </div>
        </header>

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
            />
            <Metric
              icon={Droplets}
              label={copy.humidity}
              value={formatWeatherValue(weather.humidity, weather.humidityUnit, 0)}
            />
            <Metric
              icon={Thermometer}
              label={copy.feelsLike}
              value={formatWeatherValue(weather.apparentTemperature, weather.apparentUnit)}
            />
            <Metric
              icon={Wind}
              label={copy.wind}
              value={formatWeatherValue(weather.windSpeed, weather.windUnit)}
            />
          </div>
        ) : null}

        <div className="mt-3 space-y-1 text-xs font-bold uppercase tracking-wide text-sky-100">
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
        </div>
      </article>
    </section>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Thermometer;
  label: string;
  value: string;
}) {
  return (
    <div className="min-h-[5.5rem] rounded-2xl border-2 border-white/70 bg-sky-950/40 px-3 py-3">
      <p className="flex items-center gap-2 text-sm font-bold leading-snug opacity-95">
        <Icon className="size-5 shrink-0" strokeWidth={2.5} aria-hidden />
        {label}
      </p>
      <p className="mt-1 text-2xl font-black leading-tight">{value}</p>
    </div>
  );
}
