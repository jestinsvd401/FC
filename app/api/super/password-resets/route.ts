import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { superPasswordActionSchema } from "@/lib/admin-schemas";
import { jsonError, readJson } from "@/lib/http";
import { approvePasswordForRequest, listPendingPasswordResetRequests } from "@/lib/password-reset";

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
  const result = await approvePasswordForRequest(parsed.data.id);
  if ("error" in result) {
    return jsonError(result.error === "invalid" ? "Validation failed" : "Request not found", 400);
  }
  return NextResponse.json({
    ok: true,
    action: "approve",
    mailed: result.mailed,
    email: result.email,
  });
}
