import { cacheLife } from "next/cache";
import {
  NHI_CSV_URL,
  NHI_FETCH_HEADERS,
  parseHealthInstitutionsCsv,
  type HealthSnapshot,
} from "@/lib/health-institutions";

function isoDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Nationwide NHI CSV, cached for a week. No request data, no secrets. */
export async function loadHealthInstitutionSnapshot(): Promise<HealthSnapshot> {
  "use cache";
  cacheLife("weeks");
  const response = await fetch(NHI_CSV_URL, { headers: NHI_FETCH_HEADERS });
  if (!response.ok) throw new Error(`NHI CSV ${response.status}`);
  const text = await response.text();
  const items = parseHealthInstitutionsCsv(text);
  if (!items.length) throw new Error("Empty NHI institution list");
  return {
    items,
    fetchedAt: new Date().toISOString(),
    sourceUpdatedAt:
      isoDate(response.headers.get("last-modified")) ??
      isoDate(response.headers.get("date")) ??
      new Date().toISOString(),
  };
}
