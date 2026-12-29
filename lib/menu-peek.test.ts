import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MENU_PEEK_COOLDOWN_MS,
  MENU_PEEK_HIDE_DELTA,
  MENU_PEEK_SHOW_DELTA,
  MENU_PEEK_TOP,
  foldScrollDelta,
  nextMenuPeek,
} from "@/lib/menu-peek";

test("menu stays visible near the top even with a large downward accum", () => {
  const next = nextMenuPeek(MENU_PEEK_TOP - 1, MENU_PEEK_HIDE_DELTA + 80, true, 1_000, 0);
  assert.equal(next.peek, true);
  assert.equal(next.accum, 0);
});

test("small same-direction ticks fold until they hide the org menu", () => {
  let accum = 0;
  for (const tick of [8, 8, 8, 8, 8, 8, 8]) accum = foldScrollDelta(accum, tick);
  assert.ok(accum > MENU_PEEK_HIDE_DELTA);
  const next = nextMenuPeek(MENU_PEEK_TOP + 20, accum, true, 1_000, 0);
  assert.equal(next.peek, false);
  assert.equal(next.cooldownUntil, 1_000 + MENU_PEEK_COOLDOWN_MS);
  assert.equal(next.accum, 0);
});

test("a reverse tick resets the accumulator instead of cancelling slowly", () => {
  assert.equal(foldScrollDelta(40, -6), -6);
  assert.equal(foldScrollDelta(-20, 5), 5);
  assert.equal(foldScrollDelta(12, 3), 15);
});

test("trackpad jitter that reverses often never reaches the hide threshold", () => {
  let accum = 0;
  for (const tick of [9, -4, 8, -7, 6, -5, 4, -8]) accum = foldScrollDelta(accum, tick);
  assert.ok(Math.abs(accum) < MENU_PEEK_HIDE_DELTA);
  const next = nextMenuPeek(240, accum, true, 1_000, 0);
  assert.equal(next.peek, true);
});

test("cooldown ignores a reverse accum from layout shift after hide", () => {
  const hidden = nextMenuPeek(240, MENU_PEEK_HIDE_DELTA + 10, true, 1_000, 0);
  const bounce = nextMenuPeek(180, -(MENU_PEEK_SHOW_DELTA + 10), hidden.peek, 1_050, hidden.cooldownUntil);
  assert.equal(bounce.peek, false);
});

test("a larger upward accum after cooldown shows the org menu again", () => {
  const shown = nextMenuPeek(400, -(MENU_PEEK_SHOW_DELTA + 1), false, 2_000, 2_000 - 1);
  assert.equal(shown.peek, true);
});

test("an upward accum smaller than hysteresis keeps the menu hidden", () => {
  const next = nextMenuPeek(400, -(MENU_PEEK_SHOW_DELTA - 1), false, 2_000, 0);
  assert.equal(next.peek, false);
});
