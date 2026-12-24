import { isMissingDatabase } from "@/lib/db-errors";
import { hashToken, newActionToken, sendAccountMail, sendStaffMail } from "@/lib/mail";
import { memoryStore, newId, type PasswordResetRecord, type PasswordResetStatus } from "@/lib/memory-store";
import { prisma } from "@/lib/prisma";
import { findStaffByEmail, updateOwnProfile } from "@/lib/staff-data";
import { appBaseUrl } from "@/lib/super-admin-account";

const TTL_MS = 1000 * 60 * 60 * 48;
const REQUEST_ROLES = new Set(["ADMIN", "LANGUAGE_STAFF", "WORKER"]);
const OPEN_STATUSES: PasswordResetStatus[] = ["PENDING", "RESET_SENT"];

function canRequestReset(role: string) {
  return REQUEST_ROLES.has(role);
}

function asStatus(value: string | null | undefined): PasswordResetStatus {
  if (value === "RESET_SENT" || value === "DONE") return value;
  return "PENDING";
}

function isOpen(row: { status?: string | null; usedAt: Date | string | null; expiresAt: Date | string }) {
  if (row.usedAt) return false;
  if (!OPEN_STATUSES.includes(asStatus(row.status))) return false;
  return new Date(row.expiresAt).getTime() > Date.now();
}

async function findOpenRequest(email: string) {
  try {
    const rows = await prisma.passwordReset.findMany({
      where: { email, usedAt: null },
      orderBy: { createdAt: "desc" },
      take: 8,
    });
    return rows.find((row) => isOpen(row)) ?? null;
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("findOpenRequest");
    return (
      memoryStore().passwordResets.find((row) => row.email === email && isOpen(row)) ?? null
    );
  }
}

export async function requestPasswordReset(emailRaw: string, request?: Request) {
  const email = emailRaw.trim().toLowerCase();
  const user = await findStaffByEmail(email);
  if (!user || !canRequestReset(user.role)) return { ok: true as const };

  const existing = await findOpenRequest(email);
  if (!existing) {
    const token = newActionToken();
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + TTL_MS);
    try {
      await prisma.passwordReset.create({
        data: { email, tokenHash, expiresAt, status: "PENDING" },
      });
    } catch (error) {
      if (!isMissingDatabase(error)) console.error("requestPasswordReset");
      const record: PasswordResetRecord = {
        id: newId(),
        email,
        tokenHash,
        expiresAt: expiresAt.toISOString(),
        usedAt: null,
        status: "PENDING",
        createdAt: new Date().toISOString(),
      };
      memoryStore().passwordResets.unshift(record);
    }
  }

  const actionUrl = `${appBaseUrl(request)}/staff/super`;
  await sendStaffMail({
    kind: "RESET",
    relatedEmail: email,
    actionUrl,
    subject: `Forgot password: ${email}`,
    body: [
      "An administrator, registered staff member, or user asked Super Admin to reset a password.",
      `Account: ${email}`,
      `Name: ${user.displayName}`,
      `Role: ${user.role}`,
      "",
      "Open the Super Admin dashboard to send a password or a reset option:",
      actionUrl,
    ].join("\n"),
  });
  return { ok: true as const };
}

export async function listPasswordResetRequests() {
  const now = new Date();
  let rows: Array<{
    id: string;
    email: string;
    status: string;
    createdAt: Date | string;
    expiresAt: Date | string;
    usedAt: Date | string | null;
  }> = [];
  try {
    rows = await prisma.passwordReset.findMany({
      where: { usedAt: null, expiresAt: { gt: now } },
      orderBy: { createdAt: "desc" },
      take: 80,
    });
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listPasswordResetRequests");
    rows = memoryStore().passwordResets;
  }

  const items = [];
  for (const row of rows) {
    if (!isOpen(row)) continue;
    const user = await findStaffByEmail(row.email);
    if (!user || !canRequestReset(user.role)) continue;
    items.push({
      id: row.id,
      email: row.email,
      displayName: user.displayName,
      role: user.role,
      status: asStatus(row.status),
      createdAt: new Date(row.createdAt).toISOString(),
    });
  }
  return { items };
}

async function loadOpenRequest(id: string) {
  try {
    const row = await prisma.passwordReset.findUnique({ where: { id } });
    if (!row || !isOpen(row)) return null;
    return row;
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("loadOpenRequest");
    const row = memoryStore().passwordResets.find((item) => item.id === id);
    if (!row || !isOpen(row)) return null;
    return row;
  }
}

async function markRequest(
  id: string,
  data: { status: PasswordResetStatus; usedAt?: Date | null; tokenHash?: string; expiresAt?: Date },
) {
  try {
    await prisma.passwordReset.update({
      where: { id },
      data: {
        status: data.status,
        ...(data.usedAt !== undefined ? { usedAt: data.usedAt } : {}),
        ...(data.tokenHash ? { tokenHash: data.tokenHash } : {}),
        ...(data.expiresAt ? { expiresAt: data.expiresAt } : {}),
      },
    });
    return;
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("markRequest");
    const row = memoryStore().passwordResets.find((item) => item.id === id);
    if (!row) return;
    row.status = data.status;
    if (data.usedAt !== undefined) row.usedAt = data.usedAt ? data.usedAt.toISOString() : null;
    if (data.tokenHash) row.tokenHash = data.tokenHash;
    if (data.expiresAt) row.expiresAt = data.expiresAt.toISOString();
  }
}

export async function sendPasswordForRequest(id: string, password: string) {
  const row = await loadOpenRequest(id);
  if (!row) return { error: "missing" as const };
  const user = await findStaffByEmail(row.email);
  if (!user || !canRequestReset(user.role)) return { error: "missing" as const };

  const updated = await updateOwnProfile(row.email, { password });
  if (!updated.item) return { error: "missing" as const };

  const now = new Date();
  await markRequest(row.id, { status: "DONE", usedAt: now });
  await closeOtherOpenRequests(row.email, row.id);

  const mail = await sendAccountMail({
    kind: "RESET",
    toEmail: row.email,
    relatedEmail: row.email,
    actionUrl: "",
    subject: "Your Migrant Helpdesk password",
    body: [
      "Super Admin set a new password for your Migrant Helpdesk account.",
      `Email: ${row.email}`,
      `Password: ${password}`,
      "",
      "Sign in with this password. You can change it later from your profile.",
    ].join("\n"),
  });

  return {
    ok: true as const,
    email: row.email,
    password,
    sent: mail.sent,
  };
}

export async function sendResetOptionForRequest(id: string, request?: Request) {
  const row = await loadOpenRequest(id);
  if (!row) return { error: "missing" as const };
  const user = await findStaffByEmail(row.email);
  if (!user || !canRequestReset(user.role)) return { error: "missing" as const };

  const token = newActionToken();
  const expiresAt = new Date(Date.now() + TTL_MS);
  await markRequest(row.id, {
    status: "RESET_SENT",
    tokenHash: hashToken(token),
    expiresAt,
  });

  const actionUrl = `${appBaseUrl(request)}/staff/reset?token=${token}`;
  const mail = await sendAccountMail({
    kind: "RESET",
    toEmail: row.email,
    relatedEmail: row.email,
    actionUrl,
    subject: "Reset your Migrant Helpdesk password",
    body: [
      "Super Admin sent a password reset for your Migrant Helpdesk account.",
      `Email: ${row.email}`,
      "",
      "Open this link to choose a new password:",
      actionUrl,
      "",
      "This link expires in 48 hours.",
    ].join("\n"),
  });

  return {
    ok: true as const,
    email: row.email,
    resetUrl: actionUrl,
    sent: mail.sent,
  };
}

async function closeOtherOpenRequests(email: string, keepId: string) {
  try {
    await prisma.passwordReset.updateMany({
      where: { email, id: { not: keepId }, usedAt: null },
      data: { status: "DONE", usedAt: new Date() },
    });
    return;
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("closeOtherOpenRequests");
    const now = new Date().toISOString();
    for (const row of memoryStore().passwordResets) {
      if (row.email === email && row.id !== keepId && !row.usedAt) {
        row.status = "DONE";
        row.usedAt = now;
      }
    }
  }
}

export async function completePasswordReset(token: string, password: string) {
  const tokenHash = hashToken(token);
  const now = new Date();
  let email: string | null = null;
  let requestId: string | null = null;
  try {
    const row = await prisma.passwordReset.findUnique({ where: { tokenHash } });
    if (!row || row.usedAt || row.expiresAt < now || asStatus(row.status) !== "RESET_SENT") {
      return { error: "invalid" as const };
    }
    email = row.email;
    requestId = row.id;
    await prisma.passwordReset.update({
      where: { id: row.id },
      data: { usedAt: now, status: "DONE" },
    });
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("completePasswordReset");
    const row = memoryStore().passwordResets.find((item) => item.tokenHash === tokenHash);
    if (!row || row.usedAt || new Date(row.expiresAt) < now || asStatus(row.status) !== "RESET_SENT") {
      return { error: "invalid" as const };
    }
    email = row.email;
    requestId = row.id;
    row.usedAt = now.toISOString();
    row.status = "DONE";
  }
  if (!email) return { error: "invalid" as const };
  const result = await updateOwnProfile(email, { password });
  if (!result.item) return { error: "invalid" as const };
  if (requestId) await closeOtherOpenRequests(email, requestId);
  return { ok: true as const };
}

export async function notifyStaffVerification(input: {
  email: string;
  displayName: string;
  role: string;
  languagePref: string;
  deskKind?: string;
  phone?: string;
  organization?: string;
}, request?: Request) {
  const actionUrl = `${appBaseUrl(request)}/staff/super/people`;
  await sendStaffMail({
    kind: "VERIFY",
    relatedEmail: input.email,
    actionUrl,
    subject: `Verify registration: ${input.email}`,
    body: [
      "A new account needs Super Admin verification.",
      `Name: ${input.displayName}`,
      `Email: ${input.email}`,
      `Role: ${input.role}`,
      `Language: ${input.languagePref}`,
      `Desk: ${input.deskKind ?? ""}`,
      `Phone: ${input.phone ?? ""}`,
      `Organization: ${input.organization ?? ""}`,
      "",
      "Admit or reject the account here:",
      actionUrl,
    ].join("\n"),
  });
}
