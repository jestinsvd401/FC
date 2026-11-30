import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { listStaffMail } from "@/lib/mail";

export async function GET() {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  return NextResponse.json(await listStaffMail());
}
