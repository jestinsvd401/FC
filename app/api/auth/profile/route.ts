import { NextResponse } from "next/server";
import { getSession, requireAccount, setStaffSession } from "@/lib/admin-auth";
import { profileSchema } from "@/lib/admin-schemas";
import { jsonError, readJson } from "@/lib/http";
import { findStaffByEmail, updateOwnProfile } from "@/lib/staff-data";

export async function PATCH(request: Request) {
  const denied = await requireAccount();
  if (denied) return denied;
  const session = await getSession();
  if (!session.email) return jsonError("Staff only", 401);
  const parsed = await readJson(request, profileSchema);
  if ("error" in parsed) return parsed.error;
  const result = await updateOwnProfile(session.email, parsed.data);
  if (!result.item) return jsonError("Not found", 404);
  const latest = await findStaffByEmail(session.email);
  if (latest) {
    await setStaffSession(latest.email, latest.role, latest.staffStatus);
  }
  return NextResponse.json(result);
}
