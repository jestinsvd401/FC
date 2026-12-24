import { NextResponse } from "next/server";
import { forgotPasswordSchema } from "@/lib/admin-schemas";
import { readJson } from "@/lib/http";
import { requestPasswordReset } from "@/lib/password-reset";

export async function POST(request: Request) {
  const parsed = await readJson(request, forgotPasswordSchema);
  if ("error" in parsed) return parsed.error;
  await requestPasswordReset(parsed.data.email, parsed.data.password, request);
  return NextResponse.json({ ok: true });
}
