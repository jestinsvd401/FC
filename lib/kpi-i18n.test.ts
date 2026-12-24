import assert from "node:assert/strict";
import { test } from "node:test";
import { getDictionary } from "@/dictionaries";
import { LOCALES } from "@/types/i18n";

test("every locale has home and Super Admin KPI copy", () => {
  for (const locale of LOCALES) {
    const dictionary = getDictionary(locale);
    assert.ok(dictionary.home.kpiUsers);
    assert.ok(dictionary.home.kpiSelfcheck);
    assert.ok(dictionary.home.kpiAnnouncements);
    assert.ok(dictionary.home.kpiLive);
    assert.ok(dictionary.super.kpiPending);
    assert.ok(dictionary.super.kpiMostUsedLanguage);
    assert.ok(dictionary.super.kpiLanguageChart);
    assert.ok(dictionary.super.kpiWeatherChart);
    assert.ok(dictionary.super.kpiCaseChart);
    assert.ok(dictionary.super.kpiDownloadCsv);
  }
  assert.notEqual(getDictionary("en").home.kpiUsers, getDictionary("zh-TW").home.kpiUsers);
  assert.notEqual(getDictionary("en").super.kpiPending, getDictionary("id").super.kpiPending);
  assert.notEqual(getDictionary("en").super.kpiDownloadCsv, getDictionary("vi").super.kpiDownloadCsv);
  assert.notEqual(getDictionary("en").home.kpiSelfcheck, getDictionary("tl").home.kpiSelfcheck);
  assert.notEqual(getDictionary("en").super.kpiMostUsedLanguage, getDictionary("th").super.kpiMostUsedLanguage);
});
