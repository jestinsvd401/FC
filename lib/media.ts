import { isMissingDatabase } from "@/lib/db-errors";
import { newId } from "@/lib/memory-store";
import { prisma } from "@/lib/prisma";

export const MEDIA_MAX_BYTES = 10 * 1024 * 1024;

const KINDS: Record<string, "image" | "video" | "doc"> = {
  "image/jpeg": "image",
  "image/jpg": "image",
  "image/pjpeg": "image",
  "image/png": "image",
  "image/webp": "image",
  "image/gif": "image",
  "image/avif": "image",
  "image/bmp": "image",
  "image/x-ms-bmp": "image",
  "image/heic": "image",
  "image/heif": "image",
  "image/tiff": "image",
  "video/mp4": "video",
  "video/webm": "video",
  "video/quicktime": "video",
  "video/x-m4v": "video",
  "video/mpeg": "video",
  "video/3gpp": "video",
  "video/3gpp2": "video",
  "application/pdf": "doc",
};

const EXT_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  jfif: "image/jpeg",
  pjpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  bmp: "image/bmp",
  heic: "image/heic",
  heif: "image/heif",
  tif: "image/tiff",
  tiff: "image/tiff",
  mp4: "video/mp4",
  m4v: "video/x-m4v",
  webm: "video/webm",
  mov: "video/quicktime",
  mpg: "video/mpeg",
  mpeg: "video/mpeg",
  "3gp": "video/3gpp",
  "3g2": "video/3gpp2",
  pdf: "application/pdf",
};

type MemoryMedia = { id: string; mime: string; kind: "image" | "video" | "doc"; filename: string; bytes: Uint8Array };

const globalForMedia = globalThis as unknown as { __mhMedia?: Map<string, MemoryMedia> };

function mediaMap() {
  globalForMedia.__mhMedia ??= new Map();
  return globalForMedia.__mhMedia;
}

export function mediaKindFor(mime: string) {
  return KINDS[mime.split(";")[0].trim().toLowerCase()] ?? null;
}

export function resolveMediaMime(mime: string, filename: string) {
  const trimmed = (mime || "").split(";")[0].trim().toLowerCase();
  if (mediaKindFor(trimmed)) return trimmed;
  const ext = filename.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ?? "";
  return EXT_MIME[ext] ?? trimmed;
}

export async function saveMediaAsset(input: { mime: string; filename: string; bytes: Buffer }) {
  const mime = resolveMediaMime(input.mime, input.filename);
  const kind = mediaKindFor(mime);
  if (!kind) return { error: "type" as const };
  if (input.bytes.length > MEDIA_MAX_BYTES) return { error: "size" as const };
  try {
    const row = await prisma.mediaAsset.create({
      data: {
        mime,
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
      mime,
      kind,
      filename: input.filename.slice(0, 120) || "upload",
      bytes: new Uint8Array(input.bytes),
    });
    return { id, kind, url: `/api/media/${id}` };
  }
}

export async function ingestUploadedFile(file: File) {
  if (file.size < 1) return { error: "required" as const };
  if (file.size > MEDIA_MAX_BYTES) return { error: "size" as const };
  const mime = resolveMediaMime(file.type, file.name);
  if (!mediaKindFor(mime)) return { error: "type" as const };
  const bytes = Buffer.from(await file.arrayBuffer());
  return saveMediaAsset({ mime, filename: file.name, bytes });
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
