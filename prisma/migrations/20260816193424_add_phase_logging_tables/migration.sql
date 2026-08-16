-- CreateTable
CREATE TABLE "cycle_logs" (
    "id" TEXT NOT NULL,
    "profile_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "cycle_day" INTEGER,
    "phase" TEXT,
    "symptoms" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "symptom_intensity" JSONB,
    "contraception" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cycle_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fertility_logs" (
    "id" TEXT NOT NULL,
    "profile_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "basal_temperature" DOUBLE PRECISION,
    "cervical_mucus" TEXT,
    "ovulation_test_result" TEXT,
    "ovulation_pain" BOOLEAN,
    "libido" TEXT,
    "sexual_activity" BOOLEAN,
    "vitamins" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "vitamins_logged" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fertility_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pregnancy_logs" (
    "id" TEXT NOT NULL,
    "profile_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "week_of_pregnancy" INTEGER,
    "symptoms" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "symptom_intensity" JSONB,
    "appointments" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "appointment_dates" JSONB,
    "fetal_development" TEXT,
    "weight" DOUBLE PRECISION,
    "blood_pressure" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pregnancy_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "menopause_logs" (
    "id" TEXT NOT NULL,
    "profile_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "hot_flashes" INTEGER,
    "hot_flash_severity" TEXT,
    "night_sweats" BOOLEAN,
    "sleep_hours" DOUBLE PRECISION,
    "sleep_quality" TEXT,
    "symptoms" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "symptoms_intensity" JSONB,
    "mood_score" INTEGER,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "menopause_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health_alerts" (
    "id" TEXT NOT NULL,
    "profile_id" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "phase" "UserPhase" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'info',
    "action_url" TEXT,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "read_at" TIMESTAMP(3),
    "dismissed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "health_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cycle_logs_profile_id_date_idx" ON "cycle_logs"("profile_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "cycle_logs_profile_id_date_key" ON "cycle_logs"("profile_id", "date");

-- CreateIndex
CREATE INDEX "fertility_logs_profile_id_date_idx" ON "fertility_logs"("profile_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "fertility_logs_profile_id_date_key" ON "fertility_logs"("profile_id", "date");

-- CreateIndex
CREATE INDEX "pregnancy_logs_profile_id_date_idx" ON "pregnancy_logs"("profile_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "pregnancy_logs_profile_id_date_key" ON "pregnancy_logs"("profile_id", "date");

-- CreateIndex
CREATE INDEX "menopause_logs_profile_id_date_idx" ON "menopause_logs"("profile_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "menopause_logs_profile_id_date_key" ON "menopause_logs"("profile_id", "date");

-- CreateIndex
CREATE INDEX "health_alerts_profile_id_is_read_idx" ON "health_alerts"("profile_id", "is_read");

-- CreateIndex
CREATE INDEX "health_alerts_profile_id_created_at_idx" ON "health_alerts"("profile_id", "created_at");

-- AddForeignKey
ALTER TABLE "cycle_logs" ADD CONSTRAINT "cycle_logs_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fertility_logs" ADD CONSTRAINT "fertility_logs_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pregnancy_logs" ADD CONSTRAINT "pregnancy_logs_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "menopause_logs" ADD CONSTRAINT "menopause_logs_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health_alerts" ADD CONSTRAINT "health_alerts_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
