-- CreateEnum
CREATE TYPE "DeskKind" AS ENUM ('COUNSELOR', 'DOCTOR', 'NURSE', 'LEGAL');

-- AlterTable
ALTER TABLE "users" ADD COLUMN "desk_kind" "DeskKind" NOT NULL DEFAULT 'COUNSELOR';

-- AlterTable
ALTER TABLE "chat_sessions"
ADD COLUMN "language" TEXT NOT NULL DEFAULT 'en',
ADD COLUMN "service_kind" "DeskKind" NOT NULL DEFAULT 'COUNSELOR',
ADD COLUMN "language_match" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "admitted_match" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "kind_match" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "linkage_ok" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "chat_messages" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "sender" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "users_role_language_pref_desk_kind_staff_status_idx" ON "users"("role", "language_pref", "desk_kind", "staff_status");

-- CreateIndex
CREATE INDEX "chat_sessions_language_service_kind_status_idx" ON "chat_sessions"("language", "service_kind", "status");

-- CreateIndex
CREATE INDEX "chat_messages_session_id_idx" ON "chat_messages"("session_id");

-- AddForeignKey
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "chat_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
