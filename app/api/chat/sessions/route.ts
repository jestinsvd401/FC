import { NextResponse } from "next/server";
import { chatActivateSchema, chatCreateSchema } from "@/lib/admin-schemas";
import { getSession, requireRegisteredStaff } from "@/lib/admin-auth";
import { jsonError, readJson } from "@/lib/http";
import { isDeskKind } from "@/lib/desk";
import { findStaffByEmail } from "@/lib/staff-data";
import { loadAccessibleChat } from "@/lib/chat-access";
import { activateChatSession, createChatSession } from "@/lib/support-data";
import { visitorKeyFromCookie } from "@/lib/visitor";

export async function GET(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return jsonError("id required");
    const loaded = await loadAccessibleChat(id);
    if ("error" in loaded) {
      return jsonError(loaded.error === "missing" ? "Not found" : "Forbidden", loaded.error === "missing" ? 404 : 403);
    }
    return NextResponse.json(loaded);
  } catch (error) {
    console.error(error);
    return jsonError("Could not load session", 500);
  }
}

export async function POST(request: Request) {
  try {
    const parsed = await readJson(request, chatCreateSchema);
    if ("error" in parsed) return parsed.error;
    const auth = await getSession();
    let workerId: string | undefined;
    if (auth.role === "WORKER" && auth.email) {
      const user = await findStaffByEmail(auth.email);
      workerId = user?.id;
    }
    const visitorKey = parsed.data.visitorKey || (await visitorKeyFromCookie());
    return NextResponse.json(
      await createChatSession(parsed.data.language, parsed.data.kind, visitorKey, workerId),
    );
  } catch (error) {
    console.error(error);
    return jsonError("Could not create session", 500);
  }
}

export async function PATCH(request: Request) {
  try {
    const denied = await requireRegisteredStaff();
    if (denied) return denied;
    const parsed = await readJson(request, chatActivateSchema);
    if ("error" in parsed) return parsed.error;
    const session = await getSession();
    if (!session.email) return jsonError("Staff only", 401);
    const staff = await findStaffByEmail(session.email);
    if (!staff || !isDeskKind(staff.deskKind ?? "COUNSELOR")) {
      return jsonError("Staff only", 403);
    }
    const loaded = await loadAccessibleChat(parsed.data.id);
    if ("error" in loaded) {
      return jsonError(loaded.error === "missing" ? "Not found" : "Forbidden", loaded.error === "missing" ? 404 : 403);
    }
    return NextResponse.json(await activateChatSession(parsed.data.id, { ...staff, deskKind: staff.deskKind ?? "COUNSELOR" }));
  } catch (error) {
    console.error(error);
    return jsonError("Could not activate session", 500);
  }
}
