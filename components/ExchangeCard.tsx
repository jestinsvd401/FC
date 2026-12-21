"use client";

import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from "react";
import { ArrowLeftRight, Banknote } from "lucide-react";
import { ErrorState } from "@/components/ui/ErrorState";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { Locale } from "@/types/i18n";
import { iconHoverClass } from "@/lib/icon-hover";
import {
  DEFAULT_AMOUNT,
  DEFAULT_FROM_CURRENCY,
  DEFAULT_QUOTE_CURRENCY,
  DEFAULT_TO_CURRENCY,
  DISPLAY_TIMEZONE,
  EXCHANGE_CURRENCIES,
  EXCHANGE_REFRESH_MS,
  FRANKFURTER_URL,
  OPEN_ER_URL,
  convertAmount,
  displayCurrencyCode,
  formatMoney,
  formatRate,
  isExchangeCode,
  mergeFrankfurterRates,
  parseFrankfurterLatest,
  parseOpenErLatest,
  rateForQuote,
  type ExchangeCode,
  type ExchangeSnapshot,
  type FrankfurterLatest,
  type OpenErLatest,
} from "@/lib/exchange";
import { formatClock } from "@/lib/weather";

type Status = "loading" | "ready" | "error";
type LoadMode = "replace" | "refresh";

async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { cache: "no-store", signal });
  if (!response.ok) throw new Error(`${url} ${response.status}`);
  return response.json();
}

async function loadSnapshot(signal?: AbortSignal): Promise<ExchangeSnapshot> {
  const [openErOutcome, frankOutcome] = await Promise.allSettled([
    fetchJson(OPEN_ER_URL, signal),
    fetchJson(FRANKFURTER_URL, signal),
  ]);
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  if (openErOutcome.status === "rejected") throw openErOutcome.reason;
  const parsed = parseOpenErLatest(openErOutcome.value as OpenErLatest);
  if (!parsed) throw new Error("Incomplete Open ER payload");
  if (frankOutcome.status !== "fulfilled") return parsed;
  const frankParsed = parseFrankfurterLatest(frankOutcome.value as FrankfurterLatest);
  return frankParsed ? mergeFrankfurterRates(parsed, frankParsed) : parsed;
}

export function ExchangeCard() {
  const { dictionary, locale } = useLanguage();
  const copy = dictionary.home;
  const [status, setStatus] = useState<Status>("loading");
  const [snapshot, setSnapshot] = useState<ExchangeSnapshot | null>(null);
  const [fetchedAt, setFetchedAt] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [amountText, setAmountText] = useState(String(DEFAULT_AMOUNT));
  const [fromCode, setFromCode] = useState<ExchangeCode>(DEFAULT_FROM_CURRENCY);
  const [toCode, setToCode] = useState<ExchangeCode>(DEFAULT_TO_CURRENCY);
  const [quoteCode, setQuoteCode] = useState<ExchangeCode>(DEFAULT_QUOTE_CURRENCY);

  const load = useCallback((mode: LoadMode, signal?: AbortSignal) => {
    if (mode === "replace") {
      setStatus("loading");
      setRefreshing(false);
      setSnapshot(null);
      setFetchedAt(null);
    } else {
      setRefreshing(true);
    }
    void loadSnapshot(signal)
      .then((next) => {
        if (signal?.aborted) return;
        setSnapshot(next);
        setFetchedAt(new Date());
        setRefreshing(false);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setRefreshing(false);
        setStatus("error");
        if (mode === "replace") {
          setSnapshot(null);
          setFetchedAt(null);
        }
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load("replace", controller.signal);
    const timer = window.setInterval(() => {
      load("refresh");
    }, EXCHANGE_REFRESH_MS);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [load]);

  const amount = Number(amountText.replace(",", "."));
  const converted =
    snapshot && Number.isFinite(amount)
      ? convertAmount(amount, fromCode, toCode, snapshot.rates)
      : null;
  const showSkeleton = status === "loading" && !snapshot;
  const sourceClock = snapshot?.sourceUpdatedAt
    ? formatClock(snapshot.sourceUpdatedAt, DISPLAY_TIMEZONE, locale)
    : null;
  const fetchedClock = fetchedAt ? formatClock(fetchedAt, DISPLAY_TIMEZONE, locale) : null;
  const busy = status === "loading" || refreshing;
  const dailyRates = useMemo(() => {
    if (!snapshot) return [];
    return EXCHANGE_CURRENCIES.filter((item) => item.code !== quoteCode)
      .map((item) => {
        const rate = rateForQuote(quoteCode, item.code, snapshot.rates);
        if (rate === null) return null;
        return { code: item.code, label: item.label, name: item.names[locale], rate };
      })
      .filter((item): item is { code: ExchangeCode; label: string; name: string; rate: number } => item !== null);
  }, [locale, quoteCode, snapshot]);

  function onCurrencyChange(
    setter: (code: ExchangeCode) => void,
    event: ChangeEvent<HTMLSelectElement>,
  ) {
    if (isExchangeCode(event.target.value)) setter(event.target.value);
  }

  function swapCurrencies() {
    setFromCode(toCode);
    setToCode(fromCode);
  }

  return (
    <section aria-label={copy.exchangeTitle} data-testid="exchange-card" className="min-w-0">
      <article
        className={`group rounded-2xl border-4 bg-emerald-800 p-4 text-white shadow-[4px_4px_0_#09090b] ${iconHoverClass}`}
        aria-busy={busy}
      >
        <header className="mb-4 flex items-center gap-3">
          <span
            className={`flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 bg-white text-emerald-800 ${iconHoverClass}`}
          >
            <Banknote className="size-8" strokeWidth={2.5} aria-hidden />
          </span>
          <div className="min-w-0 text-left">
            <h2 className="text-xl font-black leading-tight">{copy.exchangeTitle}</h2>
            <p className="mt-1 text-sm font-semibold leading-snug opacity-95">{copy.exchangeHint}</p>
            <p className="mt-1 text-xs font-bold leading-snug text-emerald-100">{copy.exchangeCoverage}</p>
          </div>
        </header>

        {status === "error" ? (
          <div className="mb-4">
            <ErrorState
              message={copy.exchangeError}
              onRetry={() => load(snapshot ? "refresh" : "replace")}
              retryLabel={copy.exchangeRetry}
            />
          </div>
        ) : null}

        {showSkeleton ? (
          <div className="space-y-3" data-testid="exchange-loading">
            <span className="sr-only">{copy.exchangeLoading}</span>
            <div className="min-h-[5.5rem] animate-pulse rounded-2xl border-2 border-white/40 bg-emerald-700/80" />
            <div className="min-h-[8rem] animate-pulse rounded-2xl border-2 border-white/40 bg-emerald-700/80" />
          </div>
        ) : snapshot ? (
          <>
            <div className="space-y-3">
              <label className="block">
                <span className="mb-2 block text-sm font-black">{copy.exchangeAmount}</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={amountText}
                  onChange={(event) => setAmountText(event.target.value)}
                  data-testid="exchange-amount"
                  aria-label={copy.exchangeAmount}
                  className={`min-h-12 w-full rounded-xl border-4 bg-white px-3 text-base font-black text-zinc-950 ${iconHoverClass}`}
                />
              </label>
              <div className="flex flex-col gap-2 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-end">
                <CurrencySelect
                  label={copy.exchangeFrom}
                  value={fromCode}
                  testId="exchange-from"
                  onChange={(event) => onCurrencyChange(setFromCode, event)}
                  locale={locale}
                />
                <button
                  type="button"
                  onClick={swapCurrencies}
                  data-testid="exchange-swap"
                  aria-label={copy.exchangeSwap}
                  className={`mx-auto flex size-12 shrink-0 items-center justify-center rounded-xl border-4 bg-white text-emerald-800 sm:mx-0 sm:mb-0.5 ${iconHoverClass}`}
                >
                  <ArrowLeftRight className="size-5" strokeWidth={2.5} aria-hidden />
                </button>
                <CurrencySelect
                  label={copy.exchangeTo}
                  value={toCode}
                  testId="exchange-to"
                  onChange={(event) => onCurrencyChange(setToCode, event)}
                  locale={locale}
                />
              </div>
              <p
                className="min-h-12 rounded-2xl border-2 border-white/70 bg-emerald-950/40 px-3 py-3 text-2xl font-black leading-tight"
                data-testid="exchange-result"
              >
                <span className="block text-sm font-bold uppercase tracking-wide opacity-95">
                  {copy.exchangeResult}
                </span>
                {converted === null ? "—" : `${formatMoney(converted, locale)} ${displayCurrencyCode(toCode)}`}
              </p>
            </div>

            <div className="mt-4" data-testid="exchange-rates">
              <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
                <h3 className="text-sm font-black">{copy.exchangeRatesTitle}</h3>
                <label className="flex min-w-0 items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wide">{copy.exchangeQuote}</span>
                  <select
                    value={quoteCode}
                    onChange={(event) => onCurrencyChange(setQuoteCode, event)}
                    data-testid="exchange-quote"
                    aria-label={copy.exchangeQuote}
                    className={`min-h-12 rounded-xl border-4 bg-white px-2 text-sm font-black text-zinc-950 ${iconHoverClass}`}
                  >
                    {EXCHANGE_CURRENCIES.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <ul className="max-h-72 space-y-1 overflow-y-auto overscroll-contain rounded-2xl border-2 border-white/70 bg-emerald-950/40 p-3">
                {dailyRates.map((item) => (
                  <li
                    key={item.code}
                    className="flex min-h-11 items-center justify-between gap-2 text-sm font-bold"
                  >
                    <span className="min-w-0 truncate">
                      1 {displayCurrencyCode(quoteCode)} → {item.label}
                    </span>
                    <span className="shrink-0 font-black">{formatRate(item.rate, locale)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : null}

        <div className="mt-3 space-y-1 text-xs font-bold uppercase tracking-wide text-emerald-100">
          {refreshing && snapshot ? (
            <p data-testid="exchange-refreshing">{copy.exchangeRefreshing}</p>
          ) : null}
          {sourceClock ? (
            <p data-testid="exchange-source-time">
              {copy.exchangeSourceTime}: {sourceClock}
            </p>
          ) : null}
          {fetchedClock ? (
            <p data-testid="exchange-fetched-time">
              {copy.exchangeFetchedTime}: {fetchedClock}
            </p>
          ) : null}
        </div>
      </article>
    </section>
  );
}

function CurrencySelect({
  label,
  value,
  testId,
  onChange,
  locale,
}: {
  label: string;
  value: ExchangeCode;
  testId: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  locale: Locale;
}) {
  return (
    <label className="min-w-0">
      <span className="mb-2 block text-sm font-black">{label}</span>
      <select
        value={value}
        onChange={onChange}
        data-testid={testId}
        aria-label={label}
        className={`min-h-12 w-full min-w-0 rounded-xl border-4 bg-white px-2 text-sm font-black text-zinc-950 ${iconHoverClass}`}
      >
        {EXCHANGE_CURRENCIES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.label} · {item.names[locale]}
          </option>
        ))}
      </select>
    </label>
  );
}
