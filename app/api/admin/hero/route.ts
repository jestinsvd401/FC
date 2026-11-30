import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { heroMediaSchema } from "@/lib/admin-schemas";
import { postHeroMedia } from "@/lib/cms";
import { jsonError, readJson } from "@/lib/http";

export async function POST(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const parsed = await readJson(request, heroMediaSchema);
  if ("error" in parsed) return parsed.error;
  if (!parsed.data.mediaUrl.startsWith("/api/media/")) {
    return jsonError("Use an uploaded file", 400);
  }
  return NextResponse.json(await postHeroMedia(parsed.data));
}
