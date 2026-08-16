import { buildLifecycleObservationAnalytics, type LifecycleObservationAnalytics } from "./lifecycle-observation-analytics";
import type { LifecycleMode } from "./lifecycle-mode";
import { hasRelevantLifecycleData } from "./lifecycle-tracking";
import type { DomainEntry } from "./types";

export type LifecycleAnalyticsCompleteness = {
  trackedDays: number;
  level: "not_started" | "collecting" | "enough_data";
  label: string;
  description: string;
};

export type LifecycleModeAnalytics = {
  title: string;
  description: string;
  emptyText: string;
  observations: LifecycleObservationAnalytics;
  completeness: LifecycleAnalyticsCompleteness;
  facts: { label: string; value: string }[];
};

function completeness(trackedDays: number, trackedWeeks: number): LifecycleAnalyticsCompleteness {
  if (!trackedDays) return { trackedDays, level: "not_started", label: "Пока нет отметок", description: "Добавьте только те факты, которые важны вам." };
  if (trackedDays < 7 || trackedWeeks < 3) return { trackedDays, level: "collecting", label: "Собираем картину", description: `Сейчас ${trackedDays} ${trackedDays === 1 ? "день" : trackedDays < 5 ? "дня" : "дней"} с отметками. Для первого сравнения нужно больше регулярных записей.` };
  return { trackedDays, level: "enough_data", label: "Есть личная динамика", description: "Сравниваем только фактически отмеченные дни; пропуски не считаем отсутствием симптомов." };
}

function countEntries<T extends DomainEntry>(entries: T[], predicate: (entry: T) => boolean) {
  return entries.filter(predicate).length;
}

export function buildLifecycleModeAnalytics<T extends DomainEntry>(entries: T[], mode: LifecycleMode): LifecycleModeAnalytics {
  const observations = buildLifecycleObservationAnalytics(entries);
  const structuredDays = countEntries(entries, (entry) => hasRelevantLifecycleData(entry.lifecycleData, mode));
  const trackedDays = Math.max(observations.trackedDays, structuredDays);
  const trackedWeeks = structuredDays > 0 ? Math.max(observations.trackedWeeks, 1) : observations.trackedWeeks;
  const data = completeness(trackedDays, trackedWeeks);

  switch (mode) {
    case "pregnancy": {
      const latestWeek = entries.slice().sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.lifecycleData?.pregnancy?.gestationalWeek;
      const pressureDays = countEntries(entries, (entry) => entry.lifecycleData?.pregnancy?.systolicPressure !== undefined && entry.lifecycleData?.pregnancy?.diastolicPressure !== undefined);
      const appointments = countEntries(entries, (entry) => entry.lifecycleData?.pregnancy?.appointmentPlanned === true);
      return { title: "Беременность и самочувствие", description: "Личная сводка по самочувствию и введённым фактам без медицинских выводов.", emptyText: "Пока нет отметок для динамики. Начните с самочувствия, сна или лекарств, если это важно вам.", observations, completeness: data, facts: [{ label: "Срок", value: latestWeek ? `${latestWeek} нед.` : "Не указан" }, { label: "Дней с давлением", value: String(pressureDays) }, { label: "Запланировано визитов", value: String(appointments) }] };
    }
    case "postpartum": {
      const feedingDays = countEntries(entries, (entry) => entry.lifecycleData?.postpartum?.feeding !== undefined);
      const recoveryDays = countEntries(entries, (entry) => entry.lifecycleData?.postpartum?.recovery !== undefined);
      return { title: "Восстановление и ресурс", description: "Сон, настроение и восстановление — только по вашим отметкам.", emptyText: "Пока нет отметок для динамики. Начните с самочувствия, сна, настроения или кормления — только с того, что важно вам.", observations, completeness: data, facts: [{ label: "Дней с кормлением", value: String(feedingDays) }, { label: "Дней с оценкой восстановления", value: String(recoveryDays) }] };
    }
    case "perimenopause":
    case "menopause_postmenopause": {
      const hotFlashes = entries.reduce((sum, entry) => sum + (entry.lifecycleData?.menopause?.hotFlashCount ?? 0), 0);
      const nightSweatDays = countEntries(entries, (entry) => entry.lifecycleData?.menopause?.nightSweat === true);
      const therapyDays = countEntries(entries, (entry) => entry.lifecycleData?.menopause?.therapyTaken === true);
      const isPerimenopause = mode === "perimenopause";
      return { title: isPerimenopause ? "Динамика самочувствия" : "Самочувствие и поддержка", description: isPerimenopause ? "Сон, настроение, приливы и изменения цикла — по вашим личным отметкам." : "Симптомы, сон и поддержка — по вашим личным отметкам.", emptyText: "Пока нет отметок для динамики. Начните с приливов, сна, настроения или другого важного симптома.", observations, completeness: data, facts: [{ label: "Приливов отмечено", value: String(hotFlashes) }, { label: "Ночей с потливостью", value: String(nightSweatDays) }, { label: "Дней с терапией", value: String(therapyDays) }] };
    }
    default:
      return { title: "Динамика самочувствия", description: "Наблюдения строятся только на ваших фактических отметках.", emptyText: "Пока нет отметок для динамики. Начните с самочувствия, если хотите видеть личную динамику.", observations, completeness: data, facts: [] };
  }
}
