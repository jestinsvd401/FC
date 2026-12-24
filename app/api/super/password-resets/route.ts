import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { passwordResetActionSchema } from "@/lib/admin-schemas";
import { jsonError, readJson } from "@/lib/http";
import {
  listPasswordResetRequests,
  sendPasswordForRequest,
  sendResetOptionForRequest,
} from "@/lib/password-reset";

export async function GET() {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  return NextResponse.json(await listPasswordResetRequests());
}

export async function POST(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const parsed = await readJson(request, passwordResetActionSchema);
  if ("error" in parsed) return parsed.error;

  if (parsed.data.action === "send-password") {
    const result = await sendPasswordForRequest(parsed.data.id, parsed.data.password);
    if ("error" in result) return jsonError("Reset request is no longer open", 404);
    return NextResponse.json(result);
  }

  const result = await sendResetOptionForRequest(parsed.data.id, request);
  if ("error" in result) return jsonError("Reset request is no longer open", 404);
  return NextResponse.json(result);
}
