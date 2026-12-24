import { DeskKind, Role, StaffStatus } from "@prisma/client";
import type { DeskKindName } from "@/lib/desk";
import { isMissingDatabase } from "@/lib/db-errors";
import { hashPassword } from "@/lib/password";
import { memoryStore, newId, publicStaffUser, type StaffRoleName, type StaffStatusName, type StaffUser } from "@/lib/memory-store";
import { isAccountRole, PEOPLE_ROLES, registrationStaffStatus, type AccountRole } from "@/lib/staff-roles";
import { prisma } from "@/lib/prisma";

const publicSelect = {
  id: true,
  email: true,
  displayName: true,
  role: true,
  languagePref: true,
  staffStatus: true,
  deskKind: true,
  phone: true,
  organization: true,
} as const;

function toRole(role: StaffRoleName) {
  return role as Role;
}

function toStatus(status: StaffStatusName) {
  return status as StaffStatus;
}

export async function findStaffByEmail(email: string) {
  try {
    return await prisma.user.findUnique({
      where: { email },
      select: {
        ...publicSelect,
        passwordHash: true,
      },
    });
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("findStaffByEmail", error);
    return memoryStore().users.find((item) => item.email === email) ?? null;
  }
}

export async function findUserByEmail(email: string) {
  const user = await findStaffByEmail(email);
  if (!user) return null;
  return { id: user.id, email: user.email, role: user.role };
}

export async function createStaffAccount(input: {
  email: string;
  password: string;
  displayName: string;
  role: "ADMIN" | "LANGUAGE_STAFF" | "WORKER";
  languagePref: string;
  phone?: string;
  organization?: string;
  deskKind?: DeskKindName;
}) {
  const email = input.email.toLowerCase();
  const existing = await findStaffByEmail(email);
  if (existing) return { error: "exists" as const };
  const passwordHash = hashPassword(input.password);
  const staffStatus = registrationStaffStatus(input.role);
  const data = {
    email,
    passwordHash,
    displayName: input.displayName,
    role: input.role,
    languagePref: input.languagePref,
    staffStatus,
    deskKind: input.deskKind ?? "COUNSELOR",
    phone: input.phone ?? "",
    organization: input.organization ?? "",
  };
  try {
    const item = await prisma.user.create({
      data: {
        ...data,
        role: toRole(data.role),
        staffStatus: toStatus(staffStatus),
        deskKind: data.deskKind as DeskKind,
      },
      select: publicSelect,
    });
    return { item, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("createStaffAccount", error);
    const item: StaffUser = { ...data, id: newId() };
    memoryStore().users.unshift(item);
    return { item: publicStaffUser(item), source: "catalog" as const };
  }
}

export async function updateOwnProfile(
  email: string,
  input: {
    displayName?: string;
    phone?: string;
    organization?: string;
    languagePref?: string;
    password?: string;
  },
) {
  const passwordHash = input.password ? hashPassword(input.password) : undefined;
  try {
    const item = await prisma.user.update({
      where: { email },
      data: {
        ...(input.displayName !== undefined ? { displayName: input.displayName } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.organization !== undefined ? { organization: input.organization } : {}),
        ...(input.languagePref !== undefined ? { languagePref: input.languagePref } : {}),
        ...(passwordHash ? { passwordHash } : {}),
      },
      select: publicSelect,
    });
    return { item, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("updateOwnProfile", error);
    const user = memoryStore().users.find((item) => item.email === email);
    if (!user) return { item: null, source: "catalog" as const };
    if (input.displayName !== undefined) user.displayName = input.displayName;
    if (input.phone !== undefined) user.phone = input.phone;
    if (input.organization !== undefined) user.organization = input.organization;
    if (input.languagePref !== undefined) user.languagePref = input.languagePref;
    if (passwordHash) user.passwordHash = passwordHash;
    return { item: publicStaffUser(user), source: "catalog" as const };
  }
}

export async function applyPasswordHash(email: string, passwordHash: string) {
  if (!passwordHash || !passwordHash.includes(":")) return { item: null, source: "catalog" as const };
  try {
    const item = await prisma.user.update({
      where: { email },
      data: { passwordHash },
      select: publicSelect,
    });
    return { item, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("applyPasswordHash");
    const user = memoryStore().users.find((item) => item.email === email);
    if (!user) return { item: null, source: "catalog" as const };
    user.passwordHash = passwordHash;
    return { item: publicStaffUser(user), source: "catalog" as const };
  }
}

export async function listAdmittedLanguageStaff() {
  try {
    const items = await prisma.user.findMany({
      where: { role: Role.LANGUAGE_STAFF, staffStatus: StaffStatus.ADMITTED },
      orderBy: [{ languagePref: "asc" }, { displayName: "asc" }, { email: "asc" }],
      select: publicSelect,
    });
    return { items, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listAdmittedLanguageStaff", error);
    const items = memoryStore()
      .users.filter((user) => user.role === "LANGUAGE_STAFF" && user.staffStatus === "ADMITTED")
      .sort((a, b) => `${a.languagePref} ${a.displayName}`.localeCompare(`${b.languagePref} ${b.displayName}`))
      .map(publicStaffUser);
    return { items, source: "catalog" as const };
  }
}

export async function listStaffMembers(q: string, page: number, pageSize: number) {
  const query = q.trim().toLowerCase();
  const staffWhere = {
    role: { in: [Role.SUPER_ADMIN, Role.ADMIN, Role.LANGUAGE_STAFF] },
    ...(query
      ? {
          OR: [
            { email: { contains: query, mode: "insensitive" as const } },
            { displayName: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  try {
    const [total, rows] = await Promise.all([
      prisma.user.count({ where: staffWhere }),
      prisma.user.findMany({
        where: staffWhere,
        orderBy: [{ staffStatus: "asc" }, { email: "asc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: publicSelect,
      }),
    ]);
    return { items: rows, total, page, pageSize, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listStaffMembers", error);
    const filtered = memoryStore()
      .users.filter((user) =>
        user.role === "SUPER_ADMIN" || user.role === "ADMIN" || user.role === "LANGUAGE_STAFF",
      )
      .filter((user) =>
        `${user.email} ${user.displayName}`.toLowerCase().includes(query),
      )
      .map(publicStaffUser);
    const total = filtered.length;
    const start = (page - 1) * pageSize;
    return {
      items: filtered.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      source: "catalog" as const,
    };
  }
}

function isPublicAccountEmail(email: string) {
  return !email.startsWith("anon.") && !email.endsWith("@helpdesk.local");
}

export async function listPeople(
  q: string,
  page: number,
  pageSize: number,
  staffStatus?: StaffStatusName,
) {
  const query = q.trim().toLowerCase();
  const peopleRoles = PEOPLE_ROLES.map((role) => role as Role);
  const where = {
    role: { in: peopleRoles },
    NOT: { email: { endsWith: "@helpdesk.local" } },
    ...(staffStatus ? { staffStatus: toStatus(staffStatus) } : {}),
    ...(query
      ? {
          OR: [
            { email: { contains: query, mode: "insensitive" as const } },
            { displayName: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  try {
    const [total, rows] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: [{ staffStatus: "asc" }, { createdAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: publicSelect,
      }),
    ]);
    return { items: rows, total, page, pageSize, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listPeople", error);
    const rank = (status: string) => (status === "PENDING" ? 0 : status === "REJECTED" ? 1 : 2);
    const filtered = memoryStore()
      .users      .filter(
        (user) =>
          isPublicAccountEmail(user.email) &&
          isAccountRole(user.role) &&
          (!staffStatus || user.staffStatus === staffStatus),
      )
      .filter((user) => `${user.email} ${user.displayName}`.toLowerCase().includes(query))
      .sort((a, b) => rank(a.staffStatus) - rank(b.staffStatus))
      .map(publicStaffUser);
    const total = filtered.length;
    const start = (page - 1) * pageSize;
    return {
      items: filtered.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      source: "catalog" as const,
    };
  }
}

export async function createPerson(input: {
  email: string;
  password: string;
  displayName: string;
  role: AccountRole;
  languagePref: string;
  phone?: string;
  organization?: string;
  deskKind?: DeskKindName;
  staffStatus?: StaffStatusName;
}) {
  const email = input.email.toLowerCase();
  const existing = await findStaffByEmail(email);
  if (existing) return { error: "exists" as const };
  const passwordHash = hashPassword(input.password);
  const data = {
    email,
    passwordHash,
    displayName: input.displayName,
    role: input.role,
    languagePref: input.languagePref,
    staffStatus: input.staffStatus ?? "ADMITTED",
    deskKind: input.deskKind ?? "COUNSELOR",
    phone: input.phone ?? "",
    organization: input.organization ?? "",
  };
  try {
    const item = await prisma.user.create({
      data: {
        ...data,
        role: toRole(data.role),
        staffStatus: toStatus(data.staffStatus),
        deskKind: data.deskKind as DeskKind,
      },
      select: publicSelect,
    });
    return { item, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("createPerson", error);
    const item: StaffUser = { ...data, id: newId() };
    memoryStore().users.unshift(item);
    return { item: publicStaffUser(item), source: "catalog" as const };
  }
}

export async function deletePerson(id: string, actorEmail: string | null) {
  try {
    const target = await prisma.user.findUnique({ where: { id }, select: publicSelect });
    if (!target) return { error: "missing" as const };
    if (actorEmail && target.email === actorEmail) return { error: "self" as const };
    if (target.role === Role.SUPER_ADMIN) {
      const supers = await prisma.user.count({ where: { role: Role.SUPER_ADMIN } });
      if (supers <= 1) return { error: "last-super" as const };
    }
    await prisma.user.delete({ where: { id } });
    return { ok: true, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("deletePerson", error);
    const store = memoryStore();
    const target = store.users.find((item) => item.id === id);
    if (!target) return { error: "missing" as const };
    if (actorEmail && target.email === actorEmail) return { error: "self" as const };
    if (target.role === "SUPER_ADMIN") {
      const supers = store.users.filter((item) => item.role === "SUPER_ADMIN").length;
      if (supers <= 1) return { error: "last-super" as const };
    }
    store.users = store.users.filter((item) => item.id !== id);
    return { ok: true, source: "catalog" as const };
  }
}

export async function setStaffAdmission(id: string, staffStatus: StaffStatusName) {
  try {
    const current = await prisma.user.findUnique({ where: { id }, select: publicSelect });
    if (!current) return { item: null, source: "postgres" as const };
    if (current.role === Role.SUPER_ADMIN) return { item: current, source: "postgres" as const };
    const item = await prisma.user.update({
      where: { id },
      data: { staffStatus: toStatus(staffStatus) },
      select: publicSelect,
    });
    return { item, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("setStaffAdmission", error);
    const user = memoryStore().users.find((item) => item.id === id);
    if (!user) return { item: null, source: "catalog" as const };
    if (user.role === "SUPER_ADMIN") return { item: publicStaffUser(user), source: "catalog" as const };
    user.staffStatus = staffStatus;
    return { item: publicStaffUser(user), source: "catalog" as const };
  }
}
