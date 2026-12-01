import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSession, requireAccount } from "@/lib/admin-auth";
import { jsonError } from "@/lib/http";
import { findStaffByEmail } from "@/lib/staff-data";
import { listUserHistory } from "@/lib/support-data";

export async function GET() {
  const denied = await requireAccount();
  if (denied) return denied;
  const session = await getSession();
  if (session.role !== "WORKER" || !session.email) return jsonError("Users only", 403);
  const user = await findStaffByEmail(session.email);
  if (!user) return jsonError("Not found", 404);
  const visitorKey = (await cookies()).get("mh_visitor")?.value ?? null;
  return NextResponse.json(await listUserHistory(user.id, visitorKey));
}
