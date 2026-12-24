import { ChatStatus, Role, StaffStatus } from "@prisma/client";
import { isMissingDatabase } from "@/lib/db-errors";
import { isSavedNewsItem } from "@/lib/news-order";
import { memoryStore } from "@/lib/memory-store";
import { prisma } from "@/lib/prisma";
import {
  ANON_PREFIX,
  countsByCaseType,
  countsByLanguage,
  isAnonymousEmail,
  languageCountsFromGroups,
  mostUsedLanguage,
  type HomeKpiStats,
  type SuperKpiStats,
} from "@/lib/kpi-model";
import { fetchTaipeiWeatherSeries, type WeatherDay } from "@/lib/weather";

const WEATHER_FETCH_MS = 8000;

export type { HomeKpiStats, SuperKpiStats };

function snapshotToHome(input: {
  totalUsers: number;
  selfcheckUsers: number;
  announcements: number;
  source: "postgres" | "catalog";
}): HomeKpiStats {
  return {
    totalUsers: input.totalUsers,
    selfcheckUsers: input.selfcheckUsers,
    announcements: input.announcements,
    fetchedAt: new Date().toISOString(),
    source: input.source,
  };
}

function fromMemory() {
  const store = memoryStore();
  const users = store.users.filter((user) => !isAnonymousEmail(user.email));
  const languageUsers = countsByLanguage(users.map((user) => user.languagePref));
  const used = mostUsedLanguage(languageUsers);
  const announcements = store.announcements.filter(
    (item) => item.published && isSavedNewsItem(item),
  ).length;
  const selfcheckUsers = new Set(store.checkIns.map((item) => item.workerId)).size;
  return {
    totalUsers: users.filter((user) => user.role === "WORKER").length,
    selfcheckUsers,
    announcements,
    pendingApprovals: store.users.filter((user) => user.staffStatus === "PENDING").length,
    mostUsedLanguage: used.language,
    mostUsedLanguageUsers: used.users,
    activeChats: store.sessions.filter((item) => item.status === "ACTIVE").length,
    languageUsers,
    caseTypes: countsByCaseType(store.sessions.map((item) => item.serviceKind)),
    source: "catalog" as const,
  };
}

async function fromPostgres() {
  const [workers, languageRows, pendingApprovals, selfcheckRows, announcementRows, activeChats, caseRows] =
    await Promise.all([
      prisma.user.count({
        where: { role: Role.WORKER, NOT: { email: { startsWith: ANON_PREFIX } } },
      }),
      prisma.user.groupBy({
        by: ["languagePref"],
        where: { NOT: { email: { startsWith: ANON_PREFIX } } },
        _count: { _all: true },
      }),
      prisma.user.count({ where: { staffStatus: StaffStatus.PENDING } }),
      prisma.checkIn.groupBy({
        by: ["workerId"],
        _count: { _all: true },
      }),
      prisma.announcement.findMany({
        where: { published: true },
        select: { id: true },
      }),
      prisma.chatSession.count({ where: { status: ChatStatus.ACTIVE } }),
      prisma.chatSession.groupBy({
        by: ["serviceKind"],
        _count: { _all: true },
      }),
    ]);
  const languageUsers = languageCountsFromGroups(
    languageRows.map((row) => ({ languagePref: row.languagePref, count: row._count._all })),
  );
  const used = mostUsedLanguage(languageUsers);
  return {
    totalUsers: workers,
    selfcheckUsers: selfcheckRows.length,
    announcements: announcementRows.filter(isSavedNewsItem).length,
    pendingApprovals,
    mostUsedLanguage: used.language,
    mostUsedLanguageUsers: used.users,
    activeChats,
    languageUsers,
    caseTypes: countsByCaseType(
      caseRows.flatMap((row) => Array.from({ length: row._count._all }, () => String(row.serviceKind))),
    ),
    source: "postgres" as const,
  };
}

async function loadCoreStats() {
  try {
    return await fromPostgres();
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("kpiStats", error);
    return fromMemory();
  }
}

async function loadWeather(): Promise<WeatherDay[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WEATHER_FETCH_MS);
  try {
    return await fetchTaipeiWeatherSeries(controller.signal);
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "AbortError")) {
      console.error("kpiWeather", error);
    }
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function homeKpiStats(): Promise<HomeKpiStats> {
  const core = await loadCoreStats();
  return snapshotToHome(core);
}

export async function superKpiStats(): Promise<SuperKpiStats> {
  const [core, weather] = await Promise.all([loadCoreStats(), loadWeather()]);
  return {
    ...snapshotToHome(core),
    pendingApprovals: core.pendingApprovals,
    mostUsedLanguage: core.mostUsedLanguage,
    mostUsedLanguageUsers: core.mostUsedLanguageUsers,
    activeChats: core.activeChats,
    languageUsers: core.languageUsers,
    caseTypes: core.caseTypes,
    weather,
  };
}
