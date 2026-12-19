/** Visible cards on the WarpCarousel stage. More items still cycle through this window. */
export const WARP_VISIBLE_SLOTS = 4;

/** GPU texture layers: visible window plus a couple of prefetch slots. */
export const WARP_GPU_LAYERS = 8;

/** CPU card bitmaps kept after paint. Oldest unused canvases are dropped. */
export const WARP_CPU_CACHE = 16;

export function warpMod(a: number, n: number) {
  if (n <= 0) return 0;
  return ((a % n) + n) % n;
}

/**
 * Ring list for the carousel. Never drops items when there are more than
 * `minSlots`. Fewer than `minSlots` are repeated only so the 3D ring looks full.
 */
export function buildWarpRing<T>(items: T[], minSlots = WARP_VISIBLE_SLOTS): { list: T[]; realCount: number } {
  const realCount = items.length;
  if (realCount === 0) return { list: [], realCount: 0 };
  if (realCount >= minSlots) return { list: items, realCount };
  const list: T[] = [];
  for (let i = 0; i < minSlots; i++) list.push(items[i % realCount]);
  return { list, realCount };
}

/** Wrapped offset of card `c` from progress `P` on a ring of `N`. */
export function warpOffset(c: number, P: number, N: number) {
  return warpMod(c - P + N / 2, N) - N / 2;
}

/**
 * The `slots` cards nearest the front. This is a viewport, not a data cap:
 * every index in `0..N-1` is nearest at some P.
 */
export function nearestWarpCards(P: number, N: number, slots = WARP_VISIBLE_SLOTS): { c: number; q: number }[] {
  if (N <= 0) return [];
  const want = Math.min(Math.max(1, slots), N);
  const seen = new Set<number>();
  const ids: { c: number; q: number }[] = [];
  const base = Math.round(P);
  for (let d = 0; ids.length < want && d <= N; d++) {
    const candidates = d === 0 ? [base] : [base - d, base + d];
    for (const raw of candidates) {
      const c = warpMod(raw, N);
      if (seen.has(c)) continue;
      seen.add(c);
      ids.push({ c, q: warpOffset(c, P, N) });
      if (ids.length >= want) break;
    }
  }
  ids.sort((a, b) => Math.abs(a.q) - Math.abs(b.q));
  return ids;
}

/** Front-card index at each autoplay step. Length equals `realCount` — nothing omitted. */
export function warpFrontSequence(realCount: number, start = 0, step = 1): number[] {
  if (realCount <= 0) return [];
  const s = Math.max(1, Math.round(step));
  const out: number[] = [];
  for (let i = 0; i < realCount; i++) out.push(warpMod(start + i * s, realCount));
  return out;
}
