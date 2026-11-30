import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { homeIconPatchSchema } from "@/lib/admin-schemas";
import { listHomeIcons, saveHomeIcon } from "@/lib/cms";
import { jsonError, readJson } from "@/lib/http";

export async function GET() {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  return NextResponse.json({ items: await listHomeIcons() });
}

export async function PATCH(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const parsed = await readJson(request, homeIconPatchSchema);
  if ("error" in parsed) return parsed.error;
  const result = await saveHomeIcon(parsed.data);
  if (!result.item) return jsonError("Invalid icon", 400);
  return NextResponse.json(result);
}
