import assert from "node:assert/strict";
import { test } from "node:test";
import { HERO_POST_ID } from "@/lib/hero";
import { selectSavedNews } from "@/lib/news-order";

test("selectSavedNews keeps unpublished and other-language posts, drops hero, newest first", () => {
  const items = [
    { id: "old", title: "Old", createdAt: "2026-01-01T00:00:00.000Z", published: true, language: "all" },
    { id: "zh", title: "ZH", createdAt: "2026-06-01T00:00:00.000Z", published: false, language: "zh-TW" },
    { id: HERO_POST_ID, title: "Hero", createdAt: "2026-12-01T00:00:00.000Z", published: true, language: "all" },
    { id: "new", title: "New", createdAt: "2026-12-18T00:00:00.000Z", published: false, language: "en" },
  ];
  const feed = selectSavedNews(items);
  assert.deepEqual(
    feed.map((item) => item.id),
    ["new", "zh", "old"],
  );
});
