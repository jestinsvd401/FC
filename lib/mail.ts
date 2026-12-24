import { createHash, randomBytes } from "node:crypto";
import { isMissingDatabase } from "@/lib/db-errors";
import { memoryStore, newId, type MailOutboxRecord } from "@/lib/memory-store";
import { prisma } from "@/lib/prisma";
import { notifyInboxEmail } from "@/lib/super-admin-account";

export type MailKind = "VERIFY" | "RESET" | "PASSWORD";

export function newActionToken() {
  return randomBytes(32).toString("hex");
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function deliverMail(to: string, subject: string, body: string) {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return false;
  const from = process.env.MAIL_FROM?.trim() || "Migrant Helpdesk <onboarding@resend.dev>";
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, text: body }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function sendAccountMail(input: {
  kind: MailKind;
  toEmail: string;
  subject: string;
  body: string;
  relatedEmail: string;
  actionUrl: string;
  deliverBody?: string;
}) {
  const toEmail = input.toEmail.trim().toLowerCase();
  const sent = await deliverMail(toEmail, input.subject, input.deliverBody ?? input.body);
  const record = {
    kind: input.kind,
    toEmail,
    subject: input.subject,
    body: input.body,
    relatedEmail: input.relatedEmail.toLowerCase(),
    actionUrl: input.actionUrl,
    sentAt: sent ? new Date() : null,
  };
  try {
    const item = await prisma.mailOutbox.create({
      data: record,
    });
    return { item, sent, toEmail };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("sendAccountMail");
    const item: MailOutboxRecord = {
      id: newId(),
      kind: input.kind,
      toEmail,
      subject: input.subject,
      body: input.body,
      relatedEmail: record.relatedEmail,
      actionUrl: input.actionUrl,
      sentAt: record.sentAt ? record.sentAt.toISOString() : null,
      createdAt: new Date().toISOString(),
    };
    memoryStore().mailOutbox.unshift(item);
    return { item, sent, toEmail };
  }
}

export async function sendStaffMail(input: {
  kind: MailKind;
  subject: string;
  body: string;
  relatedEmail: string;
  actionUrl: string;
}) {
  return sendAccountMail({
    ...input,
    toEmail: notifyInboxEmail(),
  });
}

export async function listStaffMail() {
  try {
    const items = await prisma.mailOutbox.findMany({
      orderBy: { createdAt: "desc" },
      take: 80,
    });
    return { items, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listStaffMail");
    return { items: memoryStore().mailOutbox, source: "catalog" as const };
  }
}
