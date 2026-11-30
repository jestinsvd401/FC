import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { jsonError } from "@/lib/http";
import { MEDIA_MAX_BYTES, mediaKindFor, saveMediaAsset } from "@/lib/media";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size < 1) return jsonError("File required", 400);
  if (file.size > MEDIA_MAX_BYTES) return jsonError("File too large", 413);
  const mime = file.type || "application/octet-stream";
  if (!mediaKindFor(mime)) return jsonError("Use a photo or MP4/WebM video", 400);
  const bytes = Buffer.from(await file.arrayBuffer());
  const saved = await saveMediaAsset({ mime, filename: file.name, bytes });
  if ("error" in saved) {
    return jsonError(saved.error === "size" ? "File too large" : "Unsupported file", 400);
  }
  return NextResponse.json({ ok: true, url: saved.url, kind: saved.kind, id: saved.id });
}
