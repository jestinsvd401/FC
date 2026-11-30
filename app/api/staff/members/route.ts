import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { admitSchema, listQuerySchema } from "@/lib/admin-schemas";
import { jsonError, readJson } from "@/lib/http";
import { listStaffMembers, setStaffAdmission } from "@/lib/staff-data";

export async function GET(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const parsed = listQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams.entries()),
  );
  if (!parsed.success) return jsonError("Validation failed", 400);
  return NextResponse.json(
    await listStaffMembers(parsed.data.q ?? "", parsed.data.page, parsed.data.pageSize),
  );
}

export async function PATCH(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const parsed = await readJson(request, admitSchema);
  if ("error" in parsed) return parsed.error;
  const result = await setStaffAdmission(parsed.data.id, parsed.data.staffStatus);
  if (!result.item) return jsonError("Not found", 404);
  return NextResponse.json(result);
}
