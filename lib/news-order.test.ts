import assert from "node:assert/strict";
import { test } from "node:test";
import { HERO_POST_ID } from "@/lib/hero";
import { eventCreatedAt, selectSavedNews, selectWarpFeed, timestampFromRecordId } from "@/lib/news-order";
import type { AnnouncementRecord, CommunityEvent } from "@/types/support";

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

test("selectWarpFeed mixes news and events newest first and skips hero and deleted events", () => {
  const news: AnnouncementRecord[] = [
    {
      id: "old-news",
      title: "Old news",
      body: "Earlier",
      language: "all",
      published: false,
      mediaUrl: null,
      mediaKind: null,
      createdAt: "2026-11-30T00:00:00.000Z",
      updatedAt: "2026-11-30T00:00:00.000Z",
    },
    {
      id: HERO_POST_ID,
      title: "Hero",
      body: "Hero",
      language: "all",
      published: true,
      mediaUrl: "/hero.mp4",
      mediaKind: "video",
      createdAt: "2026-12-19T12:00:00.000Z",
      updatedAt: "2026-12-19T12:00:00.000Z",
    },
    {
      id: "fresh-news",
      title: "Fresh news",
      body: "Just saved",
      language: "zh-TW",
      published: true,
      mediaUrl: null,
      mediaKind: null,
      createdAt: "2026-12-19T08:00:00.000Z",
      updatedAt: "2026-12-19T08:00:00.000Z",
    },
  ];
  const events: CommunityEvent[] = [
    {
      id: "evt-old",
      title: "Park picnic",
      when: "Saturday 16:00",
      city: "Taipei",
      host: "Circle 7",
      spots: 12,
      createdAt: "2026-11-01T08:00:00.000Z",
      mediaUrl: null,
      mediaKind: null,
    },
    {
      id: "evt-new",
      title: "New rest-day hike",
      when: "Sunday 08:30",
      city: "Kaohsiung",
      host: "Circle 4",
      spots: 10,
      createdAt: "2026-12-19T09:00:00.000Z",
      mediaUrl: "/api/media/evt-photo",
      mediaKind: "image",
    },
  ];
  const feed = selectWarpFeed(news, events);
  assert.deepEqual(
    feed.map((item) => `${item.kind}:${item.id}`),
    ["event:evt-new", "news:fresh-news", "news:old-news", "event:evt-old"],
  );
  assert.equal(
    feed.some((item) => item.id === HERO_POST_ID),
    false,
  );
  assert.equal(feed[0]?.mediaUrl, "/api/media/evt-photo");
  assert.equal(feed[0]?.mediaKind, "image");
});

test("eventCreatedAt uses saved timestamp, catalog id, or Prisma cuid time", () => {
  assert.equal(
    eventCreatedAt({ id: "evt-taipei-park" }),
    "2026-11-01T08:00:00.000Z",
  );
  assert.equal(
    eventCreatedAt({ id: "ignored", createdAt: "2026-12-19T09:00:00.000Z" }),
    "2026-12-19T09:00:00.000Z",
  );
  assert.equal(
    timestampFromRecordId("cmxu3gpnu0004l808ybrqpbte"),
    "2026-12-19T07:27:11.082Z",
  );
});
