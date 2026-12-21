/**
 * Live exchange rates with NTD (ISO TWD) as the main currency.
 *
 * Open ER API (required, no key) publishes TWD and VND, which ECB does not:
 *   Latest: https://open.er-api.com/v6/latest/USD
 *   Docs:   https://www.exchangerate-api.com/docs/free
 *
 * Frankfurter / ECB (optional overlay, no key) supplies majors when available:
 *   Latest: https://api.frankfurter.dev/v1/latest?base=USD&symbols=IDR,THB,PHP,EUR,JPY,CNY,SGD,HKD,MYR,KRW,GBP
 *   Docs:   https://frankfurter.dev/
 *
 * Both feeds are USD-based. TWD/VND always come from Open ER. ECB codes are
 * overwritten with Frankfurter values when that request succeeds. Cross-rates
 * (e.g. NTD → IDR) use the shared USD base — rates are never invented.
 */

import type { Locale } from "@/types/i18n";
import { DISPLAY_TIMEZONE } from "@/lib/weather";

export const OPEN_ER_BASE_URL = "https://open.er-api.com/v6/latest";
export const OPEN_ER_DOCS_URL = "https://www.exchangerate-api.com/docs/free";
export const OPEN_ER_BASE_CODE = "USD";

export const FRANKFURTER_BASE_URL = "https://api.frankfurter.dev/v1/latest";
export const FRANKFURTER_DOCS_URL = "https://frankfurter.dev/";
export const FRANKFURTER_BASE_CODE = "USD";

export const EXCHANGE_REFRESH_MS = 60 * 60 * 1000;
export const DEFAULT_FROM_CURRENCY = "TWD";
export const DEFAULT_TO_CURRENCY = "USD";
export const DEFAULT_QUOTE_CURRENCY = "TWD";
export const DEFAULT_AMOUNT = 1000;

/** Display label for TWD. ISO code stays TWD. */
export const TWD_DISPLAY_CODE = "NTD";

export const CORE_EXCHANGE_CODES = ["TWD", "USD", "IDR", "THB", "PHP", "VND"] as const;
export const EXTRA_EXCHANGE_CODES = ["EUR", "JPY", "CNY", "SGD", "HKD", "MYR", "KRW", "GBP"] as const;
export const EXCHANGE_CODES = [...CORE_EXCHANGE_CODES, ...EXTRA_EXCHANGE_CODES] as const;

/** ECB/Frankfurter overlay set — no TWD or VND. */
export const FRANKFURTER_OVERLAY_CODES = [
  "USD",
  "IDR",
  "THB",
  "PHP",
  "EUR",
  "JPY",
  "CNY",
  "SGD",
  "HKD",
  "MYR",
  "KRW",
  "GBP",
] as const;

export const FRANKFURTER_CORE_CODES = ["USD", "IDR", "THB", "PHP"] as const;

export type ExchangeCode = (typeof EXCHANGE_CODES)[number];

export type ExchangeCurrency = {
  code: ExchangeCode;
  label: string;
  names: Record<Locale, string>;
};

function names(en: string, localized: Partial<Record<Locale, string>> = {}): Record<Locale, string> {
  return {
    en,
    "zh-TW": localized["zh-TW"] ?? en,
    id: localized.id ?? en,
    vi: localized.vi ?? en,
    tl: localized.tl ?? en,
    th: localized.th ?? en,
  };
}

function currency(
  code: ExchangeCode,
  en: string,
  localized: Partial<Record<Locale, string>> = {},
  label: string = code,
): ExchangeCurrency {
  return { code, label, names: names(en, localized) };
}

export const EXCHANGE_CURRENCIES: ExchangeCurrency[] = [
  currency(
    "TWD",
    "New Taiwan Dollar",
    {
      "zh-TW": "新台幣",
      id: "Dolar Taiwan",
      vi: "Đô la Đài Loan",
      tl: "Dolyar ng Taiwan",
      th: "ดอลลาร์ไต้หวัน",
    },
    TWD_DISPLAY_CODE,
  ),
  currency("USD", "US Dollar", {
    "zh-TW": "美元",
    id: "Dolar AS",
    vi: "Đô la Mỹ",
    tl: "Dolyar ng Estados Unidos",
    th: "ดอลลาร์สหรัฐ",
  }),
  currency("IDR", "Indonesian Rupiah", {
    "zh-TW": "印尼盾",
    id: "Rupiah Indonesia",
    vi: "Rupiah Indonesia",
    tl: "Rupiah ng Indonesia",
    th: "รูเปียห์อินโดนีเซีย",
  }),
  currency("THB", "Thai Baht", {
    "zh-TW": "泰銖",
    id: "Baht Thailand",
    vi: "Baht Thái",
    tl: "Baht ng Thailand",
    th: "บาทไทย",
  }),
  currency("PHP", "Philippine Peso", {
    "zh-TW": "菲律賓披索",
    id: "Peso Filipina",
    vi: "Peso Philippines",
    tl: "Piso ng Pilipinas",
    th: "เปโซฟิลิปปินส์",
  }),
  currency("VND", "Vietnamese Dong", {
    "zh-TW": "越南盾",
    id: "Dong Vietnam",
    vi: "Đồng Việt Nam",
    tl: "Dong ng Vietnam",
    th: "ดองเวียดนาม",
  }),
  currency("EUR", "Euro", { "zh-TW": "歐元", vi: "Euro", th: "ยูโร" }),
  currency("JPY", "Japanese Yen", {
    "zh-TW": "日圓",
    id: "Yen Jepang",
    vi: "Yên Nhật",
    tl: "Yen ng Hapon",
    th: "เยนญี่ปุ่น",
  }),
  currency("CNY", "Chinese Yuan", {
    "zh-TW": "人民幣",
    id: "Yuan Tiongkok",
    vi: "Nhân dân tệ",
    tl: "Yuan ng Tsina",
    th: "หยวนจีน",
  }),
  currency("SGD", "Singapore Dollar", {
    "zh-TW": "新加坡幣",
    id: "Dolar Singapura",
    vi: "Đô la Singapore",
    tl: "Dolyar ng Singapore",
    th: "ดอลลาร์สิงคโปร์",
  }),
  currency("HKD", "Hong Kong Dollar", {
    "zh-TW": "港幣",
    id: "Dolar Hong Kong",
    vi: "Đô la Hồng Kông",
    tl: "Dolyar ng Hong Kong",
    th: "ดอลลาร์ฮ่องกง",
  }),
  currency("MYR", "Malaysian Ringgit", {
    "zh-TW": "馬幣",
    id: "Ringgit Malaysia",
    vi: "Ringgit Malaysia",
    tl: "Ringgit ng Malaysia",
    th: "ริงกิตมาเลเซีย",
  }),
  currency("KRW", "South Korean Won", {
    "zh-TW": "韓元",
    id: "Won Korea Selatan",
    vi: "Won Hàn Quốc",
    tl: "Won ng Timog Korea",
    th: "วอนเกาหลีใต้",
  }),
  currency("GBP", "British Pound", {
    "zh-TW": "英鎊",
    id: "Pound Inggris",
    vi: "Bảng Anh",
    tl: "Pound ng Britanya",
    th: "ปอนด์อังกฤษ",
  }),
];

const CURRENCY_BY_CODE = new Map(EXCHANGE_CURRENCIES.map((item) => [item.code, item]));

export function isExchangeCode(value: string): value is ExchangeCode {
  return CURRENCY_BY_CODE.has(value as ExchangeCode);
}

export function getExchangeCurrency(code: string): ExchangeCurrency {
  return CURRENCY_BY_CODE.get(code as ExchangeCode) ?? CURRENCY_BY_CODE.get(DEFAULT_FROM_CURRENCY)!;
}

export function displayCurrencyCode(code: string): string {
  return getExchangeCurrency(code).label;
}

export function buildOpenErUrl(base: string = OPEN_ER_BASE_CODE): string {
  return `${OPEN_ER_BASE_URL}/${encodeURIComponent(base)}`;
}

export const OPEN_ER_URL = buildOpenErUrl();

export function buildFrankfurterUrl(base: string = FRANKFURTER_BASE_CODE): string {
  const url = new URL(FRANKFURTER_BASE_URL);
  url.searchParams.set("base", base);
  url.searchParams.set("symbols", FRANKFURTER_OVERLAY_CODES.filter((code) => code !== base).join(","));
  return url.toString();
}

export const FRANKFURTER_URL = buildFrankfurterUrl();

export type OpenErLatest = {
  result?: string;
  provider?: string;
  documentation?: string;
  base_code?: string;
  time_last_update_unix?: number;
  time_last_update_utc?: string;
  rates?: Record<string, number>;
};

export type FrankfurterLatest = {
  amount?: number;
  base?: string;
  date?: string;
  rates?: Record<string, number>;
};

export type ExchangeSnapshot = {
  base: string;
  rates: Record<string, number>;
  sourceDate: string | null;
  sourceUpdatedAt: Date | null;
  provider: string;
  frankfurterDate: string | null;
};

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** ECB `date` is a calendar day (YYYY-MM-DD), not a clock time. */
export function dateFromFrankfurterDate(date: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function parseOpenErLatest(payload: OpenErLatest): ExchangeSnapshot | null {
  if (payload.result !== "success") return null;
  if (!payload.base_code || !payload.rates) return null;
  const unix = finiteNumber(payload.time_last_update_unix);
  if (unix === null) return null;
  const rates: Record<string, number> = { ...payload.rates };
  rates[payload.base_code] = finiteNumber(rates[payload.base_code]) ?? 1;
  for (const code of CORE_EXCHANGE_CODES) {
    if (finiteNumber(rates[code]) === null) return null;
  }
  return {
    base: payload.base_code,
    rates,
    sourceDate: payload.time_last_update_utc ?? null,
    sourceUpdatedAt: new Date(unix * 1000),
    provider: OPEN_ER_DOCS_URL,
    frankfurterDate: null,
  };
}

export function parseFrankfurterLatest(payload: FrankfurterLatest): ExchangeSnapshot | null {
  if (!payload.base || !payload.rates || !payload.date) return null;
  const rates: Record<string, number> = { ...payload.rates };
  rates[payload.base] = finiteNumber(rates[payload.base]) ?? 1;
  for (const code of FRANKFURTER_CORE_CODES) {
    if (finiteNumber(rates[code]) === null) return null;
  }
  return {
    base: payload.base,
    rates,
    sourceDate: payload.date,
    sourceUpdatedAt: dateFromFrankfurterDate(payload.date),
    provider: FRANKFURTER_DOCS_URL,
    frankfurterDate: payload.date,
  };
}

/** Overlay ECB majors onto an Open ER snapshot. Never replace TWD or VND. */
export function mergeFrankfurterRates(
  openEr: ExchangeSnapshot,
  frankfurter: ExchangeSnapshot,
): ExchangeSnapshot {
  const rates = { ...openEr.rates };
  for (const code of FRANKFURTER_OVERLAY_CODES) {
    const value = finiteNumber(frankfurter.rates[code]);
    if (value !== null) rates[code] = value;
  }
  const twd = finiteNumber(openEr.rates.TWD);
  const vnd = finiteNumber(openEr.rates.VND);
  if (twd !== null) rates.TWD = twd;
  if (vnd !== null) rates.VND = vnd;
  return {
    ...openEr,
    rates,
    frankfurterDate: frankfurter.sourceDate ?? frankfurter.frankfurterDate,
  };
}

export function convertAmount(
  amount: number,
  from: string,
  to: string,
  rates: Record<string, number>,
): number | null {
  if (!Number.isFinite(amount)) return null;
  const fromRate = finiteNumber(rates[from]);
  const toRate = finiteNumber(rates[to]);
  if (fromRate === null || toRate === null || fromRate === 0) return null;
  return amount * (toRate / fromRate);
}

export function rateForQuote(quote: string, code: string, rates: Record<string, number>): number | null {
  return convertAmount(1, quote, code, rates);
}

export function formatRate(value: number, locale = "en"): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  const digits =
    abs >= 100 ? { min: 2, max: 2 } : abs >= 1 ? { min: 2, max: 4 } : { min: 4, max: 6 };
  return new Intl.NumberFormat(locale === "zh-TW" ? "zh-TW" : locale, {
    minimumFractionDigits: digits.min,
    maximumFractionDigits: digits.max,
  }).format(value);
}

export function formatMoney(value: number, locale = "en"): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  const digits = abs >= 100 ? 2 : abs >= 1 ? 2 : 4;
  return new Intl.NumberFormat(locale === "zh-TW" ? "zh-TW" : locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatSourceDate(dateStr: string, locale = "en"): string {
  const date = dateFromFrankfurterDate(dateStr);
  if (!date) return dateStr;
  return new Intl.DateTimeFormat(locale === "zh-TW" ? "zh-TW" : locale, {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export { DISPLAY_TIMEZONE };
