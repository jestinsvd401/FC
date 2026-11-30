import { DeskKind, Role, StaffStatus } from "@prisma/client";
import type { DeskKindName } from "@/lib/desk";
import { isMissingDatabase } from "@/lib/db-errors";
import { hashPassword } from "@/lib/password";
import { memoryStore, newId, publicStaffUser, type StaffRoleName, type StaffStatusName, type StaffUser } from "@/lib/memory-store";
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
  role: "ADMIN" | "LANGUAGE_STAFF";
  languagePref: string;
  phone?: string;
  organization?: string;
  deskKind?: DeskKindName;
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
    staffStatus: "PENDING" as const,
    deskKind: input.deskKind ?? "COUNSELOR",
    phone: input.phone ?? "",
    organization: input.organization ?? "",
  };
  try {
    const item = await prisma.user.create({
      data: {
        ...data,
        role: toRole(data.role),
        staffStatus: StaffStatus.PENDING,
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

export async function setStaffAdmission(id: string, staffStatus: StaffStatusName) {
  try {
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
    user.staffStatus = staffStatus;
    return { item: publicStaffUser(user), source: "catalog" as const };
  }
}
