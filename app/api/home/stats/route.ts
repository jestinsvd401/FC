import { connection, NextResponse } from "next/server";
import { homeKpiStats } from "@/lib/kpi-stats";

export async function GET() {
  await connection();
  return NextResponse.json(await homeKpiStats());
}
