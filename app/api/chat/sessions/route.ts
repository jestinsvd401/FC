import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { chatActivateSchema, chatCreateSchema } from "@/lib/admin-schemas";
import { getSession, requireAdmittedStaff } from "@/lib/admin-auth";
import { jsonError, readJson } from "@/lib/http";
import { isDeskKind } from "@/lib/desk";
import { findStaffByEmail } from "@/lib/staff-data";
import {
  activateChatSession,
  createChatSession,
  getChatSession,
} from "@/lib/support-data";
import { randomBytes } from "node:crypto";

async function visitorKeyFromCookie() {
  const jar = await cookies();
  const existing = jar.get("mh_visitor")?.value;
  if (existing && existing.length >= 8) return existing;
  const next = randomBytes(12).toString("hex");
  jar.set("mh_visitor", next, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return next;
}

export async function GET(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return jsonError("id required");
    return NextResponse.json(await getChatSession(id));
  } catch (error) {
    console.error(error);
    return jsonError("Could not load session", 500);
  }
}

export async function POST(request: Request) {
  try {
    const parsed = await readJson(request, chatCreateSchema);
    if ("error" in parsed) return parsed.error;
    const visitorKey = parsed.data.visitorKey || (await visitorKeyFromCookie());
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
    const denied = await requireAdmittedStaff();
    if (denied) return denied;
    const parsed = await readJson(request, chatActivateSchema);
    if ("error" in parsed) return parsed.error;
    const session = await getSession();
    if (!session.email) return jsonError("Staff only", 401);
    const staff = await findStaffByEmail(session.email);
    if (!staff || !isDeskKind(staff.deskKind ?? "COUNSELOR")) {
      return jsonError("Staff only", 403);
    }
    return NextResponse.json(await activateChatSession(parsed.data.id, { ...staff, deskKind: staff.deskKind ?? "COUNSELOR" }));
  } catch (error) {
    console.error(error);
    return jsonError("Could not activate session", 500);
  }
}
