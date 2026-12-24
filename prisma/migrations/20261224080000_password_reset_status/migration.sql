ALTER TABLE "password_resets" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'PENDING';

CREATE INDEX "password_resets_status_created_at_idx" ON "password_resets"("status", "created_at");
