import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { superPasswordActionSchema } from "@/lib/admin-schemas";
import { jsonError, readJson } from "@/lib/http";
import {
  listPendingPasswordResetRequests,
  sendPasswordForRequest,
  sendResetForRequest,
} from "@/lib/password-reset";

export async function GET() {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  return NextResponse.json(await listPendingPasswordResetRequests());
}

export async function POST(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const parsed = await readJson(request, superPasswordActionSchema);
  if ("error" in parsed) return parsed.error;
  if (parsed.data.action === "send-password") {
    const result = await sendPasswordForRequest(parsed.data.id, parsed.data.password);
    if ("error" in result) {
      return jsonError(result.error === "invalid" ? "Validation failed" : "Request not found", 400);
    }
    return NextResponse.json({
      ok: true,
      action: "send-password",
      mailed: result.mailed,
      email: result.email,
      issuedPassword: result.issuedPassword,
    });
  }
  const result = await sendResetForRequest(parsed.data.id, request);
  if ("error" in result) return jsonError("Request not found", 400);
  return NextResponse.json({
    ok: true,
    action: "send-reset",
    mailed: result.mailed,
    email: result.email,
    resetUrl: result.resetUrl,
  });
}
