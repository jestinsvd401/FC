import { NextResponse } from "next/server";
import { superAdminEmail } from "@/lib/super-admin-account";

export async function GET() {
  return NextResponse.json({ superAdminEmail: superAdminEmail() });
}
