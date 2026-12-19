import { NextResponse } from "next/server";
import { requireRegisteredStaff } from "@/lib/admin-auth";
import { announcementPatchSchema, announcementSchema } from "@/lib/admin-schemas";
import { deleteAnnouncement, listAnnouncements, saveAnnouncement } from "@/lib/cms";
import { jsonError, readJson } from "@/lib/http";

export async function GET() {
  const denied = await requireRegisteredStaff();
  if (denied) return denied;
  return NextResponse.json({ items: await listAnnouncements() });
}

export async function POST(request: Request) {
  const denied = await requireRegisteredStaff();
  if (denied) return denied;
  const parsed = await readJson(request, announcementSchema);
  if ("error" in parsed) return parsed.error;
  return NextResponse.json(await saveAnnouncement(parsed.data));
}

export async function PATCH(request: Request) {
  const denied = await requireRegisteredStaff();
  if (denied) return denied;
  const parsed = await readJson(request, announcementPatchSchema);
  if ("error" in parsed) return parsed.error;
  const { id, ...rest } = parsed.data;
  const current = (await listAnnouncements()).find((item) => item.id === id);
  if (!current) return jsonError("Not found", 404);
  return NextResponse.json(
    await saveAnnouncement({
      id,
      title: rest.title ?? current.title,
      body: rest.body ?? current.body,
      language: rest.language ?? current.language,
      published: rest.published ?? current.published,
      mediaUrl: rest.mediaUrl !== undefined ? rest.mediaUrl : current.mediaUrl,
      mediaKind: rest.mediaKind !== undefined ? rest.mediaKind : current.mediaKind,
    }),
  );
}

export async function DELETE(request: Request) {
  const denied = await requireRegisteredStaff();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return jsonError("id required", 400);
  return NextResponse.json(await deleteAnnouncement(id));
}
