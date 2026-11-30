ALTER TABLE "announcements" ADD COLUMN IF NOT EXISTS "media_url" TEXT;
ALTER TABLE "announcements" ADD COLUMN IF NOT EXISTS "media_kind" TEXT;

CREATE TABLE IF NOT EXISTS "media_assets" (
    "id" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "bytes" BYTEA NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);
