/**
 * Daily exchange rates via Frankfurter (ECB reference rates). No API key.
 *
 * URL: https://api.frankfurter.dev/v1/latest?base=USD&symbols=IDR,THB,PHP,EUR,JPY,CNY,SGD,HKD,MYR,KRW,GBP
 * Docs: https://frankfurter.dev/
 *
 * ECB does not publish TWD or VND, so those cannot appear without a second
 * provider. This card stays on frankfurter.dev only.
 */

import type { Locale } from "@/types/i18n";
import { DISPLAY_TIMEZONE } from "@/lib/weather";

export const FRANKFURTER_BASE_URL = "https://api.frankfurter.dev/v1/latest";
export const FRANKFURTER_DOCS_URL = "https://frankfurter.dev/";
export const FRANKFURTER_BASE_CODE = "USD";

export const EXCHANGE_REFRESH_MS = 60 * 60 * 1000;
export const DEFAULT_FROM_CURRENCY = "USD";
export const DEFAULT_TO_CURRENCY = "IDR";
export const DEFAULT_QUOTE_CURRENCY = "USD";
export const DEFAULT_AMOUNT = 100;

export const CORE_EXCHANGE_CODES = ["USD", "IDR", "THB", "PHP"] as const;
export const EXTRA_EXCHANGE_CODES = ["EUR", "JPY", "CNY", "SGD", "HKD", "MYR", "KRW", "GBP"] as const;
export const EXCHANGE_CODES = [...CORE_EXCHANGE_CODES, ...EXTRA_EXCHANGE_CODES] as const;

export type ExchangeCode = (typeof EXCHANGE_CODES)[number];

export type ExchangeCurrency = {
  code: ExchangeCode;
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

export const EXCHANGE_CURRENCIES: ExchangeCurrency[] = [
  {
    code: "USD",
    names: names("US Dollar", {
      "zh-TW": "美元",
      id: "Dolar AS",
      vi: "Đô la Mỹ",
      tl: "Dolyar ng Estados Unidos",
      th: "ดอลลาร์สหรัฐ",
    }),
  },
  {
    code: "IDR",
    names: names("Indonesian Rupiah", {
      "zh-TW": "印尼盾",
      id: "Rupiah Indonesia",
      vi: "Rupiah Indonesia",
      tl: "Rupiah ng Indonesia",
      th: "รูเปียห์อินโดนีเซีย",
    }),
  },
  {
    code: "THB",
    names: names("Thai Baht", {
      "zh-TW": "泰銖",
      id: "Baht Thailand",
      vi: "Baht Thái",
      tl: "Baht ng Thailand",
      th: "บาทไทย",
    }),
  },
  {
    code: "PHP",
    names: names("Philippine Peso", {
      "zh-TW": "菲律賓披索",
      id: "Peso Filipina",
      vi: "Peso Philippines",
      tl: "Piso ng Pilipinas",
      th: "เปโซฟิลิปปินส์",
    }),
  },
  {
    code: "EUR",
    names: names("Euro", { "zh-TW": "歐元", vi: "Euro", th: "ยูโร" }),
  },
  {
    code: "JPY",
    names: names("Japanese Yen", {
      "zh-TW": "日圓",
      id: "Yen Jepang",
      vi: "Yên Nhật",
      tl: "Yen ng Hapon",
      th: "เยนญี่ปุ่น",
    }),
  },
  {
    code: "CNY",
    names: names("Chinese Yuan", {
      "zh-TW": "人民幣",
      id: "Yuan Tiongkok",
      vi: "Nhân dân tệ",
      tl: "Yuan ng Tsina",
      th: "หยวนจีน",
    }),
  },
  {
    code: "SGD",
    names: names("Singapore Dollar", {
      "zh-TW": "新加坡幣",
      id: "Dolar Singapura",
      vi: "Đô la Singapore",
      tl: "Dolyar ng Singapore",
      th: "ดอลลาร์สิงคโปร์",
    }),
  },
  {
    code: "HKD",
    names: names("Hong Kong Dollar", {
      "zh-TW": "港幣",
      id: "Dolar Hong Kong",
      vi: "Đô la Hồng Kông",
      tl: "Dolyar ng Hong Kong",
      th: "ดอลลาร์ฮ่องกง",
    }),
  },
  {
    code: "MYR",
    names: names("Malaysian Ringgit", {
      "zh-TW": "馬幣",
      id: "Ringgit Malaysia",
      vi: "Ringgit Malaysia",
      tl: "Ringgit ng Malaysia",
      th: "ริงกิตมาเลเซีย",
    }),
  },
  {
    code: "KRW",
    names: names("South Korean Won", {
      "zh-TW": "韓元",
      id: "Won Korea Selatan",
      vi: "Won Hàn Quốc",
      tl: "Won ng Timog Korea",
      th: "วอนเกาหลีใต้",
    }),
  },
  {
    code: "GBP",
    names: names("British Pound", {
      "zh-TW": "英鎊",
      id: "Pound Inggris",
      vi: "Bảng Anh",
      tl: "Pound ng Britanya",
      th: "ปอนด์อังกฤษ",
    }),
  },
];

const CURRENCY_BY_CODE = new Map(EXCHANGE_CURRENCIES.map((item) => [item.code, item]));

export function isExchangeCode(value: string): value is ExchangeCode {
  return CURRENCY_BY_CODE.has(value as ExchangeCode);
}

export function getExchangeCurrency(code: string): ExchangeCurrency {
  return CURRENCY_BY_CODE.get(code as ExchangeCode) ?? CURRENCY_BY_CODE.get(DEFAULT_FROM_CURRENCY)!;
}

export function buildFrankfurterUrl(base: string = FRANKFURTER_BASE_CODE): string {
  const url = new URL(FRANKFURTER_BASE_URL);
  url.searchParams.set("base", base);
  const symbols = EXCHANGE_CODES.filter((code) => code !== base);
  url.searchParams.set("symbols", symbols.join(","));
  return url.toString();
}

export const FRANKFURTER_URL = buildFrankfurterUrl();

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

export function parseFrankfurterLatest(payload: FrankfurterLatest): ExchangeSnapshot | null {
  if (!payload.base || !payload.rates || !payload.date) return null;
  const rates: Record<string, number> = { ...payload.rates };
  rates[payload.base] = finiteNumber(rates[payload.base]) ?? 1;
  for (const code of CORE_EXCHANGE_CODES) {
    if (finiteNumber(rates[code]) === null) return null;
  }
  return {
    base: payload.base,
    rates,
    sourceDate: payload.date,
    sourceUpdatedAt: dateFromFrankfurterDate(payload.date),
    provider: FRANKFURTER_DOCS_URL,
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
