import { createClient } from "@/lib/supabase/client";
import { evaluateAssessment, type AssessmentAnswers, type AssessmentType, type HealthAssessment } from "@/lib/domain/assessment";
import { buildEntryReplacementPayload } from "@/lib/domain/entry-replacement";
import { isLifecycleBaseStage, resolveLifecycleMode, type HealthStage, type HealthStageSource, type LifecycleBaseStage, type LifecycleContext, type LifecycleJourney, type LifecycleMode } from "@/lib/domain/lifecycle-mode";
import type { MedicationIntake } from "@/lib/domain/medication";
import type { LifecycleEntryData } from "@/lib/domain/lifecycle-tracking";
import { getLifecycleTransitionPreview, type CareProgram, type LifecycleGoal } from "@/lib/domain/lifecycle-personalization";

export type MiraProfile = {
  email?: string;
  name?: string;
  lastPeriod?: string;
  cycleLength?: number;
  cyclePattern?: "regular" | "irregular" | "unknown";
  periodLength?: number;
  weightKg?: number;
  goal?: LifecycleGoal;
  carePrograms?: CareProgram[];
  onboardingComplete?: boolean;
  onboardingStep?: number;
  firstPromptDismissed?: boolean;
  spotlightStatus?: "pending" | "shown" | "skipped" | "completed";
  lifecycle?: {
    active?: HealthStage;
    history: HealthStage[];
  };
  entries?: CycleEntry[];
  assessments?: HealthAssessment[];
  preferences?: {
    cycleForecasts?: boolean;
    privateInsights?: boolean;
    todayWidgets?: TodayWidget[];
    todayHiddenWidgets?: TodayWidget[];
    todayHiddenDate?: string;
    notifications?: NotificationPreferences;
  };
  consents?: {
    healthData?: boolean;
    privacyPolicy?: boolean;
    sensitiveInsights?: boolean;
    acceptedAt?: string;
    version?: string;
  };
};

export type TodayWidget = "water" | "movement" | "plan" | "weight" | "temperature";
export type NotificationPreferenceKey = "dailyCheckIn" | "periodForecast" | "medicationPlan" | "water" | "weeklySummary";
export type NotificationPreferences = Record<NotificationPreferenceKey, boolean>;

export const defaultNotificationPreferences: NotificationPreferences = {
  dailyCheckIn: false,
  periodForecast: false,
  medicationPlan: false,
  water: false,
  weeklySummary: false,
};

export type CycleEntry = {
  date: string;
  period?: "spotting" | "light" | "medium" | "heavy";
  periodClots?: boolean;
  periodLeak?: boolean;
  periodNightChange?: boolean;
  periodHourlyChange?: boolean;
  periodStarted?: boolean;
  periodEnded?: boolean;
  pain?: number;
  painLocations?: string[];
  painTypes?: string[];
  painImpact?: "none" | "some" | "strong";
  mood?: "low" | "calm" | "good";
  energy?: "low" | "normal" | "high";
  symptoms?: string[];
  symptomIntensity?: Record<string, 1 | 2 | 3>;
  medicationIntakes?: MedicationIntake[];
  lifecycleData?: LifecycleEntryData;
  activityTypes?: string[];
  contraceptionMethod?: "pill" | "ring" | "patch" | "iud" | "implant" | "injection" | "condom" | "other" | null;
  contraceptionStatus?: "on_time" | "missed" | "changed" | "stopped" | null;
  pregnancyTest?: "negative" | "positive" | "unclear" | null;
  ovulationTest?: "negative" | "positive" | "unclear" | null;
  sexualActivity?: "none" | "protected" | "unprotected" | null;
  sexualComfort?: "comfortable" | "dryness" | "pain" | "bleeding" | null;
  sleepHours?: number;
  waterMl?: number;
  weightKg?: number;
  basalTemperature?: number;
  notes?: string;
};

type ApiResult = Record<string, unknown>;

// This cache lives only in memory for the current page lifetime. PostgreSQL is
// the sole persistent source of truth; no health data is written to web storage.
let memoryProfile: MiraProfile | null = null;
const memoryInsightInteractions = new Map<string, InsightInteraction>();
let legacyStoragePurged = false;

function isLocalDemoMode(): boolean {
  return process.env.NODE_ENV === "development"
    && typeof document !== "undefined"
    && document.cookie.split("; ").includes("mira-local-demo=1");
}

function localDate(offset: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function buildLocalDemoProfile(): MiraProfile {
  const starts = [-118, -90, -59, -31, -5];
  const flows: NonNullable<CycleEntry["period"]>[] = ["medium", "heavy", "medium", "light"];
  const entries: CycleEntry[] = starts.flatMap((startOffset, cycleIndex) => (
    flows.map((period, dayIndex) => ({
      date: localDate(startOffset + dayIndex),
      period,
      periodStarted: dayIndex === 0,
      periodEnded: dayIndex === flows.length - 1,
      pain: dayIndex === 0 ? (cycleIndex % 3) + 3 : undefined,
      mood: dayIndex === 1 ? "low" as const : undefined,
      energy: dayIndex === 1 ? "low" as const : undefined,
      symptoms: dayIndex === 1 ? ["Усталость"] : [],
      sleepHours: dayIndex === 1 ? 6.5 : undefined,
    }))
  ));
  entries.push(
    { date: localDate(-1), weightKg: 61.8, basalTemperature: 36.55 },
    { date: localDate(0), weightKg: 61.6, basalTemperature: 36.62 },
  );
  entries.push(
    { date: localDate(-24), lifecycleData: { menopause: { hotFlashCount: 6, hotFlashSeverity: 2, nightSweat: true, sleepQuality: 2, moodScore: 3, hotFlashTriggers: ["Стресс", "Кофеин"] } } },
    { date: localDate(-22), lifecycleData: { menopause: { hotFlashCount: 2, hotFlashSeverity: 1, nightSweat: false, sleepQuality: 3, moodScore: 4, hotFlashTriggers: ["Жара в помещении"] } } },
    { date: localDate(-20), lifecycleData: { menopause: { hotFlashCount: 8, hotFlashSeverity: 3, nightSweat: true, sleepQuality: 1, moodScore: 2, brainFog: true, hotFlashTriggers: ["Стресс", "Тёплая погода"] } } },
    { date: localDate(-19), lifecycleData: { menopause: { hotFlashCount: 1, hotFlashSeverity: 1, nightSweat: false, sleepQuality: 3, moodScore: 5, hotFlashTriggers: ["Не заметила триггера"] } } },
    { date: localDate(-17), lifecycleData: { menopause: { hotFlashCount: 7, hotFlashSeverity: 3, nightSweat: true, sleepQuality: 1, moodScore: 2, brainFog: true, hotFlashTriggers: ["Стресс", "Физическая нагрузка"] } } },
    { date: localDate(-15), lifecycleData: { menopause: { hotFlashCount: 3, hotFlashSeverity: 1, nightSweat: false, sleepQuality: 3, moodScore: 4, hotFlashTriggers: ["Горячая еда"] } } },
    { date: localDate(-13), lifecycleData: { menopause: { hotFlashCount: 5, hotFlashSeverity: 2, nightSweat: true, sleepQuality: 2, moodScore: 3, brainFog: true, hotFlashTriggers: ["Кофеин", "Стресс"] } } },
    { date: localDate(-11), lifecycleData: { menopause: { hotFlashCount: 3, hotFlashSeverity: 1, nightSweat: false, sleepQuality: 3, moodScore: 4, hotFlashTriggers: ["Жара в помещении"] } } },
    { date: localDate(-9), lifecycleData: { menopause: { hotFlashCount: 7, hotFlashSeverity: 3, nightSweat: true, sleepQuality: 1, moodScore: 2, brainFog: true, therapyTaken: true, hotFlashTriggers: ["Стресс", "Алкоголь"] } } },
    { date: localDate(-8), lifecycleData: { menopause: { hotFlashCount: 4, hotFlashSeverity: 2, sleepQuality: 2, moodScore: 3, hotFlashTriggers: ["Кофеин", "Жара в помещении"] } } },
    { date: localDate(-7), lifecycleData: { menopause: { hotFlashCount: 2, hotFlashSeverity: 1, nightSweat: false, sleepQuality: 3, moodScore: 4, hotFlashTriggers: ["Не заметила триггера"] } } },
    { date: localDate(-6), lifecycleData: { menopause: { hotFlashCount: 6, hotFlashSeverity: 2, nightSweat: true, brainFog: true, therapyTaken: true, hotFlashTriggers: ["Стресс", "Острая еда"] } } },
  );
  entries.push(
    { date: localDate(-90), lifecycleData: { pregnancy: { gestationalWeek: 12, systolicPressure: 112, diastolicPressure: 70, appointmentPlanned: true } } },
    { date: localDate(-62), lifecycleData: { pregnancy: { gestationalWeek: 16, systolicPressure: 114, diastolicPressure: 72 } } },
    { date: localDate(-34), lifecycleData: { pregnancy: { gestationalWeek: 20, systolicPressure: 116, diastolicPressure: 74, appointmentPlanned: true } } },
    { date: localDate(-6), lifecycleData: { pregnancy: { gestationalWeek: 24, systolicPressure: 118, diastolicPressure: 76 } } },
    { date: localDate(-42), lifecycleData: { postpartum: { weeksSinceBirth: 2, feeding: "breastfeeding", recovery: "some_discomfort" } } },
    { date: localDate(-28), lifecycleData: { postpartum: { weeksSinceBirth: 4, feeding: "breastfeeding", recovery: "comfortable" } } },
    { date: localDate(-14), lifecycleData: { postpartum: { weeksSinceBirth: 6, feeding: "mixed", recovery: "comfortable" } } },
    { date: localDate(-7), lifecycleData: { postpartum: { weeksSinceBirth: 7, feeding: "mixed", recovery: "comfortable" } } },
  );
  const lutealSymptomDays = [-72, -70, -68, -44, -42, -40, -18, -16, -14];
  const lutealSymptomsByDay: Record<number, { name: string; level: 1 | 2 | 3 }[]> = {
    [-72]: [{ name: "Раздражительность", level: 2 }, { name: "Вздутие", level: 1 }],
    [-70]: [{ name: "Перепады настроения", level: 3 }],
    [-68]: [{ name: "Чувствительная грудь", level: 2 }, { name: "Вздутие", level: 2 }],
    [-44]: [{ name: "Раздражительность", level: 2 }],
    [-42]: [{ name: "Перепады настроения", level: 2 }, { name: "Вздутие", level: 2 }],
    [-40]: [{ name: "Чувствительная грудь", level: 2 }],
    [-18]: [{ name: "Раздражительность", level: 3 }, { name: "Вздутие", level: 2 }],
    [-16]: [{ name: "Перепады настроения", level: 3 }],
    [-14]: [{ name: "Чувствительная грудь", level: 2 }, { name: "Раздражительность", level: 2 }],
  };
  for (const offset of lutealSymptomDays) {
    const marks = lutealSymptomsByDay[offset];
    entries.push({ date: localDate(offset), symptoms: marks.map((mark) => mark.name), symptomIntensity: Object.fromEntries(marks.map((mark) => [mark.name, mark.level])) as Record<string, 1 | 2 | 3>, mood: "low" });
  }
  return {
    email: "demo@mira.local",
    name: "Анна",
    onboardingComplete: true,
    onboardingStep: 4,
    lastPeriod: localDate(starts.at(-1)!),
    cycleLength: 28,
    cyclePattern: "irregular",
    periodLength: 4,
    goal: "understand_cycle",
    carePrograms: ["pms"],
    entries,
    assessments: [],
    preferences: { cycleForecasts: true, privateInsights: false, todayWidgets: ["water", "movement", "temperature", "weight", "plan"], todayHiddenWidgets: [], notifications: defaultNotificationPreferences },
    consents: { healthData: true, privacyPolicy: true, sensitiveInsights: false },
    lifecycle: {
      active: {
        id: "demo-stage-cycle",
        kind: "cycle",
        baseKind: "cycle",
        startedOn: localDate(starts.at(-1)!),
        source: "migration",
        confidence: "self_reported",
      },
      history: [{
        id: "demo-stage-cycle",
        kind: "cycle",
        baseKind: "cycle",
        startedOn: localDate(starts.at(-1)!),
        source: "migration",
        confidence: "self_reported",
      }],
    },
  };
}

function purgeLegacyBrowserData(): void {
  if (legacyStoragePurged || typeof window === "undefined") return;
  window.localStorage.removeItem("mira_demo_profile");
  window.localStorage.removeItem("mira_current_user");
  legacyStoragePurged = true;
}

async function fetchJson(url: string, options?: RequestInit): Promise<ApiResult> {
  const response = await fetch(url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const result = await response.json() as ApiResult;
  if (!response.ok) {
    const error = typeof result.error === "string" ? result.error : "Не удалось сохранить данные";
    throw new Error(error);
  }
  return result;
}

async function createEmptyProfile(): Promise<MiraProfile> {
  return await fetchJson("/api/users", { method: "POST", body: "{}" }) as MiraProfile;
}

export async function getProfile(options: { refresh?: boolean } = {}): Promise<MiraProfile | null> {
  purgeLegacyBrowserData();
  if (isLocalDemoMode()) {
    // Demo mode is intentionally in-memory. A server refresh does not exist here,
    // so rebuilding the fixture would silently reset lifecycle changes made in Profile.
    if (!memoryProfile) memoryProfile = buildLocalDemoProfile();
    return memoryProfile;
  }
  if (memoryProfile && !options.refresh) return memoryProfile;
  try {
    memoryProfile = await fetchJson("/api/users") as MiraProfile;
  } catch (error) {
    if (error instanceof Error && error.message === "Profile not found") {
      memoryProfile = await createEmptyProfile();
    } else {
      throw error;
    }
  }
  return memoryProfile;
}

export async function saveProfile(update: Partial<MiraProfile>): Promise<MiraProfile> {
  const current = memoryProfile ?? await getProfile();
  if (!current) throw new Error("Профиль не найден");
  const next = {
    ...current,
    ...update,
    preferences: update.preferences ? { ...current.preferences, ...update.preferences } : current.preferences,
    consents: update.consents ? { ...current.consents, ...update.consents } : current.consents,
  };
  if (isLocalDemoMode()) {
    memoryProfile = next;
    return next;
  }
  const profileOnly = { ...next };
  delete profileOnly.entries;
  memoryProfile = await fetchJson("/api/users", {
    method: "POST",
    body: JSON.stringify(profileOnly),
  }) as MiraProfile;
  return memoryProfile;
}

function previousLocalDate(date: string) {
  const value = new Date(`${date}T12:00:00`);
  value.setDate(value.getDate() - 1);
  return value.toISOString().slice(0, 10);
}

export async function setLifecycleMode(kind: LifecycleMode, source: Extract<HealthStageSource, "onboarding" | "profile" | "confirmed_test" | "user_confirmation"> = "user_confirmation", metadata?: Record<string, string | number | boolean | null>, outcome?: "birth" | "loss" | "termination" | "not_specified"): Promise<MiraProfile> {
  const current = memoryProfile ?? await getProfile();
  if (!current) throw new Error("Профиль не найден");
  if (current.lifecycle?.active?.kind === kind) return current;

  if (isLocalDemoMode()) {
    const startedOn = localDate(0);
    const previousActive = current.lifecycle?.active;
    const fallbackBase: LifecycleBaseStage = previousActive && isLifecycleBaseStage(previousActive.baseKind) ? previousActive.baseKind : previousActive && isLifecycleBaseStage(previousActive.kind) ? previousActive.kind : "cycle";
    const nextContext: LifecycleContext = isLifecycleBaseStage(kind) ? { baseKind: kind } : { baseKind: fallbackBase, journeyKind: kind as LifecycleJourney };
    const preview = getLifecycleTransitionPreview(previousActive?.kind ?? "cycle", resolveLifecycleMode(nextContext), current.goal, current.carePrograms);
    const history = [
      {
        id: `demo-stage-${kind}-${Date.now()}`,
        kind,
        baseKind: nextContext.baseKind,
        journeyKind: nextContext.journeyKind,
        returnToKind: nextContext.journeyKind ? nextContext.baseKind : undefined,
        startedOn,
        source,
        confidence: source === "confirmed_test" ? "confirmed" : "self_reported",
        metadata,
      } satisfies HealthStage,
      ...(previousActive ? [{ ...previousActive, endedOn: previousLocalDate(startedOn), metadata: outcome ? { ...previousActive.metadata, journeyOutcome: outcome } : previousActive.metadata }] : current.lifecycle?.history ?? []),
    ];
    memoryProfile = { ...current, goal: preview.nextGoal, carePrograms: preview.nextPrograms, lifecycle: { active: history[0], history } };
    if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("mira:lifecycle-change", { detail: { kind } }));
    return memoryProfile;
  }

  await fetchJson("/api/lifecycle/stages", { method: "POST", body: JSON.stringify({ kind, source, metadata, outcome }) });
  const updated = await getProfile({ refresh: true });
  if (!updated) throw new Error("Профиль не найден");
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("mira:lifecycle-change", { detail: { kind } }));
  return updated;
}

export async function setLifecycleContext(context: LifecycleContext, source: Extract<HealthStageSource, "onboarding" | "profile" | "confirmed_test" | "user_confirmation"> = "user_confirmation", metadata?: Record<string, string | number | boolean | null>, outcome?: "birth" | "loss" | "termination" | "not_specified"): Promise<MiraProfile> {
  const current = memoryProfile ?? await getProfile();
  if (!current) throw new Error("Профиль не найден");
  const kind = resolveLifecycleMode(context);
  if (isLocalDemoMode()) {
    const startedOn = localDate(0);
    const previousActive = current.lifecycle?.active;
    const preview = getLifecycleTransitionPreview(previousActive?.kind ?? "cycle", kind, current.goal, current.carePrograms);
    const stage: HealthStage = {
      id: `demo-stage-${kind}-${Date.now()}`,
      kind,
      baseKind: context.baseKind,
      journeyKind: context.journeyKind,
      returnToKind: context.journeyKind ? context.baseKind : undefined,
      startedOn,
      source,
      confidence: source === "confirmed_test" ? "confirmed" : "self_reported",
      metadata,
    };
    const history = [stage, ...(previousActive ? [{ ...previousActive, endedOn: previousLocalDate(startedOn), metadata: outcome ? { ...previousActive.metadata, journeyOutcome: outcome } : previousActive.metadata }] : current.lifecycle?.history ?? [])];
    memoryProfile = { ...current, goal: preview.nextGoal, carePrograms: preview.nextPrograms, lifecycle: { active: stage, history } };
    if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("mira:lifecycle-change", { detail: { kind } }));
    return memoryProfile;
  }
  await fetchJson("/api/lifecycle/stages", { method: "POST", body: JSON.stringify({ ...context, source, metadata, outcome }) });
  const updated = await getProfile({ refresh: true });
  if (!updated) throw new Error("Профиль не найден");
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("mira:lifecycle-change", { detail: { kind } }));
  return updated;
}

export async function clearHealthHistory(): Promise<MiraProfile> {
  await fetchJson("/api/entries", { method: "DELETE" });
  memoryProfile = await getProfile({ refresh: true });
  if (!memoryProfile) throw new Error("Профиль не найден");
  return memoryProfile;
}

export async function deleteLocalProfile(): Promise<void> {
  await fetchJson("/api/users", { method: "DELETE" });
  memoryProfile = null;
}

export async function saveEntry(entry: CycleEntry, options: { replace?: boolean } = {}): Promise<MiraProfile> {
  if (isLocalDemoMode()) {
    const current = memoryProfile ?? await getProfile();
    if (!current) throw new Error("Профиль не найден");
    const entries = [...(current.entries ?? []).filter((item) => item.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date));
    memoryProfile = { ...current, entries };
    return memoryProfile;
  }
  const { date, ...payload } = entry;
  const requestPayload = options.replace ? buildEntryReplacementPayload(entry) : payload;
  await fetchJson(`/api/entries/${date}`, { method: "PUT", body: JSON.stringify(requestPayload) });
  const profile = await getProfile({ refresh: true });
  if (!profile) throw new Error("Профиль не найден");
  return profile;
}

export async function deleteEntry(date: string): Promise<MiraProfile> {
  await fetchJson(`/api/entries/${date}`, { method: "DELETE" });
  const profile = await getProfile({ refresh: true });
  if (!profile) throw new Error("Профиль не найден");
  return profile;
}

export async function setPeriodForDate(date: string, period?: CycleEntry["period"]): Promise<MiraProfile> {
  await fetchJson(`/api/entries/${date}`, { method: "PUT", body: JSON.stringify({ period: period ?? null }) });
  const profile = await getProfile({ refresh: true });
  if (!profile) throw new Error("Профиль не найден");
  return profile;
}

export async function startPeriod(date: string, flow: CycleEntry["period"] = "medium") {
  await fetchJson("/api/periods/start", { method: "POST", body: JSON.stringify({ date, flow }) });
  return getProfile({ refresh: true });
}

export async function endPeriod(date: string, flow: CycleEntry["period"] = "light") {
  await fetchJson("/api/periods/current", { method: "PATCH", body: JSON.stringify({ date, flow }) });
  return getProfile({ refresh: true });
}

export async function deletePeriod(start: string) {
  await fetchJson(`/api/periods/${start}`, { method: "DELETE" });
  return getProfile({ refresh: true });
}

export async function getAssessments(): Promise<HealthAssessment[]> {
  if (isLocalDemoMode()) {
    const profile = memoryProfile ?? await getProfile();
    return profile?.assessments ?? [];
  }
  return await fetchJson("/api/assessments") as unknown as HealthAssessment[];
}

export async function getAssessment(id: string): Promise<HealthAssessment> {
  return await fetchJson(`/api/assessments/${id}`) as unknown as HealthAssessment;
}

export async function saveAssessment(input: { date: string; type: AssessmentType; answers: AssessmentAnswers }): Promise<HealthAssessment> {
  if (isLocalDemoMode()) {
    const profile = memoryProfile ?? await getProfile();
    if (!profile) throw new Error("Профиль не найден");
    const now = new Date().toISOString();
    const assessment: HealthAssessment = { id: `demo-${Date.now()}`, ...input, resultCode: evaluateAssessment(input.type, input.answers), createdAt: now, updatedAt: now };
    memoryProfile = { ...profile, assessments: [assessment, ...(profile.assessments ?? [])] };
    return assessment;
  }
  return await fetchJson("/api/assessments", { method: "POST", body: JSON.stringify(input) }) as unknown as HealthAssessment;
}

export async function deleteAssessment(id: string): Promise<void> {
  if (isLocalDemoMode()) {
    const profile = memoryProfile ?? await getProfile();
    if (profile) memoryProfile = { ...profile, assessments: (profile.assessments ?? []).filter((assessment) => assessment.id !== id) };
    return;
  }
  await fetchJson(`/api/assessments/${id}`, { method: "DELETE" });
}

export async function updatePeriod(start: string, update: { startDate: string; endDate?: string; flow: NonNullable<CycleEntry["period"]> }) {
  await fetchJson(`/api/periods/${start}`, { method: "PATCH", body: JSON.stringify(update) });
  return getProfile({ refresh: true });
}

export type InsightInteraction = {
  insightKey: string;
  readAt: string | null;
  dismissedAt: string | null;
};

export async function getInsightInteractions(): Promise<InsightInteraction[]> {
  if (isLocalDemoMode()) return [...memoryInsightInteractions.values()];
  return await fetchJson("/api/insights/interactions") as unknown as InsightInteraction[];
}

export async function saveInsightInteraction(
  insightKey: string,
  action: "read" | "dismiss" | "restore",
): Promise<InsightInteraction> {
  if (isLocalDemoMode()) {
    const current = memoryInsightInteractions.get(insightKey) ?? { insightKey, readAt: null, dismissedAt: null };
    const now = new Date().toISOString();
    const next = action === "read"
      ? { ...current, readAt: current.readAt ?? now }
      : action === "dismiss"
        ? { ...current, readAt: current.readAt ?? now, dismissedAt: now }
        : { ...current, dismissedAt: null };
    memoryInsightInteractions.set(insightKey, next);
    return next;
  }
  return await fetchJson("/api/insights/interactions", {
    method: "POST",
    body: JSON.stringify({ insightKey, action }),
  }) as unknown as InsightInteraction;
}

export type ProductEventName =
  | "onboarding_started"
  | "onboarding_step_completed"
  | "onboarding_completed"
  | "lifecycle_base_selected"
  | "lifecycle_journey_selected"
  | "spotlight_shown"
  | "spotlight_skipped"
  | "spotlight_completed"
  | "checkin_started"
  | "checkin_completed"
  | "entry_updated"
  | "entry_deleted"
  | "period_started"
  | "period_ended"
  | "period_updated"
  | "period_deleted"
  | "insights_viewed"
  | "insight_detail_opened"
  | "insight_evidence_opened"
  | "insight_dismissed"
  | "insight_restored"
  | "insight_check_started";

export async function trackProductEvent(name: ProductEventName, route: string) {
  try { await fetchJson("/api/product-events", { method: "POST", body: JSON.stringify({ name, route }) }); } catch { /* аналитика не блокирует основной сценарий */ }
}

export async function loginAccount(email: string, password: string): Promise<MiraProfile> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error("Неверный email или пароль");
  if (!data.user?.email) throw new Error("Ошибка входа");
  memoryProfile = null;
  return (await getProfile({ refresh: true }))!;
}

export async function requestPasswordReset(email: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
  });

  if (error) throw new Error("Не удалось отправить письмо. Попробуйте ещё раз.");
}

export async function updateAccountPassword(password: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error("Не удалось обновить пароль. Возможно, срок действия ссылки истёк.");
  memoryProfile = null;
  await supabase.auth.signOut();
}

export async function registerAccount(
  email: string,
  password: string,
  consents: { terms: true; privacyPolicy: true; healthData: true; version: string },
): Promise<{ profile: MiraProfile | null; requiresEmailConfirmation: boolean }> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
      data: {
        terms_accepted: consents.terms,
        privacy_policy_consent: consents.privacyPolicy,
        health_data_consent: consents.healthData,
        consent_version: consents.version,
        consent_accepted_at: new Date().toISOString(),
      },
    },
  });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error("Ошибка регистрации");
  memoryProfile = null;
  const profile = data.session ? await getProfile({ refresh: true }) : null;
  return { profile, requiresEmailConfirmation: !data.session };
}

export async function syncProfileFromServer(): Promise<MiraProfile | null> {
  return getProfile({ refresh: true });
}

export async function signOutAccount(): Promise<void> {
  memoryProfile = null;
  await fetch("/api/auth/telegram", { method: "DELETE" }).catch(() => undefined);
  const supabase = createClient();
  await supabase.auth.signOut();
}
