ALTER TABLE "password_reset_requests" ADD COLUMN IF NOT EXISTS "password_hash" TEXT NOT NULL DEFAULT '';
