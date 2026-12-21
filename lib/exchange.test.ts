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
  FRANKFURTER_CORE_CODES,
  FRANKFURTER_DOCS_URL,
  FRANKFURTER_OVERLAY_CODES,
  FRANKFURTER_URL,
  OPEN_ER_BASE_CODE,
  OPEN_ER_BASE_URL,
  OPEN_ER_DOCS_URL,
  OPEN_ER_URL,
  TWD_DISPLAY_CODE,
  buildFrankfurterUrl,
  buildOpenErUrl,
  convertAmount,
  dateFromFrankfurterDate,
  displayCurrencyCode,
  formatMoney,
  formatRate,
  formatSourceDate,
  getExchangeCurrency,
  isExchangeCode,
  mergeFrankfurterRates,
  parseFrankfurterLatest,
  parseOpenErLatest,
  rateForQuote,
} from "./exchange";

const openErRates = {
  TWD: 33.112752,
  VND: 26056.814955,
  IDR: 18425.547983,
  THB: 34.239261,
  PHP: 64.153012,
  EUR: 0.936057,
  JPY: 161.649079,
  CNY: 6.708389,
  SGD: 1.302168,
  HKD: 7.835264,
  MYR: 4.185931,
  KRW: 1342.236277,
  GBP: 0.782327,
};

const frankfurterRates = {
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

test("Open ER URL is the documented no-key latest endpoint", () => {
  assert.equal(OPEN_ER_BASE_URL, "https://open.er-api.com/v6/latest");
  assert.equal(OPEN_ER_BASE_CODE, "USD");
  assert.equal(OPEN_ER_DOCS_URL, "https://www.exchangerate-api.com/docs/free");
  assert.equal(OPEN_ER_URL, "https://open.er-api.com/v6/latest/USD");
  assert.equal(buildOpenErUrl("TWD"), "https://open.er-api.com/v6/latest/TWD");
});

test("Frankfurter URL stays documented for ECB overlay", () => {
  assert.equal(FRANKFURTER_BASE_URL, "https://api.frankfurter.dev/v1/latest");
  assert.equal(FRANKFURTER_BASE_CODE, "USD");
  assert.equal(FRANKFURTER_DOCS_URL, "https://frankfurter.dev/");
  const url = new URL(FRANKFURTER_URL);
  assert.equal(url.origin, "https://api.frankfurter.dev");
  assert.equal(url.pathname, "/v1/latest");
  assert.equal(url.searchParams.get("base"), "USD");
  assert.match(url.searchParams.get("symbols") ?? "", /IDR/);
  assert.equal(url.searchParams.get("symbols")?.includes("TWD"), false);
  assert.equal(url.searchParams.get("symbols")?.includes("VND"), false);
  assert.equal(buildFrankfurterUrl("EUR").includes("base=EUR"), true);
});

test("catalog leads with TWD/NTD and includes VND plus majors", () => {
  assert.deepEqual([...CORE_EXCHANGE_CODES], ["TWD", "USD", "IDR", "THB", "PHP", "VND"]);
  assert.equal(EXCHANGE_CODES[0], "TWD");
  assert.ok(EXCHANGE_CODES.includes("VND"));
  assert.ok(EXCHANGE_CODES.includes("EUR"));
  assert.ok(isExchangeCode("TWD"));
  assert.equal(isExchangeCode("NTD"), false);
  assert.equal(isExchangeCode("XXX"), false);
  assert.equal(displayCurrencyCode("TWD"), TWD_DISPLAY_CODE);
  assert.equal(displayCurrencyCode("USD"), "USD");
  assert.equal(getExchangeCurrency("TWD").label, "NTD");
  assert.equal(getExchangeCurrency("TWD").names["zh-TW"], "新台幣");
  assert.equal(getExchangeCurrency("VND").names.vi, "Đồng Việt Nam");
  assert.equal(EXCHANGE_CURRENCIES.length, EXCHANGE_CODES.length);
  assert.deepEqual([...FRANKFURTER_CORE_CODES], ["USD", "IDR", "THB", "PHP"]);
  assert.ok(!(FRANKFURTER_OVERLAY_CODES as readonly string[]).includes("TWD"));
});

test("hourly refresh is 1 hour, not 15 minutes", () => {
  assert.equal(EXCHANGE_REFRESH_MS, 60 * 60 * 1000);
  assert.notEqual(EXCHANGE_REFRESH_MS, 15 * 60 * 1000);
});

test("defaults are 1000 NTD to USD with NTD quote", () => {
  assert.equal(DEFAULT_FROM_CURRENCY, "TWD");
  assert.equal(DEFAULT_TO_CURRENCY, "USD");
  assert.equal(DEFAULT_QUOTE_CURRENCY, "TWD");
  assert.equal(DEFAULT_AMOUNT, 1000);
});

test("parseOpenErLatest requires TWD and VND and reads the unix update time", () => {
  const parsed = parseOpenErLatest({
    result: "success",
    base_code: "USD",
    time_last_update_unix: 1797811351,
    time_last_update_utc: "Mon, 21 Dec 2026 00:02:31 +0000",
    rates: openErRates,
  });
  assert.ok(parsed);
  assert.equal(parsed.base, "USD");
  assert.equal(parsed.rates.USD, 1);
  assert.equal(parsed.rates.TWD, 33.112752);
  assert.equal(parsed.rates.VND, 26056.814955);
  assert.equal(parsed.sourceUpdatedAt?.toISOString(), "2026-12-21T00:02:31.000Z");
  assert.equal(parsed.frankfurterDate, null);
  assert.equal(parseOpenErLatest({ result: "error", base_code: "USD", rates: openErRates }), null);
  assert.equal(
    parseOpenErLatest({
      result: "success",
      base_code: "USD",
      time_last_update_unix: 1797811351,
      rates: { TWD: 33.1 },
    }),
    null,
  );
});

test("parseFrankfurterLatest still reads ECB date and does not require TWD", () => {
  const parsed = parseFrankfurterLatest({
    amount: 1,
    base: "USD",
    date: "2026-12-18",
    rates: frankfurterRates,
  });
  assert.ok(parsed);
  assert.equal(parsed.rates.USD, 1);
  assert.equal(parsed.rates.IDR, 18420);
  assert.equal(parsed.sourceDate, "2026-12-18");
  assert.equal(parsed.sourceUpdatedAt?.toISOString(), "2026-12-18T00:00:00.000Z");
  assert.equal(formatSourceDate("2026-12-18", "en"), "Dec 18, 2026");
  assert.equal(dateFromFrankfurterDate("nope"), null);
  assert.equal(parseFrankfurterLatest({ base: "USD", rates: frankfurterRates }), null);
});

test("merge overlays ECB majors without replacing TWD or VND", () => {
  const openEr = parseOpenErLatest({
    result: "success",
    base_code: "USD",
    time_last_update_unix: 1797811351,
    time_last_update_utc: "Mon, 21 Dec 2026 00:02:31 +0000",
    rates: openErRates,
  });
  const frankfurter = parseFrankfurterLatest({
    base: "USD",
    date: "2026-12-18",
    rates: { ...frankfurterRates, TWD: 99, VND: 1 },
  });
  assert.ok(openEr);
  assert.ok(frankfurter);
  const merged = mergeFrankfurterRates(openEr, frankfurter);
  assert.equal(merged.rates.TWD, 33.112752);
  assert.equal(merged.rates.VND, 26056.814955);
  assert.equal(merged.rates.IDR, 18420);
  assert.equal(merged.rates.THB, 34.2);
  assert.equal(merged.frankfurterDate, "2026-12-18");
  assert.equal(merged.sourceUpdatedAt?.toISOString(), "2026-12-21T00:02:31.000Z");
});

test("convertAmount crosses NTD through the USD base", () => {
  const rates = { USD: 1, ...openErRates };
  const ntdToUsd = convertAmount(1000, "TWD", "USD", rates);
  assert.ok(ntdToUsd);
  assert.equal(Number(ntdToUsd.toFixed(4)), Number((1000 / 33.112752).toFixed(4)));
  const ntdToVnd = convertAmount(1000, "TWD", "VND", rates);
  assert.ok(ntdToVnd);
  assert.equal(Number(ntdToVnd.toFixed(2)), Number((1000 * (26056.814955 / 33.112752)).toFixed(2)));
  assert.equal(convertAmount(33.112752, "TWD", "USD", rates), 1);
  assert.equal(convertAmount(1, "USD", "MISSING", rates), null);
  assert.equal(rateForQuote("TWD", "USD", rates), 1 / 33.112752);
});

test("formatRate uses more digits for small quotes", () => {
  assert.equal(formatRate(781.538461, "en"), "781.54");
  assert.equal(formatRate(0.030769, "en"), "0.030769");
  assert.match(formatMoney(1842000, "en"), /1,842,000/);
});
