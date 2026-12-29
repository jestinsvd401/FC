import { csvTable } from "@/lib/csv";
import { DESK_KINDS, type DeskKindName } from "@/lib/desk";
import { LOCALES } from "@/types/i18n";
import { DISPLAY_TIMEZONE, type WeatherDay } from "@/lib/weather";
import { xlsxFromRows } from "@/lib/xlsx";

export const ANON_PREFIX = "anon.";
export const ANON_DOMAIN = "@helpdesk.local";

export type LanguageCount = { language: string; users: number };
export type CaseTypeCount = { kind: DeskKindName; count: number };

export type HomeKpiStats = {
  totalUsers: number;
  selfcheckUsers: number;
  announcements: number;
  fetchedAt: string;
  source: "postgres" | "catalog";
};

export type SuperKpiStats = HomeKpiStats & {
  pendingApprovals: number;
  mostUsedLanguage: string | null;
  mostUsedLanguageUsers: number;
  activeChats: number;
  languageUsers: LanguageCount[];
  caseTypes: CaseTypeCount[];
  weather: WeatherDay[];
};

export function isAnonymousEmail(email: string) {
  const value = email.trim().toLowerCase();
  return value.startsWith(ANON_PREFIX) && value.endsWith(ANON_DOMAIN);
}

export function countsByLanguage(prefs: string[]): LanguageCount[] {
  const tally = new Map<string, number>(LOCALES.map((locale) => [locale, 0]));
  for (const pref of prefs) {
    if (!tally.has(pref)) continue;
    tally.set(pref, (tally.get(pref) ?? 0) + 1);
  }
  return LOCALES.map((language) => ({ language, users: tally.get(language) ?? 0 }));
}

export function languageCountsFromGroups(
  rows: Array<{ languagePref: string; count: number }>,
): LanguageCount[] {
  const counts = countsByLanguage([]);
  for (const row of rows) {
    const target = counts.find((item) => item.language === row.languagePref);
    if (target) target.users += row.count;
  }
  return counts;
}

export function mostUsedLanguage(counts: LanguageCount[]): { language: string | null; users: number } {
  let best: LanguageCount | null = null;
  for (const row of counts) {
    if (row.users <= 0) continue;
    if (!best || row.users > best.users) best = row;
  }
  return { language: best?.language ?? null, users: best?.users ?? 0 };
}

export function countsByCaseType(kinds: string[]): CaseTypeCount[] {
  const tally = new Map<DeskKindName, number>(DESK_KINDS.map((kind) => [kind, 0]));
  for (const kind of kinds) {
    if (kind === "COUNSELOR" || kind === "MEDICAL" || kind === "LEGAL") {
      tally.set(kind, (tally.get(kind) ?? 0) + 1);
    }
  }
  return DESK_KINDS.map((kind) => ({ kind, count: tally.get(kind) ?? 0 }));
}

export function formatKpiNumber(value: number, locale: string) {
  return new Intl.NumberFormat(locale === "zh-TW" ? "zh-TW" : locale).format(value);
}

export function kpiXlsxFilename(now = new Date()) {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: DISPLAY_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return `migrant-helpdesk-kpis-${day}.xlsx`;
}

export function superStatsRows(stats: SuperKpiStats) {
  const rows: Array<Array<string | number | null | undefined>> = [
    ["section", "key", "value"],
    ["summary", "generatedAt", stats.fetchedAt],
    ["summary", "source", stats.source],
    ["summary", "totalUsers", stats.totalUsers],
    ["summary", "selfcheckUsers", stats.selfcheckUsers],
    ["summary", "announcements", stats.announcements],
    ["summary", "pendingApprovals", stats.pendingApprovals],
    ["summary", "mostUsedLanguage", stats.mostUsedLanguage ?? ""],
    ["summary", "mostUsedLanguageUsers", stats.mostUsedLanguageUsers],
    ["summary", "activeChats", stats.activeChats],
  ];
  for (const row of stats.languageUsers) {
    rows.push(["languageUsers", row.language, row.users]);
  }
  for (const row of stats.caseTypes) {
    rows.push(["caseTypes", row.kind, row.count]);
  }
  rows.push(["weather", "date", "min", "mean", "max", "unit"]);
  for (const day of stats.weather) {
    rows.push(["weather", day.date, day.min, day.mean, day.max, day.unit]);
  }
  return rows;
}

export function superStatsToCsv(stats: SuperKpiStats): string {
  return `\uFEFF${csvTable(superStatsRows(stats))}\r\n`;
}

export function superStatsToXlsx(stats: SuperKpiStats) {
  return xlsxFromRows("KPIs", superStatsRows(stats));
}
