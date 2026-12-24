import { cookies } from "next/headers";
import { getSession } from "@/lib/admin-auth";
import { canSendStaffReply, canViewChat, type ChatViewer } from "@/lib/chat-rules";
import { findStaffByEmail } from "@/lib/staff-data";
import { getChatSession, listWorkerChats } from "@/lib/support-data";
import type { ChatSessionRecord } from "@/types/support";

function visitorEmail(visitorKey: string) {
  const safe = visitorKey.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "guest";
  return `anon.${safe}@helpdesk.local`;
}

async function currentViewer(): Promise<ChatViewer> {
  const auth = await getSession();
  const viewer: ChatViewer = { role: auth.role, status: auth.status, userId: null, visitorWorkerId: null };
  if (auth.email) {
    const user = await findStaffByEmail(auth.email);
    if (user) viewer.userId = user.id;
  }
  // Cookie identity is only for anonymous visitors. A signed-in account must not
  // inherit another person's guest thread from a shared browser.
  if (!viewer.userId) {
    const jar = await cookies();
    const visitorKey = jar.get("mh_visitor")?.value;
    if (visitorKey) {
      const anon = await findStaffByEmail(visitorEmail(visitorKey));
      viewer.visitorWorkerId = anon?.id ?? null;
    }
  }
  return viewer;
}

export async function canAccessChat(session: ChatSessionRecord) {
  return canViewChat(session, await currentViewer());
}

export async function canReplyAsStaff(session: ChatSessionRecord) {
  return canSendStaffReply(session, await currentViewer());
}

export async function loadAccessibleChat(id: string) {
  const loaded = await getChatSession(id);
  if (!loaded.session) return { error: "missing" as const };
  if (!(await canAccessChat(loaded.session))) return { error: "forbidden" as const };
  return loaded;
}

/** Threads owned by the current registered user, or the anonymous visitor cookie. */
export async function listOwnChats() {
  const viewer = await currentViewer();
  const ownerId =
    viewer.role === "WORKER" && viewer.userId
      ? viewer.userId
      : viewer.userId
        ? null
        : viewer.visitorWorkerId;
  if (!ownerId) return { items: [] as ChatSessionRecord[], source: "catalog" as const };
  return listWorkerChats(ownerId);
}
