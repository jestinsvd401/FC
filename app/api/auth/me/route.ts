import { NextResponse } from "next/server";
import { getSession, requireAccount } from "@/lib/admin-auth";
import { jsonError } from "@/lib/http";
import { findStaffByEmail } from "@/lib/staff-data";

export async function GET() {
  const denied = await requireAccount();
  if (denied) return denied;
  const session = await getSession();
  if (!session.email) return jsonError("Staff only", 401);
  const user = await findStaffByEmail(session.email);
  if (!user) return jsonError("Not found", 404);
  return NextResponse.json({
    item: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      languagePref: user.languagePref,
      staffStatus: user.staffStatus,
      deskKind: "deskKind" in user ? user.deskKind : "COUNSELOR",
      phone: user.phone,
      organization: user.organization,
    },
  });
}
