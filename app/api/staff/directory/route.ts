import { NextResponse } from "next/server";
import { getSession, requireAccount } from "@/lib/admin-auth";
import { jsonError } from "@/lib/http";
import { listAdmittedLanguageStaff } from "@/lib/staff-data";

export async function GET() {
  const denied = await requireAccount();
  if (denied) return denied;
  const session = await getSession();
  if (session.status !== "ADMITTED") return jsonError("Awaiting admission", 403);
  try {
    const result = await listAdmittedLanguageStaff();
    if (session.role === "WORKER") {
      return NextResponse.json({
        ...result,
        items: result.items.map((item) => ({
          id: item.id,
          displayName: item.displayName,
          languagePref: item.languagePref,
          deskKind: item.deskKind,
        })),
      });
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return jsonError("Could not load staff", 500);
  }
}
