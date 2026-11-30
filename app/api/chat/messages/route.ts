import { NextResponse } from "next/server";
import { chatMessageSchema } from "@/lib/admin-schemas";
import { getSession } from "@/lib/admin-auth";
import { jsonError, readJson } from "@/lib/http";
import { isStaffRole } from "@/lib/staff-roles";
import { findStaffByEmail } from "@/lib/staff-data";
import { loadAccessibleChat } from "@/lib/chat-access";
import { addMessage, listMessages } from "@/lib/support-data";

export async function GET(request: Request) {
  try {
    const sessionId = new URL(request.url).searchParams.get("sessionId");
    if (!sessionId) return jsonError("sessionId required");
    const loaded = await loadAccessibleChat(sessionId);
    if ("error" in loaded) {
      return jsonError(loaded.error === "missing" ? "Not found" : "Forbidden", loaded.error === "missing" ? 404 : 403);
    }
    return NextResponse.json({ messages: await listMessages(sessionId) });
  } catch (error) {
    console.error(error);
    return jsonError("Could not load messages", 500);
  }
}

export async function POST(request: Request) {
  try {
    const parsed = await readJson(request, chatMessageSchema);
    if ("error" in parsed) return parsed.error;
    const loaded = await loadAccessibleChat(parsed.data.sessionId);
    if ("error" in loaded) {
      return jsonError(loaded.error === "missing" ? "Session not found" : "Forbidden", loaded.error === "missing" ? 404 : 403);
    }
    if (!loaded.session) return jsonError("Session not found", 404);

    const auth = await getSession();
    const isStaff = isStaffRole(auth.role) && auth.status === "ADMITTED";
    if (isStaff) {
      const staff = auth.email ? await findStaffByEmail(auth.email) : null;
      if (!staff) return jsonError("Staff only", 401);
      const assigned = loaded.session.volunteerId === staff.id;
      const matchingDesk =
        staff.role === "LANGUAGE_STAFF" &&
        staff.staffStatus === "ADMITTED" &&
        staff.languagePref === loaded.session.language &&
        (staff.deskKind ?? "COUNSELOR") === loaded.session.serviceKind;
      const superAdmin = staff.role === "SUPER_ADMIN";
      if (!assigned && !matchingDesk && !superAdmin) {
        return jsonError("Not linked to this conversation", 403);
      }
      const staffMessage = await addMessage(parsed.data.sessionId, parsed.data.body.trim(), "staff");
      return NextResponse.json({ messages: await listMessages(parsed.data.sessionId), last: staffMessage });
    }

    const visitorMessage = await addMessage(parsed.data.sessionId, parsed.data.body.trim(), "visitor");
    return NextResponse.json({ messages: await listMessages(parsed.data.sessionId), last: visitorMessage });
  } catch (error) {
    console.error(error);
    return jsonError("Could not send message", 500);
  }
}
