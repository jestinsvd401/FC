import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { publishMediaToSite } from "@/lib/cms";
import { jsonError } from "@/lib/http";
import { deleteMediaAsset, ingestUploadedFile, listMediaAssets } from "@/lib/media";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json(await listMediaAssets());
}

export async function DELETE(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return jsonError("id required", 400);
  const result = await deleteMediaAsset(id);
  if (!result.ok) return jsonError("Not found", 404);
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return jsonError("File required", 400);
  const saved = await ingestUploadedFile(file);
  if ("error" in saved) {
    if (saved.error === "required") return jsonError("File required", 400);
    if (saved.error === "size") return jsonError("File too large", 413);
    return jsonError("Use a photo, video, or PDF from any folder", 400);
  }
  if (saved.kind === "image" || saved.kind === "video") {
    await publishMediaToSite({
      mediaUrl: saved.url,
      mediaKind: saved.kind,
      filename: file.name,
    });
  }
  return NextResponse.json({ ok: true, url: saved.url, kind: saved.kind, id: saved.id });
}
