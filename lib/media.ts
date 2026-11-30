import { isMissingDatabase } from "@/lib/db-errors";
import { newId } from "@/lib/memory-store";
import { prisma } from "@/lib/prisma";

export const MEDIA_MAX_BYTES = 4_000_000;

const KINDS: Record<string, "image" | "video" | "doc"> = {
  "image/jpeg": "image",
  "image/png": "image",
  "image/webp": "image",
  "image/gif": "image",
  "video/mp4": "video",
  "video/webm": "video",
  "application/pdf": "doc",
};

type MemoryMedia = { id: string; mime: string; kind: "image" | "video" | "doc"; filename: string; bytes: Uint8Array };

const globalForMedia = globalThis as unknown as { __mhMedia?: Map<string, MemoryMedia> };

function mediaMap() {
  globalForMedia.__mhMedia ??= new Map();
  return globalForMedia.__mhMedia;
}

export function mediaKindFor(mime: string) {
  return KINDS[mime] ?? null;
}

export async function saveMediaAsset(input: { mime: string; filename: string; bytes: Buffer }) {
  const kind = mediaKindFor(input.mime);
  if (!kind) return { error: "type" as const };
  if (input.bytes.length > MEDIA_MAX_BYTES) return { error: "size" as const };
  try {
    const row = await prisma.mediaAsset.create({
      data: {
        mime: input.mime,
        kind,
        filename: input.filename.slice(0, 120) || "upload",
        bytes: Uint8Array.from(input.bytes),
      },
      select: { id: true, kind: true },
    });
    return { id: row.id, kind: row.kind as "image" | "video" | "doc", url: `/api/media/${row.id}` };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("saveMediaAsset");
    const id = newId();
    mediaMap().set(id, {
      id,
      mime: input.mime,
      kind,
      filename: input.filename.slice(0, 120) || "upload",
      bytes: new Uint8Array(input.bytes),
    });
    return { id, kind, url: `/api/media/${id}` };
  }
}

export async function readMediaAsset(id: string) {
  try {
    const row = await prisma.mediaAsset.findUnique({ where: { id } });
    if (row) {
      return { mime: row.mime, kind: row.kind, bytes: Buffer.from(row.bytes) };
    }
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("readMediaAsset");
  }
  const mem = mediaMap().get(id);
  if (!mem) return null;
  return { mime: mem.mime, kind: mem.kind, bytes: Buffer.from(mem.bytes) };
}
