-- CreateEnum
CREATE TYPE "UserPhase" AS ENUM ('FIRST_CYCLES', 'ACTIVE_CYCLE', 'PRE_PREGNANCY', 'PREGNANCY', 'PERIMENOPAUSE', 'POST_MENOPAUSE');

-- DropIndex
DROP INDEX "entries_health_stage_id_idx";

-- DropIndex
DROP INDEX "health_stages_user_id_base_kind_started_on_idx";

-- AlterTable
ALTER TABLE "profiles" ADD COLUMN     "birth_date" DATE,
ADD COLUMN     "onboarding_data" JSONB,
ADD COLUMN     "phase" "UserPhase" NOT NULL DEFAULT 'ACTIVE_CYCLE',
ADD COLUMN     "phase_since" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "phase_histories" (
    "id" TEXT NOT NULL,
    "profile_id" UUID NOT NULL,
    "fromPhase" "UserPhase" NOT NULL,
    "toPhase" "UserPhase" NOT NULL,
    "reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "phase_histories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "phase_histories_profile_id_created_at_idx" ON "phase_histories"("profile_id", "created_at");

-- AddForeignKey
ALTER TABLE "phase_histories" ADD CONSTRAINT "phase_histories_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
