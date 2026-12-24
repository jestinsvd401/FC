import { randomBytes } from "node:crypto";
import { Role } from "@prisma/client";
import { isMissingDatabase, isMissingTable } from "@/lib/db-errors";
import { hashToken, newActionToken, sendAccountMail, sendStaffMail } from "@/lib/mail";
import { memoryStore, newId, type PasswordResetRequestRecord } from "@/lib/memory-store";
import { prisma } from "@/lib/prisma";
import { findStaffByEmail, updateOwnProfile } from "@/lib/staff-data";
import { canRequestSuperAdminReset } from "@/lib/staff-roles";
import { appBaseUrl } from "@/lib/super-admin-account";

const TTL_MS = 1000 * 60 * 60 * 48;
const PENDING = "PENDING";
const SENT_PASSWORD = "SENT_PASSWORD";
const SENT_RESET = "SENT_RESET";
const ISSUED_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

export type PublicPasswordResetRequest = {
  id: string;
  email: string;
  displayName: string;
  role: string;
  createdAt: string;
};

let ensuredRequestsTable = false;

function dbUnavailable(error: unknown) {
  return isMissingDatabase(error) || isMissingTable(error);
}

export function newIssuedPassword() {
  const bytes = randomBytes(12);
  return Array.from(bytes, (byte) => ISSUED_ALPHABET[byte % ISSUED_ALPHABET.length]).join("");
}

export function passwordIssuedOutboxBody(email: string) {
  return [
    "A password was issued for this account.",
    `Account: ${email}`,
    "The password is not stored. Share it privately if email did not send.",
    "Do not reply with a password.",
  ].join("\n");
}

export function resetIssuedOutboxBody(email: string) {
  return [
    "A password reset link was issued for this account.",
    `Account: ${email}`,
    "The reset link is not stored in this mailbox.",
    "Do not reply with a password.",
  ].join("\n");
}

function toPublic(row: {
  id: string;
  email: string;
  displayName: string;
  role: string;
  createdAt: Date | string;
}): PublicPasswordResetRequest {
  return {
    id: row.id,
    email: row.email,
    displayName: row.displayName,
    role: row.role,
    createdAt: typeof row.createdAt === "string" ? row.createdAt : row.createdAt.toISOString(),
  };
}

async function ensureRequestTable() {
  if (ensuredRequestsTable) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "password_reset_requests" (
        "id" TEXT NOT NULL,
        "user_id" TEXT NOT NULL,
        "email" TEXT NOT NULL,
        "display_name" TEXT NOT NULL,
        "role" "Role" NOT NULL,
        "status" TEXT NOT NULL DEFAULT 'PENDING',
        "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "resolved_at" TIMESTAMP(3),
        CONSTRAINT "password_reset_requests_pkey" PRIMARY KEY ("id")
      )
    `);
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "password_reset_requests_status_created_at_idx" ON "password_reset_requests"("status", "created_at")`,
    );
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "password_reset_requests_email_idx" ON "password_reset_requests"("email")`,
    );
    ensuredRequestsTable = true;
  } catch (error) {
    if (!dbUnavailable(error)) console.error("ensurePasswordResetRequestTable");
  }
}

async function upsertPendingRequest(user: {
  id: string;
  email: string;
  displayName: string;
  role: string;
}) {
  await ensureRequestTable();
  const now = new Date();
  try {
    const existing = await prisma.passwordResetRequest.findFirst({
      where: { email: user.email, status: PENDING },
      orderBy: { createdAt: "desc" },
    });
    if (existing) {
      const row = await prisma.passwordResetRequest.update({
        where: { id: existing.id },
        data: {
          userId: user.id,
          displayName: user.displayName,
          role: user.role as Role,
          createdAt: now,
        },
      });
      return toPublic(row);
    }
    const row = await prisma.passwordResetRequest.create({
      data: {
        userId: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role as Role,
        status: PENDING,
      },
    });
    return toPublic(row);
  } catch (error) {
    if (!dbUnavailable(error)) console.error("upsertPendingRequest");
    const store = memoryStore().passwordResetRequests;
    const existing = store.find((item) => item.email === user.email && item.status === PENDING);
    if (existing) {
      existing.userId = user.id;
      existing.displayName = user.displayName;
      existing.role = user.role as PasswordResetRequestRecord["role"];
      existing.createdAt = now.toISOString();
      return toPublic(existing);
    }
    const item: PasswordResetRequestRecord = {
      id: newId(),
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role as PasswordResetRequestRecord["role"],
      status: PENDING,
      createdAt: now.toISOString(),
      resolvedAt: null,
    };
    store.unshift(item);
    return toPublic(item);
  }
}

async function findPendingRequest(id: string) {
  await ensureRequestTable();
  try {
    const row = await prisma.passwordResetRequest.findUnique({ where: { id } });
    if (!row || row.status !== PENDING) return null;
    return row;
  } catch (error) {
    if (!dbUnavailable(error)) console.error("findPendingRequest");
    const row = memoryStore().passwordResetRequests.find((item) => item.id === id);
    if (!row || row.status !== PENDING) return null;
    return row;
  }
}

async function resolveRequest(id: string, status: typeof SENT_PASSWORD | typeof SENT_RESET) {
  const now = new Date();
  try {
    await prisma.passwordResetRequest.update({
      where: { id },
      data: { status, resolvedAt: now },
    });
  } catch (error) {
    if (!dbUnavailable(error)) console.error("resolveRequest");
    const row = memoryStore().passwordResetRequests.find((item) => item.id === id);
    if (row) {
      row.status = status;
      row.resolvedAt = now.toISOString();
    }
  }
}

async function storeResetToken(email: string, tokenHash: string, expiresAt: Date) {
  try {
    await prisma.passwordReset.create({
      data: { email, tokenHash, expiresAt },
    });
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("storeResetToken");
    memoryStore().passwordResets.unshift({
      id: newId(),
      email,
      tokenHash,
      expiresAt: expiresAt.toISOString(),
      usedAt: null,
    });
  }
}

export async function requestPasswordReset(emailRaw: string, request?: Request) {
  const email = emailRaw.trim().toLowerCase();
  const user = await findStaffByEmail(email);
  if (!user || !canRequestSuperAdminReset(user.role)) return { ok: true as const };
  await upsertPendingRequest({
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
  });
  const actionUrl = `${appBaseUrl(request)}/staff/super`;
  await sendStaffMail({
    kind: "RESET",
    relatedEmail: email,
    actionUrl,
    subject: `Password reset request: ${email}`,
    body: [
      "An administrator, user, or registered staff asked Super Admin to reset a password.",
      `Account: ${email}`,
      `Name: ${user.displayName}`,
      `Role: ${user.role}`,
      "",
      "Open the Super Admin dashboard to send a password or a reset link.",
      actionUrl,
      "",
      "Do not reply with a password. Passwords are never stored in this mailbox.",
    ].join("\n"),
  });
  return { ok: true as const };
}

export async function listPendingPasswordResetRequests() {
  await ensureRequestTable();
  try {
    const rows = await prisma.passwordResetRequest.findMany({
      where: { status: PENDING },
      orderBy: { createdAt: "desc" },
      take: 80,
    });
    return { items: rows.map(toPublic), source: "postgres" as const };
  } catch (error) {
    if (!dbUnavailable(error)) console.error("listPendingPasswordResetRequests");
    const items = memoryStore()
      .passwordResetRequests.filter((item) => item.status === PENDING)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toPublic);
    return { items, source: "catalog" as const };
  }
}

export async function sendPasswordForRequest(id: string, password?: string) {
  const row = await findPendingRequest(id);
  if (!row) return { error: "missing" as const };
  const issued = password?.trim() || newIssuedPassword();
  if (issued.length < 4 || issued.length > 72) return { error: "invalid" as const };
  const result = await updateOwnProfile(row.email, { password: issued });
  if (!result.item) return { error: "missing" as const };
  await resolveRequest(row.id, SENT_PASSWORD);
  const mailed = (
    await sendAccountMail({
      kind: "PASSWORD",
      toEmail: row.email,
      relatedEmail: row.email,
      actionUrl: "",
      subject: "Migrant Helpdesk password",
      body: passwordIssuedOutboxBody(row.email),
      deliverBody: [
        "Super Admin set a new password for your Migrant Helpdesk account.",
        `Account: ${row.email}`,
        `Password: ${issued}`,
        "",
        "Sign in, then change this password in your profile if you want.",
        "Do not reply with a password.",
      ].join("\n"),
    })
  ).sent;
  return { ok: true as const, mailed, issuedPassword: issued, email: row.email };
}

export async function sendResetForRequest(id: string, request?: Request) {
  const row = await findPendingRequest(id);
  if (!row) return { error: "missing" as const };
  const token = newActionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + TTL_MS);
  await storeResetToken(row.email, tokenHash, expiresAt);
  await resolveRequest(row.id, SENT_RESET);
  const resetUrl = `${appBaseUrl(request)}/staff/reset?token=${token}`;
  const mailed = (
    await sendAccountMail({
      kind: "RESET",
      toEmail: row.email,
      relatedEmail: row.email,
      actionUrl: "",
      subject: "Migrant Helpdesk password reset",
      body: resetIssuedOutboxBody(row.email),
      deliverBody: [
        "Super Admin sent a password reset link for your Migrant Helpdesk account.",
        `Account: ${row.email}`,
        "",
        "Open this link to set a new password:",
        resetUrl,
        "",
        "Do not reply with a password.",
      ].join("\n"),
    })
  ).sent;
  return { ok: true as const, mailed, resetUrl, email: row.email };
}

export async function completePasswordReset(token: string, password: string) {
  const tokenHash = hashToken(token);
  const now = new Date();
  let email: string | null = null;
  try {
    const row = await prisma.passwordReset.findUnique({ where: { tokenHash } });
    if (!row || row.usedAt || row.expiresAt < now) return { error: "invalid" as const };
    email = row.email;
    await prisma.passwordReset.update({
      where: { id: row.id },
      data: { usedAt: now },
    });
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("completePasswordReset");
    const row = memoryStore().passwordResets.find((item) => item.tokenHash === tokenHash);
    if (!row || row.usedAt || new Date(row.expiresAt) < now) return { error: "invalid" as const };
    email = row.email;
    row.usedAt = now.toISOString();
  }
  if (!email) return { error: "invalid" as const };
  const result = await updateOwnProfile(email, { password });
  if (!result.item) return { error: "invalid" as const };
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
