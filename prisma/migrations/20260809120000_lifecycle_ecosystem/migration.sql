CREATE TABLE "health_stages" (
    "id" TEXT NOT NULL,
    "user_id" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "started_on" DATE NOT NULL,
    "ended_on" DATE,
    "source" TEXT NOT NULL,
    "confidence" TEXT NOT NULL DEFAULT 'self_reported',
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "health_stages_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "entries" ADD COLUMN "health_stage_id" TEXT;

INSERT INTO "health_stages" ("id", "user_id", "kind", "started_on", "source", "confidence", "created_at", "updated_at")
SELECT
    md5('mira-cycle-stage:' || "id"),
    "id",
    'cycle',
    COALESCE("lastPeriod", "createdAt"::date),
    'migration',
    'self_reported',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "profiles";

UPDATE "entries" AS entry
SET "health_stage_id" = stage."id"
FROM "health_stages" AS stage
WHERE stage."user_id" = entry."user_id" AND stage."source" = 'migration';

CREATE INDEX "health_stages_user_id_ended_on_started_on_idx"
ON "health_stages"("user_id", "ended_on", "started_on");

CREATE INDEX "entries_health_stage_id_idx" ON "entries"("health_stage_id");

ALTER TABLE "health_stages"
ADD CONSTRAINT "health_stages_user_id_fkey"
FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "entries"
ADD CONSTRAINT "entries_health_stage_id_fkey"
FOREIGN KEY ("health_stage_id") REFERENCES "health_stages"("id") ON DELETE SET NULL ON UPDATE CASCADE;
