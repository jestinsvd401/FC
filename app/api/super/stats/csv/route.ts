import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { kpiCsvFilename, superStatsToCsv } from "@/lib/kpi-model";
import { superKpiStats } from "@/lib/kpi-stats";

export async function GET() {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const stats = await superKpiStats();
  const filename = kpiCsvFilename();
  return new NextResponse(superStatsToCsv(stats), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
