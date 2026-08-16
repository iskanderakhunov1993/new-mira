export const lifecycleModes = [
  "adolescent",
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
  baseKind: LifecycleBaseStage;
  journeyKind?: LifecycleJourney;
  returnToKind?: LifecycleBaseStage;
  startedOn: string;
  endedOn?: string;
  source: HealthStageSource;
  confidence: HealthStageConfidence;
  metadata?: Record<string, unknown>;
};

export const lifecycleBaseStages = ["adolescent", "cycle", "perimenopause", "menopause_postmenopause"] as const;
export type LifecycleBaseStage = typeof lifecycleBaseStages[number];

export const lifecycleJourneys = ["trying_to_conceive", "pregnancy", "postpartum"] as const;
export type LifecycleJourney = typeof lifecycleJourneys[number];

export type LifecycleContext = {
  baseKind: LifecycleBaseStage;
  journeyKind?: LifecycleJourney;
};

export function isLifecycleBaseStage(value: unknown): value is LifecycleBaseStage {
  return typeof value === "string" && lifecycleBaseStages.includes(value as LifecycleBaseStage);
}

export function isLifecycleJourney(value: unknown): value is LifecycleJourney {
  return typeof value === "string" && lifecycleJourneys.includes(value as LifecycleJourney);
}

export function resolveLifecycleMode(context: LifecycleContext): LifecycleMode {
  return context.journeyKind ?? context.baseKind;
}

export function lifecycleContextFromMode(mode: LifecycleMode, fallbackBase: LifecycleBaseStage = "cycle"): LifecycleContext {
  return isLifecycleBaseStage(mode) ? { baseKind: mode } : { baseKind: fallbackBase, journeyKind: mode };
}

type LifecycleStageContext = Partial<Pick<HealthStage, "kind" | "baseKind" | "journeyKind">>;

export function lifecycleContextFromStage(stage?: LifecycleStageContext | null): LifecycleContext {
  const legacyMode = stage?.kind && lifecycleModes.includes(stage.kind) ? stage.kind : "cycle";
  const legacyContext = lifecycleContextFromMode(legacyMode);
  const baseKind = isLifecycleBaseStage(stage?.baseKind) ? stage.baseKind : legacyContext.baseKind;
  const journeyKind = isLifecycleJourney(stage?.journeyKind)
    ? stage.journeyKind
    : isLifecycleJourney(legacyMode)
      ? legacyMode
      : undefined;

  return journeyKind && journeyIsAvailableForBase(baseKind, journeyKind)
    ? { baseKind, journeyKind }
    : { baseKind };
}

export function resolveHealthStageMode(stage?: LifecycleStageContext | null): LifecycleMode {
  return resolveLifecycleMode(lifecycleContextFromStage(stage));
}

export function journeyIsAvailableForBase(baseKind: LifecycleBaseStage, journeyKind?: LifecycleJourney): boolean {
  if (!journeyKind) return true;
  if (baseKind === "adolescent" || baseKind === "menopause_postmenopause") return false;
  return true;
}

export type LifecycleDiarySection = "period" | "symptoms" | "mood" | "sleep" | "digestion" | "discharge" | "energy" | "intimacy" | "medication" | "lifestyle" | "contraception" | "tests" | "feeding" | "measurements" | "menopause" | "notes";
export type LifecycleQuickActionIcon = "period" | "symptoms" | "concern" | "tests" | "temperature" | "medication" | "mood" | "sleep" | "feeding";
export type LifecycleQuickAction = { id: string; label: string; href: string; icon: LifecycleQuickActionIcon };

export type LifecycleModeDefinition = {
  label: string;
  shortLabel: string;
  description: string;
  todayTitle: string;
  todayDescription: string;
  diarySections: readonly LifecycleDiarySection[];
  quickActions: readonly LifecycleQuickAction[];
  quickFeelings: readonly string[];
  supportsCycleForecast: boolean;
  allowsCycleHistory: boolean;
  supportsFertilityTools: boolean;
  supportsBasalTemperature: boolean;
  supportsPregnancyTest: boolean;
  analyticsFocus: "cycle" | "observations" | "pregnancy" | "recovery";
};

export type LifecycleAnalyticsLabel = "Мой цикл" | "Беременность" | "Восстановление" | "Динамика";

export function getLifecycleAnalyticsLabel(mode: LifecycleMode): LifecycleAnalyticsLabel {
  switch (mode) {
    case "pregnancy": return "Беременность";
    case "postpartum": return "Восстановление";
    case "perimenopause":
    case "menopause_postmenopause": return "Динамика";
    default: return "Мой цикл";
  }
}

export const lifecycleModeDefinitions: Record<LifecycleMode, LifecycleModeDefinition> = {
  adolescent: {
    label: "Первый цикл и подростковый период", shortLabel: "Первый цикл", description: "Месячные, самочувствие и понятные объяснения без лишних взрослых разделов.",
    todayTitle: "Мой цикл и самочувствие", todayDescription: "Отмечайте месячные и самочувствие. Нерегулярность в первые годы бывает часто, а Mira поможет сохранить факты и вопросы.",
    diarySections: ["period", "symptoms", "mood", "sleep", "digestion", "discharge", "energy", "medication", "notes"],
    quickActions: [
      { id: "period", label: "Отметить\nмесячные", href: "/calendar?action=period", icon: "period" },
      { id: "wellbeing", label: "Самочувствие", href: "/diary?section=symptoms", icon: "symptoms" },
      { id: "mood", label: "Настроение", href: "/diary?section=mood", icon: "mood" },
      { id: "concern", label: "Мне\nплохо", href: "/concerns", icon: "concern" },
    ],
    quickFeelings: ["Спазмы", "Усталость", "Перепады настроения", "Вздутие"], supportsCycleForecast: true, allowsCycleHistory: true, supportsFertilityTools: false, supportsBasalTemperature: false, supportsPregnancyTest: false, analyticsFocus: "cycle",
  },
  cycle: {
    label: "Цикл и самочувствие", shortLabel: "Цикл", description: "Месячные, симптомы, личные закономерности и осторожные прогнозы.",
    todayTitle: "Ваш цикл сегодня", todayDescription: "Отмечайте самочувствие и наблюдайте изменения в своём темпе.",
    diarySections: ["period", "symptoms", "mood", "sleep", "digestion", "discharge", "energy", "intimacy", "medication", "lifestyle", "contraception", "tests", "measurements", "notes"],
    quickActions: [
      { id: "period", label: "Отметить\nмесячные", href: "/calendar?action=period", icon: "period" },
      { id: "symptoms", label: "Симптомы", href: "/diary?section=symptoms", icon: "symptoms" },
      { id: "concern", label: "Мне\nплохо", href: "/concerns", icon: "concern" },
    ],
    quickFeelings: ["Спазмы", "Чувствительная грудь", "Усталость", "Вздутие"], supportsCycleForecast: true, allowsCycleHistory: true, supportsFertilityTools: false, supportsBasalTemperature: true, supportsPregnancyTest: true, analyticsFocus: "cycle",
  },
  trying_to_conceive: {
    label: "Планирование беременности", shortLabel: "Планирование", description: "Цикл, тесты и наблюдения за фертильностью без гарантийных прогнозов.",
    todayTitle: "Наблюдения для планирования", todayDescription: "Тесты и температура помогают видеть данные, но не подтверждают овуляцию сами по себе.",
    diarySections: ["period", "symptoms", "mood", "sleep", "digestion", "discharge", "intimacy", "medication", "lifestyle", "tests", "measurements", "notes"],
    quickActions: [
      { id: "lh-test", label: "ЛГ-тест", href: "/diary?section=tests", icon: "tests" },
      { id: "temperature", label: "Температура", href: "/diary?section=measurements", icon: "temperature" },
      { id: "wellbeing", label: "Самочувствие", href: "/diary?section=symptoms", icon: "symptoms" },
      { id: "medication", label: "Лекарства", href: "/diary?section=medication", icon: "medication" },
    ],
    quickFeelings: ["Слизистые", "Спазмы", "Чувствительная грудь", "Усталость"], supportsCycleForecast: true, allowsCycleHistory: true, supportsFertilityTools: true, supportsBasalTemperature: true, supportsPregnancyTest: true, analyticsFocus: "cycle",
  },
  pregnancy: {
    label: "Беременность", shortLabel: "Беременность", description: "Самочувствие, лекарства и подготовка вопросов врачу без прогноза месячных.",
    todayTitle: "Беременность и самочувствие", todayDescription: "Фиксируйте только то, что помогает вам и врачу видеть картину.",
    diarySections: ["symptoms", "mood", "sleep", "digestion", "discharge", "medication", "lifestyle", "measurements", "notes"],
    quickActions: [
      { id: "wellbeing", label: "Самочувствие", href: "/diary?section=symptoms", icon: "symptoms" },
      { id: "medication", label: "Лекарства", href: "/diary?section=medication", icon: "medication" },
      { id: "mood", label: "Настроение", href: "/diary?section=mood", icon: "mood" },
      { id: "concern", label: "Тревожные\nпризнаки", href: "/concerns", icon: "concern" },
    ],
    quickFeelings: ["Тошнота", "Усталость", "Головная боль", "Вздутие"], supportsCycleForecast: false, allowsCycleHistory: false, supportsFertilityTools: false, supportsBasalTemperature: false, supportsPregnancyTest: false, analyticsFocus: "pregnancy",
  },
  postpartum: {
    label: "После родов", shortLabel: "После родов", description: "Восстановление, сон, настроение и постепенное возвращение к привычному ритму.",
    todayTitle: "Ваше восстановление", todayDescription: "Берегите ресурс: отмечайте самочувствие, сон и то, что хотите обсудить с врачом.",
    diarySections: ["period", "symptoms", "mood", "sleep", "digestion", "medication", "lifestyle", "feeding", "measurements", "notes"],
    quickActions: [
      { id: "recovery", label: "Восстановление", href: "/diary?section=symptoms", icon: "symptoms" },
      { id: "mood", label: "Настроение", href: "/diary?section=mood", icon: "mood" },
      { id: "sleep", label: "Сон", href: "/diary?section=sleep", icon: "sleep" },
      { id: "feeding", label: "Кормление", href: "/diary?section=feeding", icon: "feeding" },
    ],
    quickFeelings: ["Усталость", "Боль в спине", "Перепады настроения", "Бессонница"], supportsCycleForecast: false, allowsCycleHistory: false, supportsFertilityTools: false, supportsBasalTemperature: false, supportsPregnancyTest: false, analyticsFocus: "recovery",
  },
  perimenopause: {
    label: "Перименопауза", shortLabel: "Перименопауза", description: "Сон, настроение, приливы и изменения цикла — без фокуса на овуляции.",
    todayTitle: "Самочувствие в перименопаузе", todayDescription: "Отмечайте симптомы и кровотечения, если это важно вам. Прогноз месячных не является главным.",
    diarySections: ["period", "symptoms", "mood", "sleep", "digestion", "discharge", "energy", "intimacy", "medication", "lifestyle", "measurements", "menopause", "notes"],
    quickActions: [
      { id: "hot-flash", label: "Прилив", href: "/diary?section=menopause", icon: "symptoms" },
      { id: "sleep", label: "Сон", href: "/diary?section=menopause", icon: "sleep" },
      { id: "mood", label: "Настроение", href: "/diary?section=menopause", icon: "mood" },
      { id: "therapy", label: "Терапия", href: "/diary?section=menopause", icon: "medication" },
    ],
    quickFeelings: ["Приливы жара", "Ночная потливость", "Усталость", "Перепады настроения"], supportsCycleForecast: false, allowsCycleHistory: true, supportsFertilityTools: false, supportsBasalTemperature: false, supportsPregnancyTest: true, analyticsFocus: "observations",
  },
  menopause_postmenopause: {
    label: "Менопауза и после", shortLabel: "Менопауза", description: "Сон, приливы, настроение, здоровье и лекарства без календаря цикла.",
    todayTitle: "Самочувствие сегодня", todayDescription: "Собирайте спокойную личную картину: симптомы, сон, активность и заметки.",
    diarySections: ["symptoms", "mood", "sleep", "digestion", "discharge", "energy", "intimacy", "medication", "lifestyle", "measurements", "menopause", "notes"],
    quickActions: [
      { id: "hot-flash", label: "Прилив", href: "/diary?section=menopause", icon: "symptoms" },
      { id: "sleep", label: "Сон", href: "/diary?section=menopause", icon: "sleep" },
      { id: "mood", label: "Настроение", href: "/diary?section=menopause", icon: "mood" },
      { id: "therapy", label: "Терапия", href: "/diary?section=menopause", icon: "medication" },
    ],
    quickFeelings: ["Приливы жара", "Ночная потливость", "Усталость", "Перепады настроения"], supportsCycleForecast: false, allowsCycleHistory: false, supportsFertilityTools: false, supportsBasalTemperature: false, supportsPregnancyTest: false, analyticsFocus: "observations",
  },
};

export const lifecycleModeCopy = lifecycleModeDefinitions;
export function isLifecycleMode(value: unknown): value is LifecycleMode { return typeof value === "string" && lifecycleModes.includes(value as LifecycleMode); }
export function getLifecycleModeDefinition(mode?: LifecycleMode): LifecycleModeDefinition { return lifecycleModeDefinitions[mode ?? "cycle"]; }
export function modeSupportsCycleForecast(mode: LifecycleMode): boolean { return lifecycleModeDefinitions[mode].supportsCycleForecast; }
export function modeRequiresCycleSetup(mode: LifecycleMode): boolean { return modeSupportsCycleForecast(mode); }
export function modeAllowsCycleHistory(mode: LifecycleMode): boolean { return lifecycleModeDefinitions[mode].allowsCycleHistory; }

const lifecycleDiaryOptionAllowlist: Partial<Record<LifecycleMode, Partial<Record<LifecycleDiarySection, readonly string[]>>>> = {
  adolescent: {
    symptoms: ["Всё в порядке", "Спазмы", "Головная боль", "Мигрень", "Головокружение", "Усталость", "Чувствительная грудь", "Боль в спине", "Боль внизу живота", "Озноб", "Бессонница"],
    digestion: ["Без изменений", "Вздутие", "Тошнота", "Рвота", "Запор", "Диарея", "Газообразование", "Боль в животе", "Тяга к сладкому", "Повышенный аппетит", "Сниженный аппетит"],
    energy: ["Высокая энергия", "Нормальная энергия", "Мало энергии", "Спокойствие", "Радость", "Стресс", "Тревога", "Раздражительность", "Перепады настроения", "Плаксивость", "Сложно сосредоточиться", "Нет мотивации"],
  },
  trying_to_conceive: {
    symptoms: ["Всё в порядке", "Спазмы", "Головная боль", "Мигрень", "Головокружение", "Усталость", "Чувствительная грудь", "Боль в спине", "Боль внизу живота", "Отёки", "Бессонница"],
  },
  pregnancy: {
    symptoms: ["Всё в порядке", "Головная боль", "Мигрень", "Головокружение", "Усталость", "Чувствительная грудь", "Боль в спине", "Боль внизу живота", "Боль в суставах", "Боль в мышцах", "Отёки", "Озноб", "Бессонница"],
    digestion: ["Без изменений", "Вздутие", "Тошнота", "Рвота", "Запор", "Диарея", "Газообразование", "Боль в животе", "Изжога", "Тяга к сладкому", "Повышенный аппетит", "Сниженный аппетит"],
    discharge: ["Выделений нет", "Кремообразные", "Водянистые", "Липкие", "Слизистые", "Кровомажущие", "Нетипичные", "Белые комковатые", "Серые", "С неприятным запахом", "Зуд во влагалище", "Жжение", "Сухость во влагалище"],
    energy: ["Высокая энергия", "Нормальная энергия", "Мало энергии", "Спокойствие", "Радость", "Стресс", "Тревога", "Раздражительность", "Апатия", "Перепады настроения", "Подавленность", "Плаксивость", "Навязчивые мысли", "Сложно сосредоточиться", "Нет мотивации"],
  },
  postpartum: {
    symptoms: ["Всё в порядке", "Головная боль", "Мигрень", "Головокружение", "Усталость", "Чувствительная грудь", "Боль в спине", "Боль внизу живота", "Боль в суставах", "Боль в мышцах", "Отёки", "Озноб", "Ночная потливость", "Бессонница", "Забывчивость"],
    energy: ["Высокая энергия", "Нормальная энергия", "Мало энергии", "Спокойствие", "Радость", "Стресс", "Тревога", "Раздражительность", "Апатия", "Перепады настроения", "Подавленность", "Плаксивость", "Навязчивые мысли", "Сложно сосредоточиться", "Нет мотивации"],
  },
  perimenopause: {
    symptoms: ["Всё в порядке", "Головная боль", "Мигрень", "Головокружение", "Усталость", "Чувствительная грудь", "Боль в спине", "Боль внизу живота", "Боль в суставах", "Боль в мышцах", "Отёки", "Приливы жара", "Озноб", "Ночная потливость", "Бессонница", "Забывчивость"],
  },
  menopause_postmenopause: {
    symptoms: ["Всё в порядке", "Головная боль", "Мигрень", "Головокружение", "Усталость", "Боль в спине", "Боль в суставах", "Боль в мышцах", "Отёки", "Приливы жара", "Озноб", "Ночная потливость", "Бессонница", "Забывчивость"],
  },
};

export function filterLifecycleDiaryOptions(mode: LifecycleMode, section: LifecycleDiarySection, options: readonly string[]): string[] {
  const allowlist = lifecycleDiaryOptionAllowlist[mode]?.[section];
  return allowlist ? options.filter((option) => allowlist.includes(option)) : [...options];
}
