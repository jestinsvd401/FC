import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { loadHealthInstitutionSnapshot } from "@/lib/health-institutions-load";
import {
  DEFAULT_HEALTH_CITY_ID,
  DEFAULT_HEALTH_KIND,
  HEALTH_LIST_LIMIT,
  filterHealthInstitutions,
  paginateHealthInstitutions,
} from "@/lib/health-institutions";

export const maxDuration = 60;

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const snapshot = await loadHealthInstitutionSnapshot();
    const filtered = filterHealthInstitutions(snapshot.items, {
      cityId: params.get("city") ?? DEFAULT_HEALTH_CITY_ID,
      kind: params.get("kind") ?? DEFAULT_HEALTH_KIND,
      q: params.get("q") ?? "",
    });
    const limitRaw = Number(params.get("limit") ?? HEALTH_LIST_LIMIT);
    const page = paginateHealthInstitutions(filtered, limitRaw);
    return NextResponse.json({
      items: page.items,
      total: page.total,
      sourceUpdatedAt: snapshot.sourceUpdatedAt,
      fetchedAt: snapshot.fetchedAt,
    });
  } catch (error) {
    console.error(error);
    return jsonError("Could not load medical institutions", 502);
  }
}
