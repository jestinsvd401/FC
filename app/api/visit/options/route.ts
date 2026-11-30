import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { isLocale } from "@/lib/staff-roles";
import { listVisitOptions } from "@/lib/support-data";

export async function GET(request: Request) {
  const language = new URL(request.url).searchParams.get("language") ?? "en";
  if (!isLocale(language)) return jsonError("Unknown language", 400);
  return NextResponse.json(await listVisitOptions(language));
}
