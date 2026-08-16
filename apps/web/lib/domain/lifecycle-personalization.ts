import type { LifecycleMode } from "@/lib/domain/lifecycle-mode";

export const lifecycleGoals = [
  "learn_cycle_safely",
  "understand_cycle",
  "manage_symptoms",
  "track_pms",
  "avoid_pregnancy",
  "conceive",
  "pregnancy_wellbeing",
  "postpartum_recovery",
  "manage_perimenopause",
  "manage_menopause",
] as const;

export type LifecycleGoal = typeof lifecycleGoals[number];

export const carePrograms = ["pms", "contraception", "medication", "migraine", "iron", "hrt", "pcos", "endometriosis"] as const;
export type CareProgram = typeof carePrograms[number];

export const lifecycleGoalCopy: Record<LifecycleGoal, { label: string; description: string }> = {
  learn_cycle_safely: { label: "Разобраться в цикле", description: "Понятно отмечать месячные и узнавать, что происходит с телом." },
  understand_cycle: { label: "Понимать цикл", description: "Прогноз, история и личная норма." },
  manage_symptoms: { label: "Следить за самочувствием", description: "Симптомы, лекарства и изменения со временем." },
  track_pms: { label: "Наблюдать ПМС", description: "Настроение и симптомы перед месячными." },
  avoid_pregnancy: { label: "Контролировать контрацепцию", description: "Фактические приёмы и напоминания без оценки эффективности." },
  conceive: { label: "Планировать беременность", description: "Тесты и температура без гарантии овуляции или зачатия." },
  pregnancy_wellbeing: { label: "Наблюдать беременность", description: "Самочувствие, лекарства и вопросы врачу." },
  postpartum_recovery: { label: "Восстанавливаться после родов", description: "Сон, настроение и восстановление в своём темпе." },
  manage_perimenopause: { label: "Понимать изменения", description: "Приливы, сон, настроение и изменения кровотечений." },
  manage_menopause: { label: "Управлять самочувствием", description: "Симптомы, сон и назначенная терапия." },
};

export const careProgramCopy: Record<CareProgram, { label: string; description: string }> = {
  pms: { label: "ПМС и настроение", description: "Повторяющиеся симптомы и настроение перед месячными." },
  contraception: { label: "Контрацепция", description: "Метод, фактические приёмы и пропуски." },
  medication: { label: "Лекарства", description: "Приём, причина и фактический эффект." },
  migraine: { label: "Мигрень", description: "Приступы, цикл и принятые препараты." },
  iron: { label: "Железо", description: "Курс, переносимость и сохранение слабости." },
  hrt: { label: "Гормональная терапия", description: "Назначенная терапия и изменения самочувствия." },
  pcos: { label: "СПКЯ", description: "Цикл, симптомы и наблюдения при подтверждённом или предполагаемом СПКЯ." },
  endometriosis: { label: "Эндометриоз", description: "Боль, цикл и симптомы для спокойной подготовки к приёму врача." },
};

const goalsByMode: Record<LifecycleMode, readonly LifecycleGoal[]> = {
  adolescent: ["learn_cycle_safely", "manage_symptoms", "track_pms"],
  cycle: ["understand_cycle", "manage_symptoms", "track_pms", "avoid_pregnancy"],
  trying_to_conceive: ["conceive", "manage_symptoms"],
  pregnancy: ["pregnancy_wellbeing", "manage_symptoms"],
  postpartum: ["postpartum_recovery", "manage_symptoms"],
  perimenopause: ["manage_perimenopause", "manage_symptoms"],
  menopause_postmenopause: ["manage_menopause", "manage_symptoms"],
};

const programsByMode: Record<LifecycleMode, readonly CareProgram[]> = {
  adolescent: ["pms", "medication", "migraine", "iron", "pcos", "endometriosis"],
  cycle: ["pms", "contraception", "medication", "migraine", "iron", "pcos", "endometriosis"],
  trying_to_conceive: ["medication", "migraine", "iron", "pcos", "endometriosis"],
  pregnancy: ["medication", "migraine", "iron", "endometriosis"],
  postpartum: ["medication", "migraine", "iron", "endometriosis"],
  perimenopause: ["medication", "migraine", "iron", "hrt", "pcos", "endometriosis"],
  menopause_postmenopause: ["medication", "migraine", "iron", "hrt", "pcos", "endometriosis"],
};

export function getGoalsForMode(mode: LifecycleMode) { return goalsByMode[mode]; }
export function getProgramsForMode(mode: LifecycleMode) { return programsByMode[mode]; }
export function getDefaultGoalForMode(mode: LifecycleMode): LifecycleGoal { return goalsByMode[mode][0]; }

export function normalizeGoalForMode(mode: LifecycleMode, value?: string): LifecycleGoal {
  const legacy: Record<string, LifecycleGoal> = { understand: "understand_cycle", wellbeing: "manage_symptoms", pms: "track_pms" };
  const candidate = legacy[value ?? ""] ?? value;
  return goalsByMode[mode].includes(candidate as LifecycleGoal) ? candidate as LifecycleGoal : getDefaultGoalForMode(mode);
}

export function normalizeProgramsForMode(mode: LifecycleMode, values: readonly string[] = []): CareProgram[] {
  const allowed = new Set(programsByMode[mode]);
  return values.filter((value): value is CareProgram => carePrograms.includes(value as CareProgram) && allowed.has(value as CareProgram));
}

export function getLifecycleTransitionPreview(current: LifecycleMode, next: LifecycleMode, goal?: string, programs: readonly string[] = []) {
  const nextGoal = normalizeGoalForMode(next, goal);
  const nextPrograms = normalizeProgramsForMode(next, programs);
  const removedPrograms = programs.filter((program): program is CareProgram => carePrograms.includes(program as CareProgram) && !nextPrograms.includes(program as CareProgram));
  return {
    nextGoal,
    nextPrograms,
    removedPrograms,
    forecastWillHide: ["adolescent", "cycle", "trying_to_conceive"].includes(current) && !["adolescent", "cycle", "trying_to_conceive"].includes(next),
    forecastWillAppear: !["adolescent", "cycle", "trying_to_conceive"].includes(current) && ["adolescent", "cycle", "trying_to_conceive"].includes(next),
  };
}
