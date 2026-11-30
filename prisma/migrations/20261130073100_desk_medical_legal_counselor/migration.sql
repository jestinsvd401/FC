ALTER TABLE "users" ALTER COLUMN "desk_kind" DROP DEFAULT;
ALTER TABLE "chat_sessions" ALTER COLUMN "service_kind" DROP DEFAULT;

ALTER TABLE "users" ALTER COLUMN "desk_kind" TYPE TEXT USING (
  CASE
    WHEN "desk_kind"::text IN ('DOCTOR', 'NURSE', 'MEDICAL') THEN 'MEDICAL'
    WHEN "desk_kind"::text = 'LEGAL' THEN 'LEGAL'
    ELSE 'COUNSELOR'
  END
);

ALTER TABLE "chat_sessions" ALTER COLUMN "service_kind" TYPE TEXT USING (
  CASE
    WHEN "service_kind"::text IN ('DOCTOR', 'NURSE', 'MEDICAL') THEN 'MEDICAL'
    WHEN "service_kind"::text = 'LEGAL' THEN 'LEGAL'
    ELSE 'COUNSELOR'
  END
);

DROP TYPE "DeskKind";

CREATE TYPE "DeskKind" AS ENUM ('COUNSELOR', 'MEDICAL', 'LEGAL');

ALTER TABLE "users" ALTER COLUMN "desk_kind" TYPE "DeskKind" USING "desk_kind"::"DeskKind";
ALTER TABLE "chat_sessions" ALTER COLUMN "service_kind" TYPE "DeskKind" USING "service_kind"::"DeskKind";

ALTER TABLE "users" ALTER COLUMN "desk_kind" SET DEFAULT 'COUNSELOR';
ALTER TABLE "chat_sessions" ALTER COLUMN "service_kind" SET DEFAULT 'COUNSELOR';
