import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { kpiXlsxFilename, superStatsToXlsx } from "@/lib/kpi-model";
import { superKpiStats } from "@/lib/kpi-stats";

export async function GET() {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const stats = await superKpiStats();
  const filename = kpiXlsxFilename();
  const body = Uint8Array.from(superStatsToXlsx(stats));
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
