export type DatedItem = { createdAt: string };

/** Newest `createdAt` first. Public news and WarpCarousel share this order. */
export function sortNewsChronological<T extends DatedItem>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const left = Date.parse(a.createdAt);
    const right = Date.parse(b.createdAt);
    const aTime = Number.isNaN(left) ? 0 : left;
    const bTime = Number.isNaN(right) ? 0 : right;
    return bTime - aTime;
  });
}
