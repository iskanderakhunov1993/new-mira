import type { DomainEntry } from "./types";

const EXCLUDED = new Set(["всё в порядке", "без изменений", "выделений нет", "секса не было", "ничего не принимала"]);
const PRIVATE_PREFIXES = ["секс ", "оральный", "анальный", "мастурбация", "интимные", "секс-игрушки", "оргазм"];

export type LifecycleObservationAnalytics = {
  trackedDays: number;
  trackedWeeks: number;
  topSymptoms: { key: string; name: string; days: number; averageIntensity?: number; weeks: number[] }[];
};

function normalize(value: string) { return value.trim().replace(/\s+/g, " ").toLocaleLowerCase("ru-RU"); }
function isAnalyzable(value: string) { const key = normalize(value); return Boolean(key) && !EXCLUDED.has(key) && !PRIVATE_PREFIXES.some((prefix) => key.startsWith(prefix)); }
function startOfWeek(date: string) { const value = new Date(`${date}T12:00:00Z`); value.setUTCDate(value.getUTCDate() - ((value.getUTCDay() + 6) % 7)); return value.toISOString().slice(0, 10); }
function addDays(date: string, amount: number) { const value = new Date(`${date}T12:00:00Z`); value.setUTCDate(value.getUTCDate() + amount); return value.toISOString().slice(0, 10); }

export function buildLifecycleObservationAnalytics<T extends DomainEntry>(entries: T[], options: { weeks?: number; limit?: number } = {}): LifecycleObservationAnalytics {
  const weekCount = options.weeks ?? 6;
  const dated = entries.slice().sort((first, second) => first.date.localeCompare(second.date));
  const rangeEnd = dated.at(-1)?.date;
  if (!rangeEnd) return { trackedDays: 0, trackedWeeks: 0, topSymptoms: [] };
  const lastWeek = startOfWeek(rangeEnd);
  const weeks = Array.from({ length: weekCount }, (_, index) => addDays(lastWeek, (index - weekCount + 1) * 7));
  const relevant = dated.filter((entry) => entry.date >= weeks[0] && entry.date <= addDays(lastWeek, 6));
  const names = new Map<string, string>();
  const observations = new Map<string, { date: string; intensity?: number }[]>();
  for (const entry of relevant) {
    const seen = new Set<string>();
    for (const label of entry.symptoms ?? []) {
      if (!isAnalyzable(label)) continue;
      const key = normalize(label);
      if (seen.has(key)) continue;
      seen.add(key);
      names.set(key, names.get(key) ?? label.trim());
      observations.set(key, [...(observations.get(key) ?? []), { date: entry.date, intensity: entry.symptomIntensity?.[label] }]);
    }
  }
  const topSymptoms = [...observations.entries()].map(([key, rows]) => {
    const intensity = rows.map((row) => row.intensity).filter((value): value is number => typeof value === "number");
    return { key, name: names.get(key)!, days: new Set(rows.map((row) => row.date)).size, averageIntensity: intensity.length ? intensity.reduce((sum, value) => sum + value, 0) / intensity.length : undefined, weeks: weeks.map((week) => rows.filter((row) => startOfWeek(row.date) === week).length) };
  }).sort((first, second) => second.days - first.days || first.name.localeCompare(second.name, "ru")).slice(0, options.limit ?? 5);
  const tracked = relevant.filter((entry) => (entry.symptoms ?? []).some(isAnalyzable));
  return { trackedDays: new Set(tracked.map((entry) => entry.date)).size, trackedWeeks: new Set(tracked.map((entry) => startOfWeek(entry.date))).size, topSymptoms };
}
