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
};

export const lifecycleModeCopy: Record<LifecycleMode, { label: string; shortLabel: string; description: string }> = {
  cycle: {
    label: "Цикл и самочувствие",
    shortLabel: "Цикл",
    description: "Месячные, симптомы, личные закономерности и прогнозы.",
  },
  trying_to_conceive: {
    label: "Планирование беременности",
    shortLabel: "Планирование",
    description: "Тесты, температура и фертильные наблюдения без гарантийных прогнозов.",
  },
  pregnancy: {
    label: "Беременность",
    shortLabel: "Беременность",
    description: "Самочувствие, лекарства и вопросы врачу без прогноза месячных.",
  },
  postpartum: {
    label: "После родов",
    shortLabel: "После родов",
    description: "Восстановление, самочувствие, сон и постепенное возвращение к циклу.",
  },
  perimenopause: {
    label: "Перименопауза",
    shortLabel: "Перименопауза",
    description: "Изменения цикла, сон, настроение и симптомы, которые важно обсудить с врачом.",
  },
  menopause_postmenopause: {
    label: "Менопауза и после",
    shortLabel: "Менопауза",
    description: "Самочувствие и симптомы без обязательного календаря месячных.",
  },
};

export function isLifecycleMode(value: unknown): value is LifecycleMode {
  return typeof value === "string" && lifecycleModes.includes(value as LifecycleMode);
}

export function modeSupportsCycleForecast(mode: LifecycleMode): boolean {
  return mode === "cycle" || mode === "trying_to_conceive";
}

export function modeRequiresCycleSetup(mode: LifecycleMode): boolean {
  return mode === "cycle" || mode === "trying_to_conceive" || mode === "perimenopause";
}

export function modeAllowsCycleHistory(mode: LifecycleMode): boolean {
  return mode !== "pregnancy" && mode !== "postpartum" && mode !== "menopause_postmenopause";
}
