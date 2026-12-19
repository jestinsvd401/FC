import { sortNewsChronological } from "../lib/news-order";

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

const mixed = [
  { id: "old", createdAt: "2026-11-01T00:00:00.000Z" },
  { id: "new", createdAt: "2026-12-19T08:00:00.000Z" },
  { id: "mid", createdAt: "2026-12-01T12:00:00.000Z" },
];
const ordered = sortNewsChronological(mixed);
assert(
  ordered.map((item) => item.id).join(",") === "new,mid,old",
  "news order must be newest createdAt first",
);
assert(mixed[0].id === "old", "sort must not mutate the source list");

const gone = ordered.filter((item) => item.id !== "mid");
assert(gone.map((item) => item.id).join(",") === "new,old", "deleted items stay out of the remaining order");

console.log("news-order ok");
