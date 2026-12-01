ALTER TABLE "chat_sessions" ADD COLUMN IF NOT EXISTS "assignee_id" TEXT;
CREATE INDEX IF NOT EXISTS "chat_sessions_assignee_id_idx" ON "chat_sessions"("assignee_id");
DO $$ BEGIN
  ALTER TABLE "chat_sessions" ADD CONSTRAINT "chat_sessions_assignee_id_fkey" FOREIGN KEY ("assignee_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
