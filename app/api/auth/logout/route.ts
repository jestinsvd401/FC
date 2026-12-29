import { NextResponse } from "next/server";
import { clearStaffSession } from "@/lib/session-cookies";

export async function POST() {
  const response = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "private, no-store" } },
  );
  return clearStaffSession(response);
}
