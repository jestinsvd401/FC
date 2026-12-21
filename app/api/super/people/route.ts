import { NextResponse } from "next/server";
import { requireSuperAdmin, getSession } from "@/lib/admin-auth";
import { listQuerySchema, personCreateSchema } from "@/lib/admin-schemas";
import { jsonError, readJson } from "@/lib/http";
import { createPerson, deletePerson, listPeople } from "@/lib/staff-data";

export async function GET(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const parsed = listQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams.entries()),
  );
  if (!parsed.success) return jsonError("Validation failed", 400);
  return NextResponse.json(
    await listPeople(
      parsed.data.q ?? "",
      parsed.data.page,
      parsed.data.pageSize,
      parsed.data.staffStatus,
    ),
  );
}

export async function POST(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const parsed = await readJson(request, personCreateSchema);
  if ("error" in parsed) return parsed.error;
  const result = await createPerson(parsed.data);
  if ("error" in result) return jsonError("Email already registered", 409);
  return NextResponse.json(result);
}

export async function DELETE(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return jsonError("id required", 400);
  const session = await getSession();
  const result = await deletePerson(id, session.email);
  if ("error" in result) {
    if (result.error === "self") return jsonError("Cannot remove yourself", 400);
    if (result.error === "last-super") return jsonError("Cannot remove the last Super Admin", 400);
    return jsonError("Not found", 404);
  }
  return NextResponse.json(result);
}
