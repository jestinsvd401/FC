/** Keep the org menu visible near the top so hero scroll-lock snaps cannot hide it. */
export const MENU_PEEK_TOP = 64;
/** Hide after this much downward travel in one direction (sum of small trackpad ticks). */
export const MENU_PEEK_HIDE_DELTA = 48;
/** Show after this much upward travel (hysteresis vs hide). */
export const MENU_PEEK_SHOW_DELTA = 56;
/** Ignore reverse deltas caused by the nav unmounting and shifting layout. */
export const MENU_PEEK_COOLDOWN_MS = 320;

export type MenuPeekState = {
  peek: boolean;
  cooldownUntil: number;
  accum: number;
};

/** Fold a scroll-Y delta into a same-direction accumulator; a reverse tick starts over. */
export function foldScrollDelta(accum: number, delta: number): number {
  if (delta === 0) return accum;
  if (accum !== 0 && Math.sign(accum) !== Math.sign(delta)) return delta;
  return accum + delta;
}

export function nextMenuPeek(
  y: number,
  accum: number,
  peek: boolean,
  now: number,
  cooldownUntil: number,
): MenuPeekState {
  if (y < MENU_PEEK_TOP) {
    return { peek: true, cooldownUntil, accum: 0 };
  }
  if (now < cooldownUntil) {
    return { peek, cooldownUntil, accum };
  }
  if (accum > MENU_PEEK_HIDE_DELTA && peek) {
    return { peek: false, cooldownUntil: now + MENU_PEEK_COOLDOWN_MS, accum: 0 };
  }
  if (accum < -MENU_PEEK_SHOW_DELTA && !peek) {
    return { peek: true, cooldownUntil: now + MENU_PEEK_COOLDOWN_MS, accum: 0 };
  }
  return { peek, cooldownUntil, accum };
}
