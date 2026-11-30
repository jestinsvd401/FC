import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { communityEventSchema, communityGroupSchema } from "@/lib/admin-schemas";
import {
  deleteCommunityEvent,
  deleteCommunityGroup,
  listCommunity,
  saveCommunityEvent,
  saveCommunityGroup,
} from "@/lib/cms";
import { jsonError, readJson } from "@/lib/http";

const kindSchema = z.enum(["group", "event"]);

export async function GET() {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  return NextResponse.json(await listCommunity());
}

export async function POST(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const kind = new URL(request.url).searchParams.get("kind");
  const kindParsed = kindSchema.safeParse(kind);
  if (!kindParsed.success) return jsonError("kind required", 400);
  if (kindParsed.data === "group") {
    const parsed = await readJson(request, communityGroupSchema);
    if ("error" in parsed) return parsed.error;
    return NextResponse.json(await saveCommunityGroup(parsed.data));
  }
  const parsed = await readJson(request, communityEventSchema);
  if ("error" in parsed) return parsed.error;
  return NextResponse.json(await saveCommunityEvent(parsed.data));
}

export async function PATCH(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const url = new URL(request.url);
  const kind = kindSchema.safeParse(url.searchParams.get("kind"));
  const id = url.searchParams.get("id");
  if (!kind.success || !id) return jsonError("kind and id required", 400);
  if (kind.data === "group") {
    const parsed = await readJson(request, communityGroupSchema);
    if ("error" in parsed) return parsed.error;
    return NextResponse.json(await saveCommunityGroup({ ...parsed.data, id }));
  }
  const parsed = await readJson(request, communityEventSchema);
  if ("error" in parsed) return parsed.error;
  return NextResponse.json(await saveCommunityEvent({ ...parsed.data, id }));
}

export async function DELETE(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const url = new URL(request.url);
  const kind = kindSchema.safeParse(url.searchParams.get("kind"));
  const id = url.searchParams.get("id");
  if (!kind.success || !id) return jsonError("kind and id required", 400);
  if (kind.data === "group") return NextResponse.json(await deleteCommunityGroup(id));
  return NextResponse.json(await deleteCommunityEvent(id));
}
