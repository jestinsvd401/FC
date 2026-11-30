CREATE TABLE "announcements" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'all',
    "published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "home_icons" (
    "id" TEXT NOT NULL,
    "icon_key" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "href" TEXT NOT NULL,
    "label_override" TEXT NOT NULL DEFAULT '',
    "hint_override" TEXT NOT NULL DEFAULT '',
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "home_icons_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "home_icons_icon_key_key" ON "home_icons"("icon_key");

CREATE TABLE "community_groups" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "interest" TEXT NOT NULL,
    "member_count" INTEGER NOT NULL,
    "vetted_by" TEXT NOT NULL,

    CONSTRAINT "community_groups_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "community_events" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "when" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "host" TEXT NOT NULL,
    "spots" INTEGER NOT NULL,

    CONSTRAINT "community_events_pkey" PRIMARY KEY ("id")
);
