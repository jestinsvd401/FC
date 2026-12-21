import { ChatStatus, DeskKind, Role, StaffStatus } from "@prisma/client";
import { adminMayClaimSession, canListChatInInbox, isPendingStaffApplication, isPrivateStaffThread } from "@/lib/chat-rules";
import { isMissingDatabase } from "@/lib/db-errors";
import { mapDeskKind, type DeskKindName } from "@/lib/desk";
import { memoryStore, newId, type StaffUser } from "@/lib/memory-store";
import { prisma } from "@/lib/prisma";
import { scoreCheckIn, type CheckInLevel } from "@/lib/check-in-score";
import type {
  ChatHistoryItem,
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
    assigneeId?: string | null;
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
    assignee?: { email: string; displayName: string; role?: string } | null;
    volunteerRole?: string | null;
    staffRole?: string | null;
    staffEmail?: string | null;
    staffName?: string | null;
    volunteerAlias?: string;
  },
): ChatSessionRecord {
  const createdAt =
    typeof row.createdAt === "string" ? row.createdAt : row.createdAt.toISOString();
  const volunteerRole = row.volunteer?.role ?? row.volunteerRole ?? null;
  const connectedStaff = volunteerRole === "LANGUAGE_STAFF" ? row.volunteer : null;
  const staffPerson = connectedStaff ?? row.assignee ?? row.volunteer;
  const alias =
    connectedStaff?.displayName ||
    connectedStaff?.email ||
    row.assignee?.displayName ||
    row.assignee?.email ||
    row.volunteer?.displayName ||
    row.volunteer?.email ||
    row.volunteerAlias ||
    "Assigned staff";
  return {
    id: row.id,
    workerId: row.workerId,
    volunteerId: row.volunteerId,
    assigneeId: row.assigneeId ?? null,
    volunteerAlias: alias,
    language: row.language ?? "en",
    serviceKind: mapDeskKind(String(row.serviceKind ?? "COUNSELOR")),
    status: row.status,
    languageMatch: row.languageMatch ?? false,
    admittedMatch: row.admittedMatch ?? false,
    kindMatch: row.kindMatch ?? false,
    linkageOk: row.linkageOk ?? false,
    staffEmail: staffPerson?.email ?? row.staffEmail ?? null,
    staffName: staffPerson?.displayName ?? row.staffName ?? null,
    staffRole: staffPerson?.role ?? row.staffRole ?? null,
    volunteerRole,
    workerEmail: row.worker?.email ?? null,
    workerName: row.worker?.displayName ?? null,
    workerRole: row.worker?.role ?? null,
    assigneeEmail: row.assignee?.email ?? null,
    assigneeName: row.assignee?.displayName ?? null,
    createdAt,
  };
}

const sessionInclude = {
  volunteer: { select: { email: true, displayName: true, role: true, staffStatus: true, languagePref: true, deskKind: true } },
  worker: { select: { email: true, displayName: true, role: true, staffStatus: true } },
  assignee: { select: { email: true, displayName: true, role: true, staffStatus: true } },
} as const;

function isAnonymousEmail(email: string | null | undefined) {
  return Boolean(email && email.startsWith(ANON_PREFIX) && email.endsWith(ANON_DOMAIN));
}

const adminSelect = {
  id: true,
  email: true,
  displayName: true,
  role: true,
  staffStatus: true,
  languagePref: true,
  deskKind: true,
} as const;

function isSeedAccount(email: string | null | undefined) {
  return Boolean(email?.toLowerCase().endsWith("@example.com"));
}

function preferLiveAdmins<T extends { email: string }>(admins: T[]) {
  const live = admins.filter((admin) => !isSeedAccount(admin.email));
  return live.length > 0 ? live : admins;
}

function memoryAdmins() {
  const admitted = memoryStore().users.filter(
    (user) => user.role === "ADMIN" && user.staffStatus === "ADMITTED",
  );
  const pool = admitted.length > 0 ? admitted : memoryStore().users.filter((user) => user.role === "ADMIN" && user.staffStatus !== "REJECTED");
  return preferLiveAdmins(pool);
}

async function listAdmittedAdmins() {
  try {
    const admitted = await prisma.user.findMany({
      where: { role: Role.ADMIN, staffStatus: StaffStatus.ADMITTED },
      orderBy: { createdAt: "asc" },
      select: adminSelect,
    });
    const pool =
      admitted.length > 0
        ? admitted
        : await prisma.user.findMany({
            where: { role: Role.ADMIN, staffStatus: { not: StaffStatus.REJECTED } },
            orderBy: { createdAt: "asc" },
            select: adminSelect,
          });
    return preferLiveAdmins(pool);
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listAdmittedAdmins", error);
    return memoryAdmins();
  }
}

async function pickAdmittedAdmin() {
  const admins = await listAdmittedAdmins();
  if (admins.length === 0) return null;
  if (admins.length === 1) return admins[0];
  try {
    const last = await prisma.chatSession.findFirst({
      where: { assignee: { role: Role.ADMIN } },
      orderBy: { createdAt: "desc" },
      select: { assigneeId: true },
    });
    const idx = last?.assigneeId ? admins.findIndex((admin) => admin.id === last.assigneeId) : -1;
    return admins[(idx + 1) % admins.length] ?? admins[0];
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("pickAdmittedAdmin", error);
    const last = memoryStore().sessions.find(
      (session) =>
        session.assigneeId &&
        memoryStore().users.some((user) => user.id === session.assigneeId && user.role === "ADMIN"),
    );
    const idx = last?.assigneeId ? admins.findIndex((admin) => admin.id === last.assigneeId) : -1;
    return admins[(idx + 1) % admins.length] ?? admins[0];
  }
}

function assigneeIsLiveAdmin(
  session: { assigneeId?: string | null; assignee?: { email?: string | null; role?: string | null } | null },
  admins: { id: string }[],
) {
  if (!session.assigneeId) return false;
  if (admins.some((admin) => admin.id === session.assigneeId)) return true;
  return session.assignee?.role === "ADMIN" && !isSeedAccount(session.assignee.email);
}

async function attachAdmin(session: {
  id: string;
  assigneeId?: string | null;
  volunteerId?: string | null;
  volunteerRole?: string | null;
  staffRole?: string | null;
  assignee?: { email?: string | null; role?: string | null } | null;
  volunteer?: { email?: string | null; role?: string | null } | null;
}): Promise<ChatSessionRecord | null> {
  if (isPrivateStaffThread({
    workerId: "",
    volunteerId: session.volunteerId ?? null,
    assigneeId: session.assigneeId ?? null,
    volunteerRole: session.volunteer?.role ?? session.volunteerRole ?? null,
    staffRole: session.staffRole ?? null,
  })) {
    return null;
  }
  const admins = await listAdmittedAdmins();
  if (assigneeIsLiveAdmin(session, admins)) return null;
  const admin = admins[0] ?? (await pickAdmittedAdmin());
  if (!admin) return null;
  try {
    const row = await prisma.chatSession.update({
      where: { id: session.id },
      data: {
        assigneeId: admin.id,
        volunteerId: session.volunteerId ?? admin.id,
        status: ChatStatus.ACTIVE,
        admittedMatch: true,
        linkageOk: true,
      },
      include: sessionInclude,
    });
    return mapSession(row);
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("attachAdmin", error);
    const memory = memoryStore().sessions.find((item) => item.id === session.id);
    if (!memory) return null;
    memory.assigneeId = admin.id;
    memory.volunteerId = memory.volunteerId ?? admin.id;
    memory.status = "ACTIVE";
    memory.linkageOk = true;
    memory.assigneeEmail = admin.email;
    memory.assigneeName = admin.displayName;
    memory.staffEmail = admin.email;
    memory.staffName = admin.displayName;
    memory.staffRole = admin.role;
    memory.volunteerRole = memory.volunteerRole ?? admin.role;
    return memory;
  }
}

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
  const rows = await prisma.user.findMany({
    where: {
      role: Role.LANGUAGE_STAFF,
      staffStatus: StaffStatus.ADMITTED,
      languagePref: language,
      deskKind: kind as DeskKind,
    },
    orderBy: { createdAt: "asc" },
  });
  return rows.find((row) => !isSeedAccount(row.email)) ?? null;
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
    const adminCount = await prisma.user.count({
      where: { role: Role.ADMIN, staffStatus: { not: StaffStatus.REJECTED } },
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
      options: kinds.map((kind) => {
        const staffCount = (counts[kind] ?? 0) + adminCount;
        return {
          kind,
          staffCount,
          available: staffCount > 0,
          waitingCount: waiting[kind] ?? 0,
        };
      }),
    };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listVisitOptions", error);
    const adminCount = memoryAdmins().length;
    const options = kinds.map((kind) => {
      const deskCount = memoryStore().users.filter(
        (user) =>
          user.role === "LANGUAGE_STAFF" &&
          user.staffStatus === "ADMITTED" &&
          user.languagePref === language &&
          mapDeskKind(user.deskKind) === kind,
      ).length;
      const staffCount = deskCount + adminCount;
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

function mapCheckIn(row: {
  id: string;
  workerId: string;
  moodScore: number;
  stressLevel: number;
  energyScore?: number | null;
  sleepScore?: number | null;
  totalScore?: number | null;
  resultLevel?: string | null;
  breathCycles?: number | null;
  breathOutcome?: string | null;
  notes: string | null;
  createdAt: Date | string;
}): CheckInRecord {
  const scored = scoreCheckIn({
    moodScore: row.moodScore,
    stressLevel: row.stressLevel,
    energyScore: row.energyScore ?? 3,
    sleepScore: row.sleepScore ?? 3,
  });
  const stored = Boolean(row.totalScore && row.totalScore > 0);
  const level = (
    stored && (row.resultLevel === "ok" || row.resultLevel === "rest" || row.resultLevel === "support")
      ? row.resultLevel
      : scored.resultLevel
  ) as CheckInLevel;
  return {
    id: row.id,
    workerId: row.workerId,
    moodScore: scored.moodScore,
    stressLevel: scored.stressLevel,
    energyScore: scored.energyScore,
    sleepScore: scored.sleepScore,
    totalScore: stored ? row.totalScore! : scored.totalScore,
    resultLevel: level,
    breathCycles: row.breathCycles ?? 0,
    breathOutcome: row.breathOutcome === "finished" || row.breathOutcome === "difficulty" ? row.breathOutcome : "",
    notes: row.notes,
    createdAt: typeof row.createdAt === "string" ? row.createdAt : row.createdAt.toISOString(),
  };
}

export async function saveCheckIn(input: {
  moodScore: number;
  stressLevel: number;
  energyScore?: number;
  sleepScore?: number;
  breathCycles?: number;
  breathOutcome?: "finished" | "difficulty" | "";
  notes: string;
  language: string;
  workerId?: string;
  visitorKey?: string | null;
}): Promise<{ checkIn: CheckInRecord; source: "postgres" | "catalog" }> {
  const scored = scoreCheckIn({
    moodScore: input.moodScore,
    stressLevel: input.stressLevel,
    energyScore: input.energyScore ?? 3,
    sleepScore: input.sleepScore ?? 3,
  });
  const notes = input.notes.trim() || null;
  const breathCycles = Math.min(8, Math.max(0, Math.round(input.breathCycles ?? 0)));
  const breathOutcome = input.breathOutcome === "finished" || input.breathOutcome === "difficulty" ? input.breathOutcome : "";
  try {
    const worker = input.workerId
      ? await prisma.user.findUnique({ where: { id: input.workerId } })
      : await ensureVisitor(input.visitorKey || "checkin", input.language);
    if (!worker) throw new Error("worker");
    const row = await prisma.checkIn.create({
      data: {
        workerId: worker.id,
        moodScore: scored.moodScore,
        stressLevel: scored.stressLevel,
        energyScore: scored.energyScore,
        sleepScore: scored.sleepScore,
        totalScore: scored.totalScore,
        resultLevel: scored.resultLevel,
        breathCycles,
        breathOutcome,
        notes,
      },
    });
    return { source: "postgres", checkIn: mapCheckIn(row) };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("saveCheckIn", error);
    const checkIn: CheckInRecord = {
      id: newId(),
      workerId: input.workerId || input.visitorKey || "anonymous",
      moodScore: scored.moodScore,
      stressLevel: scored.stressLevel,
      energyScore: scored.energyScore,
      sleepScore: scored.sleepScore,
      totalScore: scored.totalScore,
      resultLevel: scored.resultLevel,
      breathCycles,
      breathOutcome,
      notes,
      createdAt: new Date().toISOString(),
    };
    memoryStore().checkIns.unshift(checkIn);
    return { checkIn, source: "catalog" };
  }
}

export async function listCheckIns(
  workerIds: string[],
  visitorKey?: string | null,
): Promise<{
  checkIns: CheckInRecord[];
  source: "postgres" | "catalog";
}> {
  const memoryIds = [...workerIds, visitorKey].filter((id): id is string => Boolean(id));
  try {
    if (workerIds.length > 0) {
      const rows = await prisma.checkIn.findMany({
        where: { workerId: { in: workerIds } },
        orderBy: { createdAt: "desc" },
        take: 40,
      });
      return { source: "postgres", checkIns: rows.map(mapCheckIn) };
    }
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listCheckIns", error);
  }
  return {
    checkIns: memoryStore()
      .checkIns.filter((item) => memoryIds.includes(item.workerId))
      .slice(0, 40)
      .map(mapCheckIn),
    source: "catalog",
  };
}

export async function resolveHistoryWorkerIds(workerId?: string, visitorKey?: string | null) {
  const ids = new Set<string>();
  if (workerId) ids.add(workerId);
  if (visitorKey) {
    try {
      const anon = await prisma.user.findUnique({
        where: { email: visitorEmail(visitorKey) },
        select: { id: true },
      });
      if (anon?.id) ids.add(anon.id);
    } catch (error) {
      if (!isMissingDatabase(error)) console.error("resolveHistoryWorkerIds", error);
      const anon = memoryStore().users.find((user) => user.email === visitorEmail(visitorKey));
      if (anon) ids.add(anon.id);
    }
  }
  return [...ids];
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
    const open = await prisma.chatSession.findFirst({
      where: {
        workerId: worker.id,
        language,
        serviceKind: kind as DeskKind,
        status: { in: [ChatStatus.PENDING, ChatStatus.ACTIVE] },
        NOT: { volunteer: { role: Role.LANGUAGE_STAFF } },
      },
      orderBy: { createdAt: "desc" },
      include: sessionInclude,
    });
    if (open) {
      const repaired = await attachAdmin(open);
      return { session: repaired ?? mapSession(open), source: "postgres" };
    }
    const admin = await pickAdmittedAdmin();
    const deskStaff = await findAdmittedStaff(language, kind);
    const flags = verifyLinkage(deskStaff, language, kind);
    const correspondent = admin ?? (flags.linkageOk ? deskStaff : null);
    const row = await prisma.chatSession.create({
      data: {
        workerId: worker.id,
        volunteerId: correspondent?.id ?? null,
        assigneeId: correspondent?.id ?? null,
        language,
        serviceKind: kind as DeskKind,
        status: correspondent ? ChatStatus.ACTIVE : ChatStatus.PENDING,
        languageMatch: Boolean(admin) || flags.languageMatch,
        admittedMatch: Boolean(admin) || flags.admittedMatch,
        kindMatch: Boolean(admin) || flags.kindMatch,
        linkageOk: Boolean(correspondent),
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
    const open = memoryStore().sessions.find(
      (session) =>
        session.workerId === (workerId || visitorKey) &&
        session.language === language &&
        session.serviceKind === kind &&
        (session.status === "PENDING" || session.status === "ACTIVE") &&
        !isPrivateStaffThread(session),
    );
    if (open) {
      const repaired = await attachAdmin(open);
      return { session: repaired ?? open, source: "catalog" };
    }
    const admin = await pickAdmittedAdmin();
    const assigned = admin ?? (flags.linkageOk ? staff : null);
    const session: ChatSessionRecord = {
      id: newId(),
      workerId: workerId || visitorKey,
      volunteerId: assigned?.id ?? null,
      assigneeId: assigned?.id ?? null,
      volunteerAlias: assigned?.displayName ?? "Assigned staff",
      language,
      serviceKind: kind,
      status: assigned ? "ACTIVE" : "PENDING",
      languageMatch: Boolean(admin) || flags.languageMatch,
      admittedMatch: Boolean(admin) || flags.admittedMatch,
      kindMatch: Boolean(admin) || flags.kindMatch,
      linkageOk: Boolean(assigned),
      staffEmail: assigned?.email ?? null,
      staffName: assigned?.displayName ?? null,
      staffRole: assigned?.role ?? null,
      volunteerRole: assigned?.role ?? null,
      workerEmail: visitor?.email ?? null,
      workerName: visitor?.displayName ?? null,
      workerRole: visitor?.role ?? null,
      assigneeEmail: assigned?.email ?? null,
      assigneeName: assigned?.displayName ?? null,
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
  const isSuper = staff.role === "SUPER_ADMIN";
  const isAssignee = existing.session.assigneeId === staff.id || existing.session.volunteerId === staff.id;
  if (existing.session.assigneeId && !isAssignee && !isSuper) {
    return existing;
  }
  const flags = verifyLinkage(staff, existing.session.language, existing.session.serviceKind);
  const canClaimDesk = flags.linkageOk && (!existing.session.assigneeId || isAssignee || isSuper);
  if (!canClaimDesk && !isAssignee && !isSuper) {
    return { session: { ...existing.session, ...flags, linkageOk: false }, source: existing.source };
  }
  const volunteerId = canClaimDesk ? staff.id : existing.session.volunteerId;
  const assigneeId = existing.session.assigneeId ?? staff.id;
  try {
    const row = await prisma.chatSession.update({
      where: { id },
      data: {
        status: ChatStatus.ACTIVE,
        volunteerId,
        assigneeId,
        languageMatch: canClaimDesk ? flags.languageMatch : existing.session.languageMatch,
        admittedMatch: canClaimDesk ? flags.admittedMatch : existing.session.admittedMatch,
        kindMatch: canClaimDesk ? flags.kindMatch : existing.session.kindMatch,
        linkageOk: canClaimDesk || isAssignee || isSuper,
      },
      include: sessionInclude,
    });
    return { session: mapSession(row), source: "postgres" };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("activateChatSession", error);
    const session = memoryStore().sessions.find((item) => item.id === id);
    if (session) {
      session.status = "ACTIVE";
      session.volunteerId = volunteerId;
      session.assigneeId = assigneeId;
      session.linkageOk = canClaimDesk || isAssignee || isSuper;
      session.staffEmail = "email" in staff ? staff.email : session.staffEmail;
      session.staffName = "displayName" in staff ? staff.displayName : session.staffName;
      return { session, source: "catalog" };
    }
    return { session: null, source: "catalog" };
  }
}

export async function createStaffApplication(
  language: string,
  kind: DeskKindName,
  staffId: string,
  workerId: string,
): Promise<
  | { error: "staff" | "worker" }
  | { session: ChatSessionRecord; source: "postgres" | "catalog" }
> {
  const staff = await findAdmittedLanguageStaffById(staffId);
  if (!staff) return { error: "staff" };
  const flags = verifyLinkage(staff, language, kind);
  try {
    const worker = await prisma.user.findUnique({ where: { id: workerId } });
    if (!worker) return { error: "worker" };
    const open = await prisma.chatSession.findFirst({
      where: {
        workerId: worker.id,
        volunteerId: staff.id,
        language,
        serviceKind: kind as DeskKind,
        status: { in: [ChatStatus.PENDING, ChatStatus.ACTIVE] },
      },
      orderBy: { createdAt: "desc" },
      include: sessionInclude,
    });
    if (open) return { session: mapSession(open), source: "postgres" };
    const row = await prisma.chatSession.create({
      data: {
        workerId: worker.id,
        volunteerId: staff.id,
        assigneeId: null,
        language,
        serviceKind: kind as DeskKind,
        status: ChatStatus.PENDING,
        languageMatch: flags.languageMatch,
        admittedMatch: flags.admittedMatch,
        kindMatch: flags.kindMatch,
        linkageOk: false,
      },
      include: sessionInclude,
    });
    return { session: mapSession(row), source: "postgres" };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("createStaffApplication", error);
    const worker = memoryStore().users.find((user) => user.id === workerId);
    if (!worker) return { error: "worker" };
    const open = memoryStore().sessions.find(
      (session) =>
        session.workerId === workerId &&
        session.volunteerId === staff.id &&
        session.language === language &&
        session.serviceKind === kind &&
        (session.status === "PENDING" || session.status === "ACTIVE"),
    );
    if (open) return { session: open, source: "catalog" };
    const session: ChatSessionRecord = {
      id: newId(),
      workerId,
      volunteerId: staff.id,
      assigneeId: null,
      volunteerAlias: staff.displayName || staff.email,
      language,
      serviceKind: kind,
      status: "PENDING",
      languageMatch: flags.languageMatch,
      admittedMatch: flags.admittedMatch,
      kindMatch: flags.kindMatch,
      linkageOk: false,
      staffEmail: staff.email,
      staffName: staff.displayName,
      staffRole: "LANGUAGE_STAFF",
      volunteerRole: "LANGUAGE_STAFF",
      workerEmail: worker.email,
      workerName: worker.displayName,
      workerRole: worker.role,
      assigneeEmail: null,
      assigneeName: null,
      createdAt: new Date().toISOString(),
    };
    memoryStore().sessions.unshift(session);
    return { session, source: "catalog" };
  }
}

export async function acceptStaffApplication(
  sessionId: string,
  staff: {
    id: string;
    email: string;
    displayName: string;
    role: string;
    staffStatus?: string;
    languagePref: string;
    deskKind: string;
  },
): Promise<
  | { error: "missing" | "forbidden" | "not-pending" }
  | { session: ChatSessionRecord; source: "postgres" | "catalog" }
> {
  if (staff.role !== "LANGUAGE_STAFF") return { error: "forbidden" };
  const existing = await getChatSession(sessionId);
  if (!existing.session) return { error: "missing" };
  if (!isPendingStaffApplication(existing.session)) return { error: "not-pending" };
  const flags = verifyLinkage(
    { ...staff, staffStatus: staff.staffStatus ?? "ADMITTED" },
    existing.session.language,
    existing.session.serviceKind,
  );
  try {
    const row = await prisma.chatSession.update({
      where: { id: sessionId },
      data: {
        volunteerId: staff.id,
        assigneeId: null,
        status: ChatStatus.ACTIVE,
        languageMatch: flags.languageMatch,
        admittedMatch: flags.admittedMatch,
        kindMatch: flags.kindMatch,
        linkageOk: true,
      },
      include: sessionInclude,
    });
    return { session: mapSession(row), source: "postgres" };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("acceptStaffApplication", error);
    const session = memoryStore().sessions.find((item) => item.id === sessionId);
    if (!session) return { error: "missing" };
    session.volunteerId = staff.id;
    session.assigneeId = null;
    session.status = "ACTIVE";
    session.languageMatch = flags.languageMatch;
    session.admittedMatch = flags.admittedMatch;
    session.kindMatch = flags.kindMatch;
    session.linkageOk = true;
    session.volunteerRole = "LANGUAGE_STAFF";
    session.staffEmail = staff.email;
    session.staffName = staff.displayName;
    session.staffRole = "LANGUAGE_STAFF";
    session.volunteerAlias = staff.displayName || staff.email;
    return { session, source: "catalog" };
  }
}

async function findAdmittedLanguageStaffById(id: string) {
  try {
    return await prisma.user.findFirst({
      where: { id, role: Role.LANGUAGE_STAFF, staffStatus: StaffStatus.ADMITTED },
      select: adminSelect,
    });
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("findAdmittedLanguageStaffById", error);
    return (
      memoryStore().users.find(
        (user) => user.id === id && user.role === "LANGUAGE_STAFF" && user.staffStatus === "ADMITTED",
      ) ?? null
    );
  }
}

export async function connectChatToStaff(
  sessionId: string,
  staffId: string,
  actor: { id: string; role: string },
): Promise<
  | { error: "missing" | "staff" | "forbidden" }
  | { session: ChatSessionRecord; source: "postgres" | "catalog" }
> {
  const staff = await findAdmittedLanguageStaffById(staffId);
  if (!staff) return { error: "staff" };
  const existing = await getChatSession(sessionId);
  if (!existing.session) return { error: "missing" };
  const isSuper = actor.role === "SUPER_ADMIN";
  const isAdminOnThread =
    actor.role === "ADMIN" &&
    (existing.session.assigneeId === actor.id || existing.session.volunteerId === actor.id);
  if (!isSuper && !isAdminOnThread) return { error: "forbidden" };
  const flags = verifyLinkage(staff, existing.session.language, existing.session.serviceKind);
  const assigneeId = existing.session.assigneeId ?? actor.id;
  try {
    const row = await prisma.chatSession.update({
      where: { id: sessionId },
      data: {
        volunteerId: staff.id,
        assigneeId,
        status: ChatStatus.ACTIVE,
        languageMatch: flags.languageMatch,
        admittedMatch: flags.admittedMatch,
        kindMatch: flags.kindMatch,
        linkageOk: true,
      },
      include: sessionInclude,
    });
    return { session: mapSession(row), source: "postgres" };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("connectChatToStaff", error);
    const session = memoryStore().sessions.find((item) => item.id === sessionId);
    if (!session) return { error: "missing" };
    session.volunteerId = staff.id;
    session.assigneeId = assigneeId;
    session.status = "ACTIVE";
    session.languageMatch = flags.languageMatch;
    session.admittedMatch = flags.admittedMatch;
    session.kindMatch = flags.kindMatch;
    session.linkageOk = true;
    session.volunteerRole = "LANGUAGE_STAFF";
    session.staffEmail = staff.email;
    session.staffName = staff.displayName;
    session.staffRole = "LANGUAGE_STAFF";
    session.volunteerAlias = staff.displayName || staff.email;
    return { session, source: "catalog" };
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

async function claimOpenChatsForAdmin(staffId: string, soleAdmin: boolean) {
  const data = {
    assigneeId: staffId,
    volunteerId: staffId,
    status: ChatStatus.ACTIVE,
    admittedMatch: true,
    linkageOk: true,
  };
  const notPrivateStaff = {
    NOT: { volunteer: { role: Role.LANGUAGE_STAFF } },
  };
  if (soleAdmin) {
    await prisma.chatSession.updateMany({
      where: { status: { in: [ChatStatus.PENDING, ChatStatus.ACTIVE] }, ...notPrivateStaff },
      data,
    });
    return;
  }
  await prisma.chatSession.updateMany({
    where: {
      status: { in: [ChatStatus.PENDING, ChatStatus.ACTIVE] },
      ...notPrivateStaff,
      OR: [{ assigneeId: null }, { volunteerId: null }],
    },
    data,
  });
}

export async function listStaffInbox(staff: {
  id: string;
  role: string;
  languagePref: string;
  deskKind: string;
}) {
  const assignedOnly = {
    OR: [{ assigneeId: staff.id }, { volunteerId: staff.id }],
  };
  try {
    if (staff.role === "ADMIN") {
      const admins = await listAdmittedAdmins();
      const sole = admins.length <= 1 || admins.every((admin) => admin.id === staff.id);
      if (admins.some((admin) => admin.id === staff.id) || sole) {
        await claimOpenChatsForAdmin(staff.id, sole || admins[0]?.id === staff.id);
      }
    }
    const inboxWhere =
      staff.role === "SUPER_ADMIN"
        ? {}
        : staff.role === "ADMIN"
          ? {
              AND: [assignedOnly, { NOT: { volunteer: { role: Role.LANGUAGE_STAFF } } }],
            }
          : {
              OR: [
                assignedOnly,
                { status: ChatStatus.PENDING, volunteer: { role: Role.LANGUAGE_STAFF } },
              ],
            };
    const rows = await prisma.chatSession.findMany({
      where: inboxWhere,
      orderBy: { createdAt: "desc" },
      take: 40,
      include: {
        ...sessionInclude,
        messages: { orderBy: { createdAt: "asc" } },
      },
    });
    return {
      items: rows.map((row) => ({
        ...mapSession(row),
        messages: row.messages.map(mapMessage),
      })),
      source: "postgres" as const,
    };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listStaffInbox", error);
    const admins = memoryAdmins();
    const sole = admins.length <= 1 || admins.every((admin) => admin.id === staff.id);
    if (staff.role === "ADMIN" && (sole || admins.some((admin) => admin.id === staff.id))) {
      for (const session of memoryStore().sessions) {
        if (session.status === "PENDING" || session.status === "ACTIVE") {
          if (!adminMayClaimSession(session)) continue;
          if (sole || !session.assigneeId) {
            session.assigneeId = staff.id;
            session.volunteerId = staff.id;
            session.status = "ACTIVE";
            session.linkageOk = true;
            session.volunteerRole = "ADMIN";
          }
        }
      }
    }
    const items = memoryStore().sessions
      .filter((session) => canListChatInInbox(session, staff))
      .map((session) => ({
        ...session,
        messages: memoryStore().messages.filter((item) => item.sessionId === session.id),
      }));
    return { items, source: "catalog" as const };
  }
}

export async function listUserHistory(
  workerId: string,
  visitorKey?: string | null,
): Promise<{ items: ChatHistoryItem[]; source: "postgres" | "catalog" }> {
  const workerIds = await resolveHistoryWorkerIds(workerId, visitorKey);
  try {
    const rows = await prisma.chatSession.findMany({
      where: { workerId: { in: workerIds } },
      orderBy: { createdAt: "desc" },
      take: 80,
      include: {
        ...sessionInclude,
        messages: { orderBy: { createdAt: "asc" } },
      },
    });
    return {
      source: "postgres",
      items: rows.map((row) => ({
        ...mapSession(row),
        fromVisitor: row.workerId !== workerId,
        messages: row.messages.map(mapMessage),
      })),
    };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listUserHistory", error);
    const items = memoryStore()
      .sessions.filter((session) => workerIds.includes(session.workerId))
      .map((session) => ({
        ...session,
        fromVisitor: session.workerId !== workerId,
        messages: memoryStore().messages.filter((item) => item.sessionId === session.id),
      }));
    return { items, source: "catalog" };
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
      const assignee = users.find((user) => user.id === session.assigneeId);
      const connected = staff?.role === "LANGUAGE_STAFF" ? staff : null;
      const staffPerson = connected ?? assignee ?? staff;
      return {
        ...session,
        workerEmail: worker?.email ?? session.workerEmail ?? null,
        workerName: worker?.displayName ?? session.workerName ?? null,
        workerRole: worker?.role ?? session.workerRole ?? null,
        volunteerRole: staff?.role ?? session.volunteerRole ?? null,
        staffEmail: staffPerson?.email ?? session.staffEmail ?? null,
        staffName: staffPerson?.displayName ?? session.staffName ?? null,
        staffRole: staffPerson?.role ?? session.staffRole ?? null,
        assigneeEmail: assignee?.email ?? session.assigneeEmail ?? null,
        assigneeName: assignee?.displayName ?? session.assigneeName ?? null,
        messages: memoryStore().messages.filter((item) => item.sessionId === session.id),
      };
    });
    return { source: "catalog" as const, items };
  }
}
