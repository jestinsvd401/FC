import { NextResponse } from "next/server";
import { resetPasswordSchema } from "@/lib/admin-schemas";
import { jsonError, readJson } from "@/lib/http";
import { completePasswordReset } from "@/lib/password-reset";

export async function POST(request: Request) {
  const parsed = await readJson(request, resetPasswordSchema);
  if ("error" in parsed) return parsed.error;
  const result = await completePasswordReset(parsed.data.token, parsed.data.password);
  if ("error" in result) return jsonError("Reset link is invalid or expired", 400);
  return NextResponse.json({ ok: true });
}
