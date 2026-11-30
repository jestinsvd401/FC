import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/admin-schemas";
import { jsonError, readJson } from "@/lib/http";
import { notifyStaffVerification } from "@/lib/password-reset";
import { createStaffAccount } from "@/lib/staff-data";

export async function POST(request: Request) {
  const parsed = await readJson(request, registerSchema);
  if ("error" in parsed) return parsed.error;
  const result = await createStaffAccount(parsed.data);
  if ("error" in result) {
    return jsonError("Email already registered", 409);
  }
  if (result.item.role !== "WORKER") {
    await notifyStaffVerification(
      {
        email: result.item.email,
        displayName: result.item.displayName,
        role: result.item.role,
        languagePref: result.item.languagePref,
        deskKind: result.item.deskKind,
        phone: result.item.phone,
        organization: result.item.organization,
      },
      request,
    );
  }
  return NextResponse.json({ ok: true, item: result.item, source: result.source }, { status: 201 });
}
