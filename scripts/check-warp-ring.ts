import { buildWarpRing, nearestWarpCards, warpFrontSequence, warpMod } from "../lib/warp-ring";

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

const seven = Array.from({ length: 7 }, (_, i) => i);
const ring7 = buildWarpRing(seven);
assert(ring7.list.length === 7, "7 items must stay 7 — no silent cap");
assert(ring7.realCount === 7, "realCount follows the source");

const fronts = warpFrontSequence(7);
assert(fronts.length === 7, "one autoplay step per item");
assert(new Set(fronts).size === 7, "every item becomes the front card");

for (let p = 0; p < 7; p += 0.2) {
  const vis = nearestWarpCards(p, 7, 4);
  assert(vis.length === 4, `viewport stays 4 at P=${p}`);
}

const seen = new Set<number>();
for (let step = 0; step < 7; step++) {
  const vis = nearestWarpCards(step, 7, 4);
  vis.forEach((v) => seen.add(v.c));
}
assert(seen.size === 7, "the 4-slot window must cycle through every item");

const three = buildWarpRing(["a", "b", "c"]);
assert(three.list.length === 4, "short lists pad the stage");
assert(three.realCount === 3, "padding must not change realCount");
assert(three.list.join("") === "abca", "pad by repeating, not duplicating the whole list");

const many = buildWarpRing(Array.from({ length: 40 }, (_, i) => i));
assert(many.list.length === 40 && many.realCount === 40, "40 items stay 40");
const fronts40 = new Set(warpFrontSequence(40));
assert(fronts40.size === 40, "40 unique fronts");
assert(warpMod(-1, 40) === 39, "wrap");

console.log("warp-ring ok");
