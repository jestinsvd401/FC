import type { AnnouncementRecord } from "@/types/support";

export function AnnouncementMedia({
  item,
  className = "mt-3 max-h-56 w-full rounded-xl border-4 border-zinc-950",
}: {
  item: Pick<AnnouncementRecord, "mediaUrl" | "mediaKind" | "title">;
  className?: string;
}) {
  if (!item.mediaUrl) return null;
  if (item.mediaKind === "video") {
    return (
      <video
        src={item.mediaUrl}
        className={`${className} bg-zinc-950`}
        controls
        playsInline
        muted
        preload="metadata"
      />
    );
  }
  if (item.mediaKind === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={item.mediaUrl} alt={item.title} className={`${className} object-cover`} />
    );
  }
  return null;
}
