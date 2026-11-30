import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { jsonError } from "@/lib/http";
import { ingestUploadedFile } from "@/lib/media";

export async function POST(request: Request) {
  const denied = await requireSuperAdmin();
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
  return NextResponse.json({ ok: true, url: saved.url, kind: saved.kind, id: saved.id });
}
