import { cookies } from "next/headers";
import { getSession } from "@/lib/admin-auth";
import { findStaffByEmail } from "@/lib/staff-data";
import { getChatSession } from "@/lib/support-data";
import type { ChatSessionRecord } from "@/types/support";

function visitorEmail(visitorKey: string) {
  const safe = visitorKey.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "guest";
  return `anon.${safe}@helpdesk.local`;
}

export async function canAccessChat(session: ChatSessionRecord) {
  const auth = await getSession();
  if (auth.role === "SUPER_ADMIN" && auth.status === "ADMITTED") return true;
  if (auth.role === "ADMIN") return false;
  if (auth.email) {
    const user = await findStaffByEmail(auth.email);
    if (!user) return false;
    if (auth.role === "WORKER" && session.workerId === user.id) return true;
    if (auth.role === "LANGUAGE_STAFF" && auth.status === "ADMITTED") {
      if (session.volunteerId === user.id) return true;
      return (
        !session.volunteerId &&
        session.language === user.languagePref &&
        session.serviceKind === (user.deskKind ?? "COUNSELOR")
      );
    }
  }
  const jar = await cookies();
  const visitorKey = jar.get("mh_visitor")?.value;
  if (!visitorKey) return false;
  const anon = await findStaffByEmail(visitorEmail(visitorKey));
  return Boolean(anon && session.workerId === anon.id);
}

export async function loadAccessibleChat(id: string) {
  const loaded = await getChatSession(id);
  if (!loaded.session) return { error: "missing" as const };
  if (!(await canAccessChat(loaded.session))) return { error: "forbidden" as const };
  return loaded;
}
