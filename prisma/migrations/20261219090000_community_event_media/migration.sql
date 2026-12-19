-- Sidecar photos/videos for community events (community_events is owned by helpdesk_app).
CREATE TABLE IF NOT EXISTS "community_event_media" (
    "event_id" TEXT NOT NULL,
    "media_url" TEXT NOT NULL,
    "media_kind" TEXT NOT NULL,

    CONSTRAINT "community_event_media_pkey" PRIMARY KEY ("event_id")
);
