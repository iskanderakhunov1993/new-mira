import type { LifecycleMode } from "./lifecycle-mode";

export const reportKeys = ["periods", "pain", "symptoms", "medications", "context", "assessments", "mood", "sleep", "patterns", "comparison", "questions", "notes", "intimacy", "menopause", "temperature", "pregnancy", "postpartum"] as const;
export type ReportKey = (typeof reportKeys)[number];

export type ReportModeConfig = {
  summaryTitle: string;
  intro: string;
  visibleKeys: readonly ReportKey[];
  defaultSelected: readonly ReportKey[];
  labels: Partial<Record<ReportKey, { label: string; hint: string }>>;
};

const commonKeys: readonly ReportKey[] = ["pain", "symptoms", "medications", "context", "assessments", "mood", "sleep", "patterns", "questions", "notes", "intimacy"];
const commonDefaults: readonly ReportKey[] = ["pain", "symptoms", "medications", "context", "assessments", "mood", "sleep", "patterns", "questions"];

export function getReportModeConfig(mode: LifecycleMode): ReportModeConfig {
  if (mode === "perimenopause") return {
    summaryTitle: "Сводка изменений в перименопаузе",
    intro: "Соберите изменения кровотечений, симптомы, сон и фактические приёмы препаратов для разговора со специалистом.",
    visibleKeys: ["periods", "menopause", ...commonKeys],
    defaultSelected: ["periods", "menopause", ...commonDefaults],
    labels: {
      periods: { label: "Кровотечения и изменения", hint: "Даты, интенсивность и важные отметки" },
      menopause: { label: "Приливы, сон и настроение", hint: "Приливы, потливость и нагрузка симптомов" },
      context: { label: "Активность и дополнительные отметки", hint: "Факты по датам, без интерпретации" },
      patterns: { label: "Динамика симптомов", hint: "Частота по выбранному периоду" },
    },
  };

  if (mode === "menopause_postmenopause") return {
    summaryTitle: "Сводка самочувствия после менопаузы",
    intro: "Соберите симптомы, сон, настроение и фактические приёмы назначенной терапии без календаря цикла.",
    visibleKeys: ["menopause", ...commonKeys],
    defaultSelected: ["menopause", ...commonDefaults],
    labels: {
      menopause: { label: "Приливы, сон и настроение", hint: "Приливы, потливость и нагрузка симптомов" },
      context: { label: "Активность и дополнительные отметки", hint: "Факты по датам, без интерпретации" },
      patterns: { label: "Динамика самочувствия", hint: "Частота симптомов по выбранному периоду" },
      intimacy: { label: "Урогенитальный и интимный комфорт", hint: "Приватно и только после вашего выбора" },
    },
  };

  if (mode === "pregnancy") return {
    summaryTitle: "Сводка самочувствия во время беременности",
    intro: "Соберите симптомы, сон, лекарства, срок и подготовленные вопросы для планового разговора со специалистом.",
    visibleKeys: ["pregnancy", ...commonKeys],
    defaultSelected: ["pregnancy", ...commonDefaults],
    labels: { patterns: { label: "Динамика самочувствия", hint: "Фактические отметки по неделям" } },
  };

  if (mode === "postpartum") return {
    summaryTitle: "Сводка послеродового восстановления",
    intro: "Соберите самочувствие, сон, настроение, кормление, восстановление и лекарства.",
    visibleKeys: ["postpartum", ...commonKeys],
    defaultSelected: ["postpartum", ...commonDefaults],
    labels: { patterns: { label: "Динамика восстановления", hint: "Фактические отметки по неделям" } },
  };

  return {
    summaryTitle: mode === "trying_to_conceive" ? "Сводка для планирования" : "Сводка цикла и самочувствия",
    intro: "Соберите факты о цикле, симптомах и лекарствах для разговора со специалистом.",
    visibleKeys: reportKeys.filter((key) => key !== "menopause" && (key !== "temperature" || mode === "cycle" || mode === "trying_to_conceive")),
    defaultSelected: reportKeys.filter((key) => key !== "menopause" && key !== "notes" && key !== "intimacy" && (key !== "temperature" || mode === "cycle" || mode === "trying_to_conceive")),
    labels: {},
  };
}

export function reportSelectionForMode(mode: LifecycleMode): Record<ReportKey, boolean> {
  const selected = new Set(getReportModeConfig(mode).defaultSelected);
  return Object.fromEntries(reportKeys.map((key) => [key, selected.has(key)])) as Record<ReportKey, boolean>;
}
