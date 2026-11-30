import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/admin-schemas";
import { jsonError, readJson } from "@/lib/http";
import { createStaffAccount } from "@/lib/staff-data";

export async function POST(request: Request) {
  const parsed = await readJson(request, registerSchema);
  if ("error" in parsed) return parsed.error;
  const result = await createStaffAccount(parsed.data);
  if ("error" in result) {
    return jsonError("Email already registered", 409);
  }
  return NextResponse.json({ ok: true, item: result.item, source: result.source }, { status: 201 });
}
