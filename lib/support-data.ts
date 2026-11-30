import { ChatStatus, DeskKind, Role, StaffStatus } from "@prisma/client";
import { isMissingDatabase } from "@/lib/db-errors";
import { mapDeskKind, type DeskKindName } from "@/lib/desk";
import { memoryStore, newId, type StaffUser } from "@/lib/memory-store";
import { prisma } from "@/lib/prisma";
import type {
  ChatMessageRecord,
  ChatSessionRecord,
  CheckInRecord,
} from "@/types/support";

const ANON_PREFIX = "anon.";
const ANON_DOMAIN = "@helpdesk.local";

function visitorEmail(visitorKey: string) {
  const safe = visitorKey.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "guest";
  return `${ANON_PREFIX}${safe}${ANON_DOMAIN}`;
}

function verifyLinkage(staff: {
  role: string;
  staffStatus: string;
  languagePref: string;
  deskKind: string;
} | null | undefined, language: string, kind: DeskKindName) {
  const languageMatch = staff?.languagePref === language;
  const admittedMatch = staff?.role === "LANGUAGE_STAFF" && staff.staffStatus === "ADMITTED";
  const kindMatch = staff ? mapDeskKind(staff.deskKind) === kind : false;
  return {
    languageMatch: Boolean(languageMatch),
    admittedMatch: Boolean(admittedMatch),
    kindMatch: Boolean(kindMatch),
    linkageOk: Boolean(languageMatch && admittedMatch && kindMatch),
  };
}

function mapSession(
  row: {
    id: string;
    workerId: string;
    volunteerId: string | null;
    language?: string;
    serviceKind?: DeskKind | DeskKindName;
    status: ChatStatus | ChatSessionRecord["status"];
    languageMatch?: boolean;
    admittedMatch?: boolean;
    kindMatch?: boolean;
    linkageOk?: boolean;
    createdAt: Date | string;
    volunteer?: { email: string; displayName: string; role?: string } | null;
    worker?: { email: string; displayName: string; role?: string } | null;
  },
): ChatSessionRecord {
  const createdAt =
    typeof row.createdAt === "string" ? row.createdAt : row.createdAt.toISOString();
  const alias = row.volunteer?.displayName || row.volunteer?.email || "Language staff";
  return {
    id: row.id,
    workerId: row.workerId,
    volunteerId: row.volunteerId,
    volunteerAlias: alias,
    language: row.language ?? "en",
    serviceKind: mapDeskKind(String(row.serviceKind ?? "COUNSELOR")),
    status: row.status,
    languageMatch: row.languageMatch ?? false,
    admittedMatch: row.admittedMatch ?? false,
    kindMatch: row.kindMatch ?? false,
    linkageOk: row.linkageOk ?? false,
    staffEmail: row.volunteer?.email ?? null,
    staffName: row.volunteer?.displayName ?? null,
    staffRole: row.volunteer?.role ?? null,
    workerEmail: row.worker?.email ?? null,
    workerName: row.worker?.displayName ?? null,
    workerRole: row.worker?.role ?? null,
    createdAt,
  };
}

const sessionInclude = {
  volunteer: { select: { email: true, displayName: true, role: true, staffStatus: true, languagePref: true, deskKind: true } },
  worker: { select: { email: true, displayName: true, role: true, staffStatus: true } },
} as const;

function memoryStaffMatch(language: string, kind: DeskKindName) {
  return memoryStore().users.find(
    (user) =>
      user.role === "LANGUAGE_STAFF" &&
      user.staffStatus === "ADMITTED" &&
      user.languagePref === language &&
      mapDeskKind(user.deskKind) === kind,
  );
}

async function ensureVisitor(visitorKey: string, language: string) {
  const email = visitorEmail(visitorKey);
  return prisma.user.upsert({
    where: { email },
    update: { languagePref: language },
    create: {
      email,
      displayName: "Anonymous visitor",
      role: Role.WORKER,
      languagePref: language,
      staffStatus: StaffStatus.ADMITTED,
    },
  });
}

async function findAdmittedStaff(language: string, kind: DeskKindName) {
  return prisma.user.findFirst({
    where: {
      role: Role.LANGUAGE_STAFF,
      staffStatus: StaffStatus.ADMITTED,
      languagePref: language,
      deskKind: kind as DeskKind,
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function listVisitOptions(language: string) {
  const kinds: DeskKindName[] = ["COUNSELOR", "MEDICAL", "LEGAL"];
  try {
    const rows = await prisma.user.groupBy({
      by: ["deskKind"],
      where: {
        role: Role.LANGUAGE_STAFF,
        staffStatus: StaffStatus.ADMITTED,
        languagePref: language,
      },
      _count: { _all: true },
    });
    const counts = Object.fromEntries(rows.map((row) => [row.deskKind, row._count._all])) as Record<
      string,
      number
    >;
    const waitingRows = await prisma.chatSession.groupBy({
      by: ["serviceKind"],
      where: { language, status: ChatStatus.PENDING },
      _count: { _all: true },
    });
    const waiting = Object.fromEntries(
      waitingRows.map((row) => [row.serviceKind, row._count._all]),
    ) as Record<string, number>;
    return {
      language,
      source: "postgres" as const,
      options: kinds.map((kind) => ({
        kind,
        staffCount: counts[kind] ?? 0,
        available: (counts[kind] ?? 0) > 0,
        waitingCount: waiting[kind] ?? 0,
      })),
    };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listVisitOptions", error);
    const options = kinds.map((kind) => {
      const staffCount = memoryStore().users.filter(
        (user) =>
          user.role === "LANGUAGE_STAFF" &&
          user.staffStatus === "ADMITTED" &&
          user.languagePref === language &&
          mapDeskKind(user.deskKind) === kind,
      ).length;
      const waitingCount = memoryStore().sessions.filter(
        (session) =>
          session.language === language &&
          session.serviceKind === kind &&
          session.status === "PENDING",
      ).length;
      return { kind, staffCount, available: staffCount > 0, waitingCount };
    });
    return { language, source: "catalog" as const, options };
  }
}

export async function saveCheckIn(input: {
  moodScore: number;
  stressLevel: number;
  notes: string;
  language: string;
}): Promise<{ checkIn: CheckInRecord; source: "postgres" | "catalog" }> {
  const moodScore = Math.min(5, Math.max(1, Math.round(input.moodScore)));
  const stressLevel = Math.min(5, Math.max(1, Math.round(input.stressLevel)));
  const notes = input.notes.trim() || null;
  try {
    const worker = await ensureVisitor("checkin", input.language);
    const row = await prisma.checkIn.create({
      data: { workerId: worker.id, moodScore, stressLevel, notes },
    });
    return {
      source: "postgres",
      checkIn: {
        id: row.id,
        workerId: row.workerId,
        moodScore: row.moodScore,
        stressLevel: row.stressLevel,
        notes: row.notes,
        createdAt: row.createdAt.toISOString(),
      },
    };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("saveCheckIn", error);
    const checkIn: CheckInRecord = {
      id: newId(),
      workerId: "anonymous",
      moodScore,
      stressLevel,
      notes,
      createdAt: new Date().toISOString(),
    };
    memoryStore().checkIns.unshift(checkIn);
    return { checkIn, source: "catalog" };
  }
}

export async function listCheckIns(): Promise<{
  checkIns: CheckInRecord[];
  source: "postgres" | "catalog";
}> {
  try {
    const rows = await prisma.checkIn.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
    });
    return {
      source: "postgres",
      checkIns: rows.map((row) => ({
        id: row.id,
        workerId: "anonymous",
        moodScore: row.moodScore,
        stressLevel: row.stressLevel,
        notes: row.notes,
        createdAt: row.createdAt.toISOString(),
      })),
    };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listCheckIns", error);
    return { checkIns: memoryStore().checkIns.slice(0, 8), source: "catalog" };
  }
}

export async function createChatSession(
  language: string,
  kind: DeskKindName,
  visitorKey: string,
  workerId?: string,
): Promise<{
  session: ChatSessionRecord;
  source: "postgres" | "catalog";
}> {
  try {
    const worker = workerId
      ? await prisma.user.findUnique({ where: { id: workerId } })
      : await ensureVisitor(visitorKey, language);
    if (!worker) {
      throw new Error("worker");
    }
    if (workerId) {
      const open = await prisma.chatSession.findFirst({
        where: {
          workerId: worker.id,
          language,
          serviceKind: kind as DeskKind,
          status: { in: [ChatStatus.PENDING, ChatStatus.ACTIVE] },
        },
        orderBy: { createdAt: "desc" },
        include: sessionInclude,
      });
      if (open) return { session: mapSession(open), source: "postgres" };
    }
    const staff = await findAdmittedStaff(language, kind);
    const flags = verifyLinkage(staff, language, kind);
    const row = await prisma.chatSession.create({
      data: {
        workerId: worker.id,
        volunteerId: flags.linkageOk && staff ? staff.id : null,
        language,
        serviceKind: kind as DeskKind,
        status: flags.linkageOk ? ChatStatus.ACTIVE : ChatStatus.PENDING,
        ...flags,
      },
      include: sessionInclude,
    });
    return { session: mapSession(row), source: "postgres" };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("createChatSession", error);
    const staff = memoryStaffMatch(language, kind);
    const flags = verifyLinkage(staff, language, kind);
    const visitor = workerId
      ? memoryStore().users.find((user) => user.id === workerId)
      : undefined;
    if (workerId) {
      const open = memoryStore().sessions.find(
        (session) =>
          session.workerId === workerId &&
          session.language === language &&
          session.serviceKind === kind &&
          (session.status === "PENDING" || session.status === "ACTIVE"),
      );
      if (open) return { session: open, source: "catalog" };
    }
    const session: ChatSessionRecord = {
      id: newId(),
      workerId: workerId || visitorKey,
      volunteerId: flags.linkageOk && staff ? staff.id : null,
      volunteerAlias: staff?.displayName ?? "Language staff",
      language,
      serviceKind: kind,
      status: flags.linkageOk ? "ACTIVE" : "PENDING",
      ...flags,
      staffEmail: staff?.email ?? null,
      staffName: staff?.displayName ?? null,
      staffRole: staff?.role ?? null,
      workerEmail: visitor?.email ?? null,
      workerName: visitor?.displayName ?? null,
      workerRole: visitor?.role ?? null,
      createdAt: new Date().toISOString(),
    };
    memoryStore().sessions.unshift(session);
    return { session, source: "catalog" };
  }
}

export async function getChatSession(id: string): Promise<{
  session: ChatSessionRecord | null;
  source: "postgres" | "catalog";
}> {
  try {
    const row = await prisma.chatSession.findUnique({
      where: { id },
      include: sessionInclude,
    });
    if (row) return { session: mapSession(row), source: "postgres" };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("getChatSession", error);
  }
  const session = memoryStore().sessions.find((item) => item.id === id) ?? null;
  return { session, source: "catalog" };
}

export async function activateChatSession(
  id: string,
  staff?: StaffUser | { id: string; email: string; displayName: string; role: string; staffStatus: string; languagePref: string; deskKind: string },
): Promise<{
  session: ChatSessionRecord | null;
  source: "postgres" | "catalog";
}> {
  const existing = await getChatSession(id);
  if (!existing.session) return existing;
  if (!staff) return existing;
  const flags = verifyLinkage(staff, existing.session.language, existing.session.serviceKind);
  if (!flags.linkageOk) {
    return { session: { ...existing.session, ...flags, linkageOk: false }, source: existing.source };
  }
  try {
    const row = await prisma.chatSession.update({
      where: { id },
      data: {
        status: ChatStatus.ACTIVE,
        volunteerId: staff.id,
        ...flags,
      },
      include: sessionInclude,
    });
    return { session: mapSession(row), source: "postgres" };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("activateChatSession", error);
    const session = memoryStore().sessions.find((item) => item.id === id);
    if (session) {
      session.status = "ACTIVE";
      session.volunteerId = staff.id;
      session.staffEmail = "email" in staff ? staff.email : null;
      session.staffName = "displayName" in staff ? staff.displayName : null;
      Object.assign(session, flags);
      return { session, source: "catalog" };
    }
    return { session: null, source: "catalog" };
  }
}

function mapMessage(row: { id: string; sessionId: string; sender: string; body: string; createdAt: Date | string }): ChatMessageRecord {
  const from = row.sender === "staff" ? "staff" : "visitor";
  const createdAt = typeof row.createdAt === "string" ? row.createdAt : row.createdAt.toISOString();
  return { id: row.id, sessionId: row.sessionId, from, body: row.body, createdAt };
}

export async function listMessages(sessionId: string): Promise<ChatMessageRecord[]> {
  try {
    const rows = await prisma.chatMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: "asc" },
    });
    return rows.map(mapMessage);
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listMessages", error);
    return memoryStore().messages.filter((item) => item.sessionId === sessionId);
  }
}

export async function addMessage(
  sessionId: string,
  body: string,
  from: "visitor" | "staff",
): Promise<ChatMessageRecord> {
  try {
    const row = await prisma.chatMessage.create({
      data: { sessionId, sender: from, body },
    });
    return mapMessage(row);
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("addMessage", error);
    const message: ChatMessageRecord = {
      id: newId(),
      sessionId,
      from,
      body,
      createdAt: new Date().toISOString(),
    };
    memoryStore().messages.push(message);
    return message;
  }
}

export async function listStaffInbox(staff: {
  id: string;
  role: string;
  languagePref: string;
  deskKind: string;
}) {
  try {
    const rows = await prisma.chatSession.findMany({
      where: {
        OR: [
          { volunteerId: staff.id },
          {
            language: staff.languagePref,
            serviceKind: staff.deskKind as DeskKind,
            volunteerId: null,
          },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: sessionInclude,
    });
    return { items: rows.map(mapSession), source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listStaffInbox", error);
    const items = memoryStore().sessions.filter(
      (session) =>
        session.volunteerId === staff.id ||
        (session.language === staff.languagePref &&
          session.serviceKind === staff.deskKind &&
          !session.volunteerId),
    );
    return { items, source: "catalog" as const };
  }
}

export async function listWorkerChats(workerId: string) {
  try {
    const rows = await prisma.chatSession.findMany({
      where: { workerId },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: sessionInclude,
    });
    return { items: rows.map(mapSession), source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listWorkerChats", error);
    return {
      items: memoryStore().sessions.filter((session) => session.workerId === workerId),
      source: "catalog" as const,
    };
  }
}

export async function listChatTraces() {
  try {
    const rows = await prisma.chatSession.findMany({
      orderBy: { createdAt: "desc" },
      take: 500,
      include: {
        ...sessionInclude,
        messages: { orderBy: { createdAt: "asc" } },
      },
    });
    return {
      source: "postgres" as const,
      items: rows.map((row) => ({
        ...mapSession(row),
        messages: row.messages.map(mapMessage),
      })),
    };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listChatTraces", error);
    const users = memoryStore().users;
    const items = memoryStore().sessions.map((session) => {
      const worker = users.find((user) => user.id === session.workerId);
      const staff = users.find((user) => user.id === session.volunteerId);
      return {
        ...session,
        workerEmail: worker?.email ?? session.workerEmail ?? null,
        workerName: worker?.displayName ?? session.workerName ?? null,
        workerRole: worker?.role ?? session.workerRole ?? null,
        staffEmail: staff?.email ?? session.staffEmail ?? null,
        staffName: staff?.displayName ?? session.staffName ?? null,
        staffRole: staff?.role ?? session.staffRole ?? null,
        messages: memoryStore().messages.filter((item) => item.sessionId === session.id),
      };
    });
    return { source: "catalog" as const, items };
  }
}
