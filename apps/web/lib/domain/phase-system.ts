/**
 * Phase System — экосистема 6 категорий жизненного цикла
 * Определение фаз, типы данных онбординга, алгоритмы
 */

export enum UserPhase {
  FIRST_CYCLES = "FIRST_CYCLES", // 13-18 лет, первые циклы
  ACTIVE_CYCLE = "ACTIVE_CYCLE", // 18-35, регулярный цикл
  PRE_PREGNANCY = "PRE_PREGNANCY", // планирование беременности
  PREGNANCY = "PREGNANCY", // беременность
  PERIMENOPAUSE = "PERIMENOPAUSE", // перименопауза 40-51
  POST_MENOPAUSE = "POST_MENOPAUSE", // менопауза 51+
}

export type OnboardingStep1Data = {
  birthDate: string; // ISO date
  age: number;
};

export type OnboardingStep2Data = OnboardingStep1Data & {
  goal:
    | "understand_cycle"
    | "planning_pregnancy"
    | "pregnant"
    | "pms_concerns"
    | "cycle_changes"
    | "menopause"
    | "teen_cycles";
};

export type OnboardingStep3Data = OnboardingStep2Data & {
  cycleStatus: "regular" | "irregular" | "first_year" | "no_cycle";
};

export type OnboardingStep4Data = OnboardingStep3Data & {
  contraception: Array<
    | "inactive"
    | "condom"
    | "hormonal"
    | "iud"
    | "calendar"
    | "none"
  >;
};

export type OnboardingStep5Data = OnboardingStep4Data & {
  topSymptoms: Array<
    | "period_pain"
    | "pms_mood"
    | "irregularity"
    | "heavy_bleeding"
    | "cycle_skip"
    | "hot_flashes"
    | "dryness"
    | "sleep_issues"
    | "other"
  >;
};

export type OnboardingData = OnboardingStep5Data & {
  confirmedPhase: UserPhase;
};

// Phase descriptions for UI
export const phaseLabels: Record<UserPhase, string> = {
  [UserPhase.FIRST_CYCLES]: "Только начала",
  [UserPhase.ACTIVE_CYCLE]: "Активный цикл",
  [UserPhase.PRE_PREGNANCY]: "Планирую беременность",
  [UserPhase.PREGNANCY]: "Беременность",
  [UserPhase.PERIMENOPAUSE]: "Перименопауза",
  [UserPhase.POST_MENOPAUSE]: "Менопауза",
};

export const phaseDescriptions: Record<UserPhase, string> = {
  [UserPhase.FIRST_CYCLES]:
    "Пока цикл только устанавливается. Простой дневник без взрослых разделов.",
  [UserPhase.ACTIVE_CYCLE]:
    "Регулярный цикл с нужными деталями: ПМС, овуляция, контрацепция.",
  [UserPhase.PRE_PREGNANCY]:
    "Подготовка к зачатию: температура, тесты, витамины, фертильность.",
  [UserPhase.PREGNANCY]:
    "Беременность: неделя, шевеления, развитие плода, здоровье.",
  [UserPhase.PERIMENOPAUSE]:
    "Цикл меняется: приливы, сон, нерегулярность, эмоции.",
  [UserPhase.POST_MENOPAUSE]:
    "После менопаузы: здоровье костей, сон, интимное здоровье.",
};

/**
 * Определяет UserPhase на основе ответов онбординга
 */
export function determinePhase(data: OnboardingStep5Data): UserPhase {
  const { age, goal, cycleStatus } = data;

  // Явно заявленные цели имеют приоритет
  if (goal === "teen_cycles") return UserPhase.FIRST_CYCLES;
  if (goal === "pregnant") return UserPhase.PREGNANCY;
  if (goal === "planning_pregnancy") return UserPhase.PRE_PREGNANCY;

  // Возраст + симптомы
  if (age >= 51 || (age >= 45 && cycleStatus === "no_cycle"))
    return UserPhase.POST_MENOPAUSE;

  if (
    age >= 40 &&
    cycleStatus === "irregular" &&
    data.topSymptoms.includes("hot_flashes")
  )
    return UserPhase.PERIMENOPAUSE;

  if (age >= 13 && age <= 18) return UserPhase.FIRST_CYCLES;

  // По умолчанию — активный цикл
  return UserPhase.ACTIVE_CYCLE;
}

/**
 * Валидирует данные на каждом шаге
 */
export function validateStep1(data: OnboardingStep1Data): string[] {
  const errors: string[] = [];

  if (!data.birthDate) {
    errors.push("Укажите дату рождения");
  }

  if (data.age < 13 || data.age > 100) {
    errors.push("Возраст должен быть от 13 до 100 лет");
  }

  return errors;
}

export function validateStep2(data: OnboardingStep2Data): string[] {
  const errors = validateStep1(data);

  if (!data.goal) {
    errors.push("Выберите вашу цель");
  }

  return errors;
}

export function validateStep3(data: OnboardingStep3Data): string[] {
  const errors = validateStep2(data);

  if (!data.cycleStatus) {
    errors.push("Выберите статус цикла");
  }

  return errors;
}

export function validateStep4(data: OnboardingStep4Data): string[] {
  const errors = validateStep3(data);

  if (data.contraception.length === 0) {
    errors.push("Выберите хотя бы один вариант контрацепции");
  }

  return errors;
}

export function validateStep5(data: OnboardingStep5Data): string[] {
  const errors = validateStep4(data);

  if (data.topSymptoms.length === 0) {
    errors.push("Выберите хотя бы один симптом");
  }

  return errors;
}
