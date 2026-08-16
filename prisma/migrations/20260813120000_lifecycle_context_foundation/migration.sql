ALTER TABLE "health_stages"
ADD COLUMN "base_kind" TEXT NOT NULL DEFAULT 'cycle',
ADD COLUMN "journey_kind" TEXT,
ADD COLUMN "return_to_kind" TEXT;

UPDATE "health_stages"
SET
  "base_kind" = CASE
    WHEN "kind" IN ('adolescent', 'cycle', 'perimenopause', 'menopause_postmenopause') THEN "kind"
    ELSE 'cycle'
  END,
  "journey_kind" = CASE
    WHEN "kind" IN ('trying_to_conceive', 'pregnancy', 'postpartum') THEN "kind"
    ELSE NULL
  END,
  "return_to_kind" = CASE
    WHEN "kind" IN ('trying_to_conceive', 'pregnancy', 'postpartum') THEN 'cycle'
    ELSE NULL
  END;

CREATE INDEX "health_stages_user_id_base_kind_started_on_idx"
ON "health_stages"("user_id", "base_kind", "started_on");
