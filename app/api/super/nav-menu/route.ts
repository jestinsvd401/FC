import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { navMenuDeleteSchema, navMenuItemSchema } from "@/lib/admin-schemas";
import { deleteNavMenuItem, listNavMenu, saveNavMenuItem } from "@/lib/cms";
import { jsonError, readJson } from "@/lib/http";

export async function GET() {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  return NextResponse.json({ items: await listNavMenu() });
}

export async function POST(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const parsed = await readJson(request, navMenuItemSchema);
  if ("error" in parsed) return parsed.error;
  const result = await saveNavMenuItem(parsed.data);
  if (!result.item) return jsonError("Invalid menu item", 400);
  return NextResponse.json(result);
}

export async function PATCH(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const parsed = await readJson(request, navMenuItemSchema);
  if ("error" in parsed) return parsed.error;
  if (!parsed.data.id) return jsonError("id required");
  const result = await saveNavMenuItem(parsed.data);
  if (!result.item) return jsonError("Invalid menu item", 400);
  return NextResponse.json(result);
}

export async function DELETE(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const parsed = await readJson(request, navMenuDeleteSchema);
  if ("error" in parsed) return parsed.error;
  return NextResponse.json(await deleteNavMenuItem(parsed.data.id));
}
