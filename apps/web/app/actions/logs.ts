"use server";

import { createClient } from "@/lib/supabase/server";

// Log cycle data
export async function logCycleData(data: {
  date: Date;
  cycleDay?: number;
  phase?: string;
  symptoms: string[];
  symptomIntensity?: Record<string, number>;
  contraception?: string;
  notes?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && process.env.NEXT_PUBLIC_DEV_MODE !== "true") {
    throw new Error("Not authenticated");
  }

  const userId = user?.id || "dev-test-user-id";

  try {
    const { error } = await supabase.from("cycle_logs").upsert(
      {
        profile_id: userId,
        date: data.date.toISOString().split("T")[0],
        cycle_day: data.cycleDay,
        phase: data.phase,
        symptoms: data.symptoms,
        symptom_intensity: data.symptomIntensity,
        contraception: data.contraception,
        notes: data.notes,
      },
      { onConflict: "profile_id,date" }
    );

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error("Error logging cycle data:", error);
    throw error;
  }
}

// Log fertility data
export async function logFertilityData(data: {
  date: Date;
  basalTemperature?: number;
  cervicalMucus?: string;
  ovulationTestResult?: string;
  ovulationPain?: boolean;
  libido?: string;
  sexualActivity?: boolean;
  vitamins?: string[];
  notes?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && process.env.NEXT_PUBLIC_DEV_MODE !== "true") {
    throw new Error("Not authenticated");
  }

  const userId = user?.id || "dev-test-user-id";

  try {
    const { error } = await supabase.from("fertility_logs").upsert(
      {
        profile_id: userId,
        date: data.date.toISOString().split("T")[0],
        basal_temperature: data.basalTemperature,
        cervical_mucus: data.cervicalMucus,
        ovulation_test_result: data.ovulationTestResult,
        ovulation_pain: data.ovulationPain,
        libido: data.libido,
        sexual_activity: data.sexualActivity,
        vitamins: data.vitamins,
        vitamins_logged: !!data.vitamins?.length,
        notes: data.notes,
      },
      { onConflict: "profile_id,date" }
    );

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error("Error logging fertility data:", error);
    throw error;
  }
}

// Log pregnancy data
export async function logPregnancyData(data: {
  date: Date;
  weekOfPregnancy?: number;
  symptoms: string[];
  symptomIntensity?: Record<string, number>;
  weight?: number;
  bloodPressure?: string;
  notes?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && process.env.NEXT_PUBLIC_DEV_MODE !== "true") {
    throw new Error("Not authenticated");
  }

  const userId = user?.id || "dev-test-user-id";

  try {
    const { error } = await supabase.from("pregnancy_logs").upsert(
      {
        profile_id: userId,
        date: data.date.toISOString().split("T")[0],
        week_of_pregnancy: data.weekOfPregnancy,
        symptoms: data.symptoms,
        symptom_intensity: data.symptomIntensity,
        weight: data.weight,
        blood_pressure: data.bloodPressure,
        notes: data.notes,
      },
      { onConflict: "profile_id,date" }
    );

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error("Error logging pregnancy data:", error);
    throw error;
  }
}

// Log menopause data
export async function logMenopauseData(data: {
  date: Date;
  hotFlashes?: number;
  hotFlashSeverity?: string;
  nightSweats?: boolean;
  sleepHours?: number;
  sleepQuality?: string;
  symptoms: string[];
  moodScore?: number;
  notes?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && process.env.NEXT_PUBLIC_DEV_MODE !== "true") {
    throw new Error("Not authenticated");
  }

  const userId = user?.id || "dev-test-user-id";

  try {
    const { error } = await supabase.from("menopause_logs").upsert(
      {
        profile_id: userId,
        date: data.date.toISOString().split("T")[0],
        hot_flashes: data.hotFlashes,
        hot_flash_severity: data.hotFlashSeverity,
        night_sweats: data.nightSweats,
        sleep_hours: data.sleepHours,
        sleep_quality: data.sleepQuality,
        symptoms: data.symptoms,
        mood_score: data.moodScore,
        notes: data.notes,
      },
      { onConflict: "profile_id,date" }
    );

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error("Error logging menopause data:", error);
    throw error;
  }
}

// Create or update health alert
export async function createHealthAlert(data: {
  type: string; // "health_warning", "cycle_alert", "appointment_reminder", "health_check"
  phase: string;
  title: string;
  message: string;
  severity?: string; // "info", "warning", "critical"
  actionUrl?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && process.env.NEXT_PUBLIC_DEV_MODE !== "true") {
    throw new Error("Not authenticated");
  }

  const userId = user?.id || "dev-test-user-id";

  try {
    const { error } = await supabase.from("health_alerts").insert({
      profile_id: userId,
      type: data.type,
      phase: data.phase,
      title: data.title,
      message: data.message,
      severity: data.severity || "info",
      action_url: data.actionUrl,
      is_read: false,
    });

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error("Error creating health alert:", error);
    throw error;
  }
}

// Get user's recent logs
export async function getRecentLogs(logType: "cycle" | "fertility" | "pregnancy" | "menopause", days: number = 30) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && process.env.NEXT_PUBLIC_DEV_MODE !== "true") {
    throw new Error("Not authenticated");
  }

  const userId = user?.id || "dev-test-user-id";
  const dateFrom = new Date();
  dateFrom.setDate(dateFrom.getDate() - days);

  try {
    const tableName = {
      cycle: "cycle_logs",
      fertility: "fertility_logs",
      pregnancy: "pregnancy_logs",
      menopause: "menopause_logs",
    }[logType];

    const { data, error } = await supabase
      .from(tableName)
      .select("*")
      .eq("profile_id", userId)
      .gte("date", dateFrom.toISOString().split("T")[0])
      .order("date", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error(`Error getting ${logType} logs:`, error);
    return [];
  }
}

// Get user's unread alerts
export async function getUnreadAlerts() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && process.env.NEXT_PUBLIC_DEV_MODE !== "true") {
    throw new Error("Not authenticated");
  }

  const userId = user?.id || "dev-test-user-id";

  try {
    const { data, error } = await supabase
      .from("health_alerts")
      .select("*")
      .eq("profile_id", userId)
      .eq("is_read", false)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error getting alerts:", error);
    return [];
  }
}
