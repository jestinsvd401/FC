import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CORE_EXCHANGE_CODES,
  DEFAULT_AMOUNT,
  DEFAULT_FROM_CURRENCY,
  DEFAULT_QUOTE_CURRENCY,
  DEFAULT_TO_CURRENCY,
  EXCHANGE_CODES,
  EXCHANGE_CURRENCIES,
  EXCHANGE_REFRESH_MS,
  FRANKFURTER_BASE_CODE,
  FRANKFURTER_BASE_URL,
  FRANKFURTER_DOCS_URL,
  FRANKFURTER_URL,
  buildFrankfurterUrl,
  convertAmount,
  dateFromFrankfurterDate,
  formatMoney,
  formatRate,
  formatSourceDate,
  getExchangeCurrency,
  isExchangeCode,
  parseFrankfurterLatest,
  rateForQuote,
} from "./exchange";

const sampleRates = {
  IDR: 18420,
  THB: 34.2,
  PHP: 64.144,
  EUR: 0.93423,
  JPY: 161.5,
  CNY: 6.7038,
  SGD: 1.3017,
  HKD: 7.8352,
  MYR: 4.186,
  KRW: 1345.05,
  GBP: 0.78146,
};

test("Frankfurter URL is the documented no-key latest endpoint", () => {
  assert.equal(FRANKFURTER_BASE_URL, "https://api.frankfurter.dev/v1/latest");
  assert.equal(FRANKFURTER_BASE_CODE, "USD");
  assert.equal(FRANKFURTER_DOCS_URL, "https://frankfurter.dev/");
  const url = new URL(FRANKFURTER_URL);
  assert.equal(url.origin, "https://api.frankfurter.dev");
  assert.equal(url.pathname, "/v1/latest");
  assert.equal(url.searchParams.get("base"), "USD");
  assert.match(url.searchParams.get("symbols") ?? "", /IDR/);
  assert.match(url.searchParams.get("symbols") ?? "", /THB/);
  assert.match(url.searchParams.get("symbols") ?? "", /PHP/);
  assert.equal(url.searchParams.get("symbols")?.includes("USD"), false);
  assert.equal(buildFrankfurterUrl("EUR").includes("base=EUR"), true);
});

test("catalog covers USD IDR THB PHP plus extra majors Frankfurter publishes", () => {
  assert.deepEqual([...CORE_EXCHANGE_CODES], ["USD", "IDR", "THB", "PHP"]);
  assert.ok(EXCHANGE_CODES.includes("EUR"));
  assert.ok(EXCHANGE_CODES.includes("JPY"));
  assert.ok(EXCHANGE_CODES.includes("MYR"));
  assert.equal(isExchangeCode("TWD"), false);
  assert.equal(isExchangeCode("VND"), false);
  assert.equal(EXCHANGE_CURRENCIES.length, EXCHANGE_CODES.length);
  assert.ok(isExchangeCode("USD"));
  assert.equal(isExchangeCode("XXX"), false);
  assert.equal(getExchangeCurrency("IDR").names.id, "Rupiah Indonesia");
});

test("hourly refresh is 1 hour, not 15 minutes", () => {
  assert.equal(EXCHANGE_REFRESH_MS, 60 * 60 * 1000);
  assert.notEqual(EXCHANGE_REFRESH_MS, 15 * 60 * 1000);
});

test("defaults are 100 USD to IDR", () => {
  assert.equal(DEFAULT_FROM_CURRENCY, "USD");
  assert.equal(DEFAULT_TO_CURRENCY, "IDR");
  assert.equal(DEFAULT_QUOTE_CURRENCY, "USD");
  assert.equal(DEFAULT_AMOUNT, 100);
});

test("parseFrankfurterLatest reads ECB date and requires core currencies", () => {
  const parsed = parseFrankfurterLatest({
    amount: 1,
    base: "USD",
    date: "2026-12-18",
    rates: sampleRates,
  });
  assert.ok(parsed);
  assert.equal(parsed.base, "USD");
  assert.equal(parsed.rates.USD, 1);
  assert.equal(parsed.rates.IDR, 18420);
  assert.equal(parsed.sourceDate, "2026-12-18");
  assert.ok(parsed.sourceUpdatedAt);
  assert.equal(parsed.sourceUpdatedAt.toISOString(), "2026-12-18T00:00:00.000Z");
  assert.equal(formatSourceDate("2026-12-18", "en"), "Dec 18, 2026");
  assert.equal(dateFromFrankfurterDate("nope"), null);
  assert.equal(parseFrankfurterLatest({ base: "USD", rates: sampleRates }), null);
  assert.equal(
    parseFrankfurterLatest({
      base: "USD",
      date: "2026-12-18",
      rates: { THB: 34.2 },
    }),
    null,
  );
});

test("convertAmount crosses rates through the USD base", () => {
  const rates = { USD: 1, ...sampleRates };
  assert.equal(convertAmount(100, "USD", "IDR", rates), 1_842_000);
  assert.equal(convertAmount(18420, "IDR", "USD", rates), 1);
  const usdToThb = convertAmount(1, "USD", "THB", rates);
  assert.equal(usdToThb, 34.2);
  assert.equal(convertAmount(1, "USD", "MISSING", rates), null);
  assert.equal(rateForQuote("THB", "USD", rates), 1 / 34.2);
});

test("formatRate uses more digits for small quotes", () => {
  assert.equal(formatRate(781.538461, "en"), "781.54");
  assert.equal(formatRate(0.030769, "en"), "0.030769");
  assert.match(formatMoney(1842000, "en"), /1,842,000/);
});
