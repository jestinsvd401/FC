-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'SUPER_ADMIN';
ALTER TYPE "Role" ADD VALUE 'LANGUAGE_STAFF';

-- CreateEnum
CREATE TYPE "StaffStatus" AS ENUM ('PENDING', 'ADMITTED', 'REJECTED');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "password_hash" TEXT,
ADD COLUMN     "display_name" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "staff_status" "StaffStatus" NOT NULL DEFAULT 'ADMITTED',
ADD COLUMN     "phone" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "organization" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "users_role_staff_status_idx" ON "users"("role", "staff_status");
