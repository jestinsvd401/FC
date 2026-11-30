import { NextResponse } from "next/server";
import { getSession, requireAccount } from "@/lib/admin-auth";
import { jsonError } from "@/lib/http";
import { findStaffByEmail } from "@/lib/staff-data";
import { listWorkerChats } from "@/lib/support-data";

export async function GET() {
  const denied = await requireAccount();
  if (denied) return denied;
  const session = await getSession();
  if (session.role !== "WORKER" || !session.email) return jsonError("Users only", 403);
  const user = await findStaffByEmail(session.email);
  if (!user) return jsonError("Not found", 404);
  return NextResponse.json(await listWorkerChats(user.id));
}
