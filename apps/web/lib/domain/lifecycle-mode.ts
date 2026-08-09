export const lifecycleModes = [
  "cycle",
  "trying_to_conceive",
  "pregnancy",
  "postpartum",
  "perimenopause",
  "menopause_postmenopause",
] as const;

export type LifecycleMode = typeof lifecycleModes[number];
export type HealthStageSource = "migration" | "onboarding" | "profile" | "confirmed_test" | "user_confirmation";
export type HealthStageConfidence = "confirmed" | "self_reported";

export type HealthStage = {
  id: string;
  kind: LifecycleMode;
  startedOn: string;
  endedOn?: string;
  source: HealthStageSource;
  confidence: HealthStageConfidence;
  metadata?: Record<string, unknown>;
};

export type LifecycleDiarySection = "period" | "symptoms" | "mood" | "sleep" | "digestion" | "discharge" | "energy" | "intimacy" | "medication" | "lifestyle" | "contraception" | "tests" | "measurements" | "notes";
export type LifecycleQuickAction = "period" | "symptoms" | "concern" | "tests" | "recovery" | "medication";

export type LifecycleModeDefinition = {
  label: string;
  shortLabel: string;
  description: string;
  todayTitle: string;
  todayDescription: string;
  diarySections: readonly LifecycleDiarySection[];
  quickActions: readonly LifecycleQuickAction[];
  supportsCycleForecast: boolean;
  allowsCycleHistory: boolean;
  supportsFertilityTools: boolean;
  supportsPregnancyTest: boolean;
  analyticsFocus: "cycle" | "observations" | "pregnancy" | "recovery";
};

export const lifecycleModeDefinitions: Record<LifecycleMode, LifecycleModeDefinition> = {
  cycle: {
    label: "Цикл и самочувствие", shortLabel: "Цикл", description: "Месячные, симптомы, личные закономерности и осторожные прогнозы.",
    todayTitle: "Ваш цикл сегодня", todayDescription: "Отмечайте самочувствие и наблюдайте изменения в своём темпе.",
    diarySections: ["period", "symptoms", "mood", "sleep", "digestion", "discharge", "energy", "intimacy", "medication", "lifestyle", "contraception", "tests", "measurements", "notes"],
    quickActions: ["period", "symptoms", "concern"], supportsCycleForecast: true, allowsCycleHistory: true, supportsFertilityTools: false, supportsPregnancyTest: true, analyticsFocus: "cycle",
  },
  trying_to_conceive: {
    label: "Планирование беременности", shortLabel: "Планирование", description: "Цикл, тесты и наблюдения за фертильностью без гарантийных прогнозов.",
    todayTitle: "Наблюдения для планирования", todayDescription: "Тесты и температура помогают видеть данные, но не подтверждают овуляцию сами по себе.",
    diarySections: ["period", "symptoms", "mood", "sleep", "digestion", "discharge", "intimacy", "medication", "lifestyle", "tests", "measurements", "notes"],
    quickActions: ["symptoms", "tests", "medication"], supportsCycleForecast: true, allowsCycleHistory: true, supportsFertilityTools: true, supportsPregnancyTest: true, analyticsFocus: "cycle",
  },
  pregnancy: {
    label: "Беременность", shortLabel: "Беременность", description: "Самочувствие, лекарства и подготовка вопросов врачу без прогноза месячных.",
    todayTitle: "Беременность и самочувствие", todayDescription: "Фиксируйте только то, что помогает вам и врачу видеть картину.",
    diarySections: ["symptoms", "mood", "sleep", "digestion", "discharge", "medication", "lifestyle", "measurements", "notes"],
    quickActions: ["symptoms", "medication", "concern"], supportsCycleForecast: false, allowsCycleHistory: false, supportsFertilityTools: false, supportsPregnancyTest: false, analyticsFocus: "pregnancy",
  },
  postpartum: {
    label: "После родов", shortLabel: "После родов", description: "Восстановление, сон, настроение и постепенное возвращение к привычному ритму.",
    todayTitle: "Ваше восстановление", todayDescription: "Берегите ресурс: отмечайте самочувствие, сон и то, что хотите обсудить с врачом.",
    diarySections: ["period", "symptoms", "mood", "sleep", "digestion", "medication", "lifestyle", "measurements", "notes"],
    quickActions: ["recovery", "symptoms", "concern"], supportsCycleForecast: false, allowsCycleHistory: false, supportsFertilityTools: false, supportsPregnancyTest: false, analyticsFocus: "recovery",
  },
  perimenopause: {
    label: "Перименопауза", shortLabel: "Перименопауза", description: "Сон, настроение, приливы и изменения цикла — без фокуса на овуляции.",
    todayTitle: "Самочувствие в перименопаузе", todayDescription: "Отмечайте симптомы и кровотечения, если это важно вам. Прогноз месячных не является главным.",
    diarySections: ["period", "symptoms", "mood", "sleep", "digestion", "discharge", "energy", "intimacy", "medication", "lifestyle", "measurements", "notes"],
    quickActions: ["symptoms", "period", "medication"], supportsCycleForecast: false, allowsCycleHistory: true, supportsFertilityTools: false, supportsPregnancyTest: true, analyticsFocus: "observations",
  },
  menopause_postmenopause: {
    label: "Менопауза и после", shortLabel: "Менопауза", description: "Сон, приливы, настроение, здоровье и лекарства без календаря цикла.",
    todayTitle: "Самочувствие сегодня", todayDescription: "Собирайте спокойную личную картину: симптомы, сон, активность и заметки.",
    diarySections: ["symptoms", "mood", "sleep", "digestion", "discharge", "energy", "intimacy", "medication", "lifestyle", "measurements", "notes"],
    quickActions: ["symptoms", "medication", "concern"], supportsCycleForecast: false, allowsCycleHistory: false, supportsFertilityTools: false, supportsPregnancyTest: false, analyticsFocus: "observations",
  },
};

export const lifecycleModeCopy = lifecycleModeDefinitions;
export function isLifecycleMode(value: unknown): value is LifecycleMode { return typeof value === "string" && lifecycleModes.includes(value as LifecycleMode); }
export function getLifecycleModeDefinition(mode?: LifecycleMode): LifecycleModeDefinition { return lifecycleModeDefinitions[mode ?? "cycle"]; }
export function modeSupportsCycleForecast(mode: LifecycleMode): boolean { return lifecycleModeDefinitions[mode].supportsCycleForecast; }
export function modeRequiresCycleSetup(mode: LifecycleMode): boolean { return modeSupportsCycleForecast(mode); }
export function modeAllowsCycleHistory(mode: LifecycleMode): boolean { return lifecycleModeDefinitions[mode].allowsCycleHistory; }
