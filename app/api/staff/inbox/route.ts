import { NextResponse } from "next/server";
import { getSession, requireRegisteredStaff } from "@/lib/admin-auth";
import { jsonError } from "@/lib/http";
import { findStaffByEmail } from "@/lib/staff-data";
import { listStaffInbox } from "@/lib/support-data";

export async function GET() {
  const denied = await requireRegisteredStaff();
  if (denied) return denied;
  const session = await getSession();
  if (!session.email) return jsonError("Staff only", 401);
  const staff = await findStaffByEmail(session.email);
  if (!staff) return jsonError("Not found", 404);
  return NextResponse.json(
    await listStaffInbox({
      id: staff.id,
      role: staff.role,
      languagePref: staff.languagePref,
      deskKind: staff.deskKind ?? "COUNSELOR",
    }),
  );
}
