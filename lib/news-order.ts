import { HERO_POST_ID } from "@/lib/hero";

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
