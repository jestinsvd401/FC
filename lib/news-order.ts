import { COMMUNITY_EVENTS } from "@/lib/community-catalog";
import { HERO_POST_ID } from "@/lib/hero";
import type { AnnouncementRecord, CommunityEvent, WarpFeedItem } from "@/types/support";

export type DatedItem = { createdAt: string };
export type NewsFeedItem = DatedItem & { id: string };

/** Hero video is not a news card. There is no NEWS-vs-announcement type split. */
export function isSavedNewsItem(item: { id: string }) {
  return item.id !== HERO_POST_ID;
}

/** Newest `createdAt` first. Public news, back-office lists, and WarpCarousel share this order. */
export function sortNewsChronological<T extends DatedItem>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const left = Date.parse(a.createdAt);
    const right = Date.parse(b.createdAt);
    const aTime = Number.isNaN(left) ? 0 : left;
    const bTime = Number.isNaN(right) ? 0 : right;
    return bTime - aTime;
  });
}

/** Every saved, non-deleted row — including unpublished and every language. */
export function selectSavedNews<T extends NewsFeedItem>(items: T[]): T[] {
  return sortNewsChronological(items.filter(isSavedNewsItem));
}

export function toNewsFeedItem(item: AnnouncementRecord): WarpFeedItem {
  return {
    id: item.id,
    kind: "news",
    title: item.title,
    body: item.body,
    createdAt: item.createdAt,
    mediaUrl: item.mediaUrl,
    mediaKind: item.mediaKind,
  };
}

/** Prisma cuid and in-memory ids encode a millisecond timestamp. */
export function timestampFromRecordId(id: string): string | null {
  if (id.startsWith("mem_")) {
    const ms = parseInt(id.split("_")[1] ?? "", 36);
    if (Number.isFinite(ms) && ms > 1e12) return new Date(ms).toISOString();
    return null;
  }
  if (id.startsWith("c") && id.length >= 9) {
    const ms = parseInt(id.slice(1, 9), 36);
    if (Number.isFinite(ms) && ms > 1e12) return new Date(ms).toISOString();
  }
  return null;
}

export function eventCreatedAt(event: { id: string; createdAt?: string | Date | null }): string {
  if (event.createdAt instanceof Date && !Number.isNaN(event.createdAt.getTime())) {
    return event.createdAt.toISOString();
  }
  if (typeof event.createdAt === "string" && event.createdAt && !Number.isNaN(Date.parse(event.createdAt))) {
    return new Date(event.createdAt).toISOString();
  }
  const catalog = COMMUNITY_EVENTS.find((item) => item.id === event.id);
  if (catalog?.createdAt) return catalog.createdAt;
  return timestampFromRecordId(event.id) ?? "1970-01-01T00:00:00.000Z";
}

export function toEventFeedItem(event: CommunityEvent): WarpFeedItem {
  const spots = Number.isFinite(event.spots) ? `${event.spots}` : "";
  const body = [event.when, event.city, event.host, spots].filter(Boolean).join(" · ");
  return {
    id: event.id,
    kind: "event",
    title: event.title,
    body,
    createdAt: eventCreatedAt(event),
    mediaUrl: event.mediaUrl ?? null,
    mediaKind: event.mediaKind ?? null,
    when: event.when,
    city: event.city,
    host: event.host,
    spots: event.spots,
  };
}

/**
 * Home WarpCarousel feed: every saved news row (hero excluded) plus every
 * community event still in the table, newest `createdAt` first.
 */
export function selectWarpFeed(
  news: AnnouncementRecord[],
  events: CommunityEvent[],
): WarpFeedItem[] {
  const newsItems = selectSavedNews(news).map(toNewsFeedItem);
  const eventItems = events
    .filter((event) => Boolean(event.id && event.title))
    .map(toEventFeedItem);
  return sortNewsChronological([...newsItems, ...eventItems]);
}
