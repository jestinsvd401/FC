import assert from "node:assert/strict";
import { test } from "node:test";
import { csvEscape, csvTable } from "./csv";
import {
  countsByCaseType,
  countsByLanguage,
  formatKpiNumber,
  isAnonymousEmail,
  kpiXlsxFilename,
  languageCountsFromGroups,
  mostUsedLanguage,
  superStatsToCsv,
  superStatsToXlsx,
  type SuperKpiStats,
} from "./kpi-model";

test("anonymous helpdesk visitor emails are excluded from user totals", () => {
  assert.equal(isAnonymousEmail("anon.guest@helpdesk.local"), true);
  assert.equal(isAnonymousEmail("worker@example.com"), false);
  assert.equal(isAnonymousEmail("anon.not-helpdesk@example.com"), false);
});

test("language user bars cover every locale and pick the mode", () => {
  const counts = countsByLanguage(["id", "id", "vi", "en", "id"]);
  assert.deepEqual(
    counts.map((row) => row.language),
    ["en", "zh-TW", "id", "vi", "tl", "th"],
  );
  assert.equal(counts.find((row) => row.language === "id")?.users, 3);
  assert.equal(counts.find((row) => row.language === "th")?.users, 0);
  assert.deepEqual(mostUsedLanguage(counts), { language: "id", users: 3 });
  assert.deepEqual(mostUsedLanguage(countsByLanguage([])), { language: null, users: 0 });
});

test("language groupBy rows fill the same locale order", () => {
  const counts = languageCountsFromGroups([
    { languagePref: "vi", count: 4 },
    { languagePref: "en", count: 2 },
    { languagePref: "xx", count: 9 },
  ]);
  assert.equal(counts.find((row) => row.language === "vi")?.users, 4);
  assert.equal(counts.find((row) => row.language === "en")?.users, 2);
  assert.equal(
    counts.reduce((sum, row) => sum + row.users, 0),
    6,
  );
});

test("case type pie always includes counselor, medical, and legal", () => {
  const counts = countsByCaseType(["MEDICAL", "MEDICAL", "LEGAL"]);
  assert.deepEqual(counts, [
    { kind: "COUNSELOR", count: 0 },
    { kind: "MEDICAL", count: 2 },
    { kind: "LEGAL", count: 1 },
  ]);
});

const SAMPLE_STATS: SuperKpiStats = {
  totalUsers: 2,
  selfcheckUsers: 1,
  announcements: 3,
  fetchedAt: "2026-12-24T07:00:00.000Z",
  source: "catalog",
  pendingApprovals: 4,
  mostUsedLanguage: "id",
  mostUsedLanguageUsers: 8,
  activeChats: 5,
  languageUsers: [
    { language: "en", users: 1 },
    { language: "id", users: 8 },
  ],
  caseTypes: [
    { kind: "COUNSELOR", count: 2 },
    { kind: "MEDICAL", count: 1 },
    { kind: "LEGAL", count: 0 },
  ],
  weather: [{ date: "2026-12-24", min: 14, max: 20, mean: 17, unit: "°C" }],
};

test("CSV quotes commas and Super Admin table includes KPI, language, case, weather", () => {
  assert.equal(csvEscape("Taipei, TW"), '"Taipei, TW"');
  assert.equal(csvTable([["a", "b"], ["1", "2"]]), "a,b\r\n1,2");
  const csv = superStatsToCsv(SAMPLE_STATS);
  assert.match(csv, /^\uFEFF/);
  assert.match(csv, /summary,pendingApprovals,4/);
  assert.match(csv, /summary,mostUsedLanguage,id/);
  assert.match(csv, /languageUsers,id,8/);
  assert.match(csv, /caseTypes,MEDICAL,1/);
  assert.match(csv, /weather,2026-12-24,14,17,20,°C/);
  assert.equal(formatKpiNumber(1200, "en"), "1,200");
});

test("Super Admin download is an Excel workbook with the same KPI tables", () => {
  const xlsx = superStatsToXlsx(SAMPLE_STATS);
  assert.equal(xlsx.subarray(0, 2).toString("ascii"), "PK");
  const text = xlsx.toString("utf8");
  assert.match(text, /xl\/worksheets\/sheet1\.xml/);
  assert.match(text, /pendingApprovals/);
  assert.match(text, /mostUsedLanguage/);
  assert.match(text, /languageUsers/);
  assert.match(text, /caseTypes/);
  assert.match(text, /2026-12-24/);
  assert.match(text, /<v>4<\/v>/);
  assert.match(text, /<v>8<\/v>/);
  assert.match(kpiXlsxFilename(new Date("2026-12-24T16:00:00+08:00")), /^migrant-helpdesk-kpis-2026-12-24\.xlsx$/);
});
