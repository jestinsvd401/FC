import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { superKpiStats } from "@/lib/kpi-stats";

export async function GET() {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  return NextResponse.json(await superKpiStats());
}
