import { isMissingDatabase } from "@/lib/db-errors";
import { hashToken, newActionToken, sendStaffMail } from "@/lib/mail";
import { memoryStore, newId } from "@/lib/memory-store";
import { prisma } from "@/lib/prisma";
import { findStaffByEmail, updateOwnProfile } from "@/lib/staff-data";
import { appBaseUrl } from "@/lib/super-admin-account";

const TTL_MS = 1000 * 60 * 60 * 48;

export async function requestPasswordReset(emailRaw: string, request?: Request) {
  const email = emailRaw.trim().toLowerCase();
  const user = await findStaffByEmail(email);
  if (!user) return { ok: true as const };
  const token = newActionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + TTL_MS);
  try {
    await prisma.passwordReset.create({
      data: { email, tokenHash, expiresAt },
    });
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("requestPasswordReset");
    memoryStore().passwordResets.unshift({
      id: newId(),
      email,
      tokenHash,
      expiresAt: expiresAt.toISOString(),
      usedAt: null,
    });
  }
  const actionUrl = `${appBaseUrl(request)}/staff/reset?token=${token}`;
  await sendStaffMail({
    kind: "RESET",
    relatedEmail: email,
    actionUrl,
    subject: `Forgot password: ${email}`,
    body: [
      "A staff member requested a password reset.",
      `Account: ${email}`,
      `Name: ${user.displayName}`,
      `Role: ${user.role}`,
      "",
      "Open this link to set a new password (do not reply with a password):",
      actionUrl,
      "",
      "This message is delivered only to Super Admin.",
    ].join("\n"),
  });
  return { ok: true as const };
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
    subject: `Verify staff registration: ${input.email}`,
    body: [
      "A new staff account needs Super Admin verification.",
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
