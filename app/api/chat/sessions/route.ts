import { NextResponse } from "next/server";
import { chatActivateSchema, chatCreateSchema } from "@/lib/admin-schemas";
import { getSession, requireAdmin, requireRegisteredStaff } from "@/lib/admin-auth";
import { isPendingStaffApplication } from "@/lib/chat-rules";
import { jsonError, readJson } from "@/lib/http";
import { isDeskKind } from "@/lib/desk";
import { findStaffByEmail } from "@/lib/staff-data";
import { listOwnChats, loadAccessibleChat } from "@/lib/chat-access";
import {
  acceptStaffApplication,
  activateChatSession,
  connectChatToStaff,
  createChatSession,
  createStaffApplication,
} from "@/lib/support-data";
import { visitorKeyFromCookie } from "@/lib/visitor";

export async function GET(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json(await listOwnChats());
    const loaded = await loadAccessibleChat(id);
    if ("error" in loaded) return jsonError("Not found", 404);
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
    if (parsed.data.staffId) {
      if (auth.role !== "WORKER" || auth.status !== "ADMITTED" || !workerId) {
        return jsonError("Users only", 403);
      }
      const result = await createStaffApplication(
        parsed.data.language,
        parsed.data.kind,
        parsed.data.staffId,
        workerId,
      );
      if ("error" in result) {
        return jsonError(result.error === "staff" ? "Registered staff not found" : "User not found", 404);
      }
      return NextResponse.json(result);
    }
    if (auth.role === "WORKER") {
      if (auth.status !== "ADMITTED" || !workerId) {
        return jsonError("Users only", 403);
      }
      return NextResponse.json(
        await createChatSession(parsed.data.language, parsed.data.kind, "", workerId),
      );
    }
    const visitorKey = await visitorKeyFromCookie();
    return NextResponse.json(
      await createChatSession(parsed.data.language, parsed.data.kind, visitorKey),
    );
  } catch (error) {
    console.error(error);
    return jsonError("Could not create session", 500);
  }
}

export async function PATCH(request: Request) {
  try {
    const parsed = await readJson(request, chatActivateSchema);
    if ("error" in parsed) return parsed.error;
    const session = await getSession();
    if (!session.email) return jsonError("Staff only", 401);
    const staff = await findStaffByEmail(session.email);
    if (!staff) return jsonError("Staff only", 401);

    if (parsed.data.staffId) {
      const denied = await requireAdmin();
      if (denied) return denied;
      const result = await connectChatToStaff(parsed.data.id, parsed.data.staffId, {
        id: staff.id,
        role: staff.role,
      });
      if ("error" in result) {
        if (result.error === "missing") return jsonError("Not found", 404);
        if (result.error === "staff") return jsonError("Registered staff not found", 404);
        return jsonError("Forbidden", 403);
      }
      return NextResponse.json(result);
    }

    const denied = await requireRegisteredStaff();
    if (denied) return denied;
    if (!isDeskKind(staff.deskKind ?? "COUNSELOR")) {
      return jsonError("Staff only", 403);
    }
    const loaded = await loadAccessibleChat(parsed.data.id);
    if ("error" in loaded) return jsonError("Not found", 404);
    if (staff.role === "LANGUAGE_STAFF" && loaded.session && isPendingStaffApplication(loaded.session)) {
      const accepted = await acceptStaffApplication(parsed.data.id, {
        ...staff,
        deskKind: staff.deskKind ?? "COUNSELOR",
      });
      if ("error" in accepted) {
        if (accepted.error === "missing") return jsonError("Not found", 404);
        if (accepted.error === "not-pending") return jsonError("Not a pending application", 400);
        return jsonError("Forbidden", 403);
      }
      return NextResponse.json(accepted);
    }
    return NextResponse.json(await activateChatSession(parsed.data.id, { ...staff, deskKind: staff.deskKind ?? "COUNSELOR" }));
  } catch (error) {
    console.error(error);
    return jsonError("Could not activate session", 500);
  }
}
