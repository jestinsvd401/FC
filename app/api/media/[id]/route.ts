import { NextResponse } from "next/server";
import { readMediaAsset } from "@/lib/media";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const asset = await readMediaAsset(id);
  if (!asset) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = Uint8Array.from(asset.bytes);
  return new NextResponse(body, {
    headers: {
      "Content-Type": asset.mime,
      "Cache-Control": "public, max-age=86400, immutable",
      "Content-Length": String(body.byteLength),
    },
  });
}
