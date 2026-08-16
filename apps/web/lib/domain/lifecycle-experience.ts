import {
  filterLifecycleDiaryOptions,
  getLifecycleModeDefinition,
  resolveHealthStageMode,
  type HealthStage,
  type LifecycleDiarySection,
  type LifecycleMode,
  type LifecycleQuickAction,
} from "./lifecycle-mode";

/**
 * Screen-specific lifecycle policy.
 *
 * Route modules should render these view-models instead of interpreting the
 * individual capabilities from LifecycleModeDefinition themselves.  This keeps
 * a new lifecycle mode local to the domain layer.
 */
export function getLifecycleExperience(stage?: Partial<HealthStage> | null) {
  const mode = resolveHealthStageMode(stage);
  const definition = getLifecycleModeDefinition(mode);
  const isCycleAnalytics = definition.analyticsFocus === "cycle";
  const analyticsLabel = lifecycleAnalyticsLabel(mode);

  return {
    mode,
    forToday(): TodayExperience {
      return {
        mode,
        label: definition.shortLabel,
        title: definition.todayTitle,
        description: definition.todayDescription,
        quickActions: definition.quickActions,
        cycleForecast: definition.supportsCycleForecast,
        cycleHistory: definition.allowsCycleHistory,
        analyticsKind: definition.analyticsFocus,
        analyticsLabel,
        showFertilityContext: mode !== "adolescent",
      };
    },
    forDiary(): DiaryExperience {
      return {
        mode,
        label: definition.shortLabel,
        cycleForecast: definition.supportsCycleForecast,
        basalTemperature: definition.supportsBasalTemperature,
        quickFeelings: definition.quickFeelings,
        allowsSection: (section) => definition.diarySections.includes(section),
        filterOptions: (section, options) => filterLifecycleDiaryOptions(mode, section, options),
        allowsMedicationReason: (reason) => {
          if (reason === "contraception") return mode === "cycle";
          if (reason === "heavy_bleeding") return definition.diarySections.includes("period") && mode !== "pregnancy";
          return true;
        },
      };
    },
    forKnowledge(): KnowledgeExperience {
      return {
        mode,
        label: definition.shortLabel,
        cycleForecast: definition.supportsCycleForecast,
        analyticsLabel,
        topicIds: topicIdsFor(mode),
        searchPlaceholder: knowledgeSearchPlaceholder(mode),
        introduction: knowledgeIntroduction(mode, definition.analyticsFocus),
      };
    },
    forAnalytics(): AnalyticsExperience {
      return {
        mode,
        label: definition.shortLabel,
        title: definition.todayTitle,
        kind: definition.analyticsFocus,
        cycleForecast: definition.supportsCycleForecast,
        analyticsLabel,
      };
    },
    forInsights(): InsightsExperience {
      return {
        mode,
        label: definition.shortLabel,
        kind: definition.analyticsFocus,
        cycleForecast: definition.supportsCycleForecast,
        analyticsLabel,
        introduction: isCycleAnalytics
          ? "Коротко о том, что изменилось или повторяется."
          : "Наблюдения по самочувствию появляются только после достаточных личных отметок.",
      };
    },
    forCalendar(): CalendarExperience {
      return { fertilityTools: definition.supportsFertilityTools };
    },
    forOnboarding(): OnboardingExperience {
      return { mode, label: definition.shortLabel, requiresCycleSetup: definition.supportsCycleForecast };
    },
    forProfile(): ProfileExperience {
      return {
        mode,
        label: definition.shortLabel,
        cycleForecast: definition.supportsCycleForecast,
        analyticsLabel,
      };
    },
  };
}

export type TodayExperience = {
  mode: LifecycleMode;
  label: string;
  title: string;
  description: string;
  quickActions: readonly LifecycleQuickAction[];
  cycleForecast: boolean;
  cycleHistory: boolean;
  analyticsKind: "cycle" | "observations" | "pregnancy" | "recovery";
  analyticsLabel: LifecycleAnalyticsLabel;
  showFertilityContext: boolean;
};

export type DiaryExperience = {
  mode: LifecycleMode;
  label: string;
  cycleForecast: boolean;
  basalTemperature: boolean;
  quickFeelings: readonly string[];
  allowsSection(section: LifecycleDiarySection): boolean;
  filterOptions(section: LifecycleDiarySection, options: readonly string[]): string[];
  allowsMedicationReason(reason: "contraception" | "heavy_bleeding" | string): boolean;
};

export type KnowledgeExperience = {
  mode: LifecycleMode;
  label: string;
  cycleForecast: boolean;
  analyticsLabel: LifecycleAnalyticsLabel;
  topicIds: readonly string[];
  searchPlaceholder: string;
  introduction: string;
};

export type AnalyticsExperience = {
  mode: LifecycleMode;
  label: string;
  title: string;
  kind: "cycle" | "observations" | "pregnancy" | "recovery";
  cycleForecast: boolean;
  analyticsLabel: LifecycleAnalyticsLabel;
};

export type InsightsExperience = {
  mode: LifecycleMode;
  label: string;
  kind: "cycle" | "observations" | "pregnancy" | "recovery";
  cycleForecast: boolean;
  analyticsLabel: LifecycleAnalyticsLabel;
  introduction: string;
};

export type CalendarExperience = { fertilityTools: boolean };
export type OnboardingExperience = { mode: LifecycleMode; label: string; requiresCycleSetup: boolean };
export type LifecycleAnalyticsLabel = "Мой цикл" | "Наблюдения" | "Беременность" | "Восстановление" | "Динамика";
export type ProfileExperience = { mode: LifecycleMode; label: string; cycleForecast: boolean; analyticsLabel: LifecycleAnalyticsLabel };

function lifecycleAnalyticsLabel(mode: LifecycleMode): LifecycleAnalyticsLabel {
  switch (mode) {
    case "pregnancy": return "Беременность";
    case "postpartum": return "Восстановление";
    case "perimenopause":
    case "menopause_postmenopause": return "Динамика";
    case "adolescent": return "Наблюдения";
    default: return "Мой цикл";
  }
}

function topicIdsFor(mode: LifecycleMode): readonly string[] {
  switch (mode) {
    case "adolescent": return ["adolescent", "period", "wellbeing", "pms", "important"];
    case "trying_to_conceive": return ["fertility", "cycle", "discharge", "wellbeing", "important"];
    case "pregnancy": return ["pregnancy", "wellbeing", "important", "conditions"];
    case "postpartum": return ["postpartum", "wellbeing", "important", "conditions"];
    case "perimenopause": return ["perimenopause", "wellbeing", "important", "conditions", "sexual-health"];
    case "menopause_postmenopause": return ["menopause", "wellbeing", "important", "conditions", "sexual-health"];
    case "cycle": return ["cycle", "period", "wellbeing", "pms", "important", "fertility"];
  }
}

function knowledgeSearchPlaceholder(mode: LifecycleMode): string {
  switch (mode) {
    case "adolescent": return "Поиск: первые месячные, боль, ПМС…";
    case "trying_to_conceive": return "Поиск: ЛГ-тест, температура, фертильность…";
    case "pregnancy": return "Поиск: самочувствие, лекарства, вопросы врачу…";
    case "postpartum": return "Поиск: восстановление, сон, самочувствие…";
    case "menopause_postmenopause": return "Поиск: приливы, сон, комфорт, терапия…";
    case "perimenopause": return "Поиск: приливы, сон, кровотечения…";
    case "cycle": return "Поиск: ПМС, овуляция, боль…";
  }
}

function knowledgeIntroduction(mode: LifecycleMode, analyticsKind: AnalyticsExperience["kind"]): string {
  switch (mode) {
    case "adolescent": return "Понятные материалы о первых циклах, самочувствии и ситуациях, когда лучше попросить помощи.";
    case "trying_to_conceive": return "Материалы о тестах, температуре и календарных ориентирах без обещаний овуляции или беременности.";
    case "pregnancy": return "Материалы о самочувствии, лекарствах и вопросах, которые можно подготовить для врача. Это подборка для чтения, а не медицинская рекомендация.";
    case "postpartum": return "Материалы о восстановлении, сне и самочувствии после родов. Это подборка для чтения, а не медицинская рекомендация.";
    default: return analyticsKind === "observations"
      ? "Материалы о самочувствии в текущем периоде жизни и ваших отметках. Это подборка для чтения, а не медицинский вывод."
      : "Материалы по текущему циклу и сегодняшним отметкам. Это подборка для чтения, а не медицинский вывод.";
  }
}
