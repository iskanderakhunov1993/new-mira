import type { DomainEntry } from "./types";
import { buildCycleRecords, dateDiff } from "./cycle-engine";

const EXCLUDED = new Set(["всё в порядке", "без изменений", "выделений нет", "секса не было", "ничего не принимала"]);
const PRIVATE_PREFIXES = ["секс ", "оральный", "анальный", "мастурбация", "интимные", "секс-игрушки", "оргазм"];

function normalize(value: string) { return value.trim().replace(/\s+/g, " ").toLocaleLowerCase("ru-RU"); }
function isAnalyzable(value: string) { const key = normalize(value); return Boolean(key) && !EXCLUDED.has(key) && !PRIVATE_PREFIXES.some((prefix) => key.startsWith(prefix)); }

export type PmsPattern = "pms_pattern" | "no_clear_pattern" | "insufficient";

export type PmsAnalytics = {
  cyclesAnalyzed: number;
  ready: boolean;
  stable: boolean;
  follicularDays: number;
  lutealDays: number;
  follicularLoad: number;
  lutealLoad: number;
  follicularPerDay: number | undefined;
  lutealPerDay: number | undefined;
  pmsIndex: number | undefined;
  pattern: PmsPattern;
  topSymptoms: { name: string; days: number; averageIntensity?: number }[];
};

/**
 * Compares symptom load in the two halves of each completed cycle.
 *
 * The luteal window is estimated as the last N days before the next period
 * start (a standard ~14-day luteal phase). Mira deliberately does not claim a
 * confirmed ovulation: the split is a transparent orientation used only to
 * describe the user's own notes, not a medical conclusion.
 */
export function buildPmsAnalytics<T extends DomainEntry>(entries: T[], today: string, options: { lutealDays?: number } = {}): PmsAnalytics {
  const lutealLength = options.lutealDays ?? 14;
  const cycles = buildCycleRecords(entries, today).filter((cycle) => cycle.completed);

  const follicularTracked = new Set<string>();
  const lutealTracked = new Set<string>();
  let follicularLoad = 0;
  let lutealLoad = 0;
  const lutealSymptoms = new Map<string, { label: string; dates: Set<string>; intensities: number[] }>();

  for (const cycle of cycles) {
    const lutealStartIndex = Math.max(1, cycle.length - lutealLength);
    for (const entry of cycle.entries) {
      const dayIndex = dateDiff(cycle.start, entry.date);
      const inLuteal = dayIndex >= lutealStartIndex;
      for (const label of entry.symptoms ?? []) {
        if (!isAnalyzable(label)) continue;
        const intensity = entry.symptomIntensity?.[label] ?? 1;
        if (inLuteal) {
          lutealTracked.add(entry.date);
          lutealLoad += intensity;
          const key = normalize(label);
          const row = lutealSymptoms.get(key) ?? { label: label.trim(), dates: new Set<string>(), intensities: [] };
          row.dates.add(entry.date);
          row.intensities.push(intensity);
          lutealSymptoms.set(key, row);
        } else {
          follicularTracked.add(entry.date);
          follicularLoad += intensity;
        }
      }
    }
  }

  const follicularDays = follicularTracked.size;
  const lutealDays = lutealTracked.size;
  const follicularPerDay = follicularDays ? follicularLoad / follicularDays : undefined;
  const lutealPerDay = lutealDays ? lutealLoad / lutealDays : undefined;
  const pmsIndex = follicularPerDay !== undefined && lutealPerDay !== undefined && follicularPerDay > 0 ? lutealPerDay / follicularPerDay : undefined;

  const topSymptoms = [...lutealSymptoms.values()]
    .map((row) => ({
      name: row.label,
      days: row.dates.size,
      averageIntensity: row.intensities.length ? row.intensities.reduce((sum, value) => sum + value, 0) / row.intensities.length : undefined,
    }))
    .sort((first, second) => second.days - first.days || first.name.localeCompare(second.name, "ru"))
    .slice(0, 5);

  const ready = cycles.length >= 2;
  const stable = cycles.length >= 3;
  let pattern: PmsPattern = "insufficient";
  if (ready && lutealDays >= 2 && follicularDays >= 1 && lutealPerDay !== undefined && follicularPerDay !== undefined) {
    pattern = lutealPerDay >= 1.5 * follicularPerDay ? "pms_pattern" : "no_clear_pattern";
  }

  return {
    cyclesAnalyzed: cycles.length,
    ready,
    stable,
    follicularDays,
    lutealDays,
    follicularLoad,
    lutealLoad,
    follicularPerDay,
    lutealPerDay,
    pmsIndex,
    pattern,
    topSymptoms,
  };
}