ALTER TABLE "profiles" ADD COLUMN "care_programs" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

CREATE UNIQUE INDEX "health_stages_one_active_per_user_idx"
ON "health_stages"("user_id")
WHERE "ended_on" IS NULL;

UPDATE "profiles" SET "goal" = CASE
  WHEN "goal" = 'understand' THEN 'understand_cycle'
  WHEN "goal" = 'wellbeing' THEN 'manage_symptoms'
  WHEN "goal" = 'pms' THEN 'track_pms'
  ELSE "goal"
END;
