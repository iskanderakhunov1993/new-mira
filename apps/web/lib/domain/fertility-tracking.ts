import type { DomainEntry } from "./types";

export type FertilityTrackingSummary = {
  lhTests: { total: number; positive: number; negative: number; latest?: { date: string; result: "positive" | "negative" | "unclear" } };
  basalTemperature: { total: number; latest?: { date: string; value: number } };
  totalTrackingDays: number;
  readiness: "empty" | "starter" | "growing";
};

/**
 * Returns recorded fertility-related facts only. It deliberately does not infer
 * ovulation, a fertile window, or a chance of pregnancy from these entries.
 */
export function buildFertilityTrackingSummary(entries: DomainEntry[]): FertilityTrackingSummary {
  const ordered = [...entries].sort((left, right) => left.date.localeCompare(right.date));
  const lhEntries = ordered.filter((entry): entry is DomainEntry & { ovulationTest: "positive" | "negative" | "unclear" } => Boolean(entry.ovulationTest));
  const temperatureEntries = ordered.filter((entry): entry is DomainEntry & { basalTemperature: number } => typeof entry.basalTemperature === "number");
  const trackedDates = new Set([...lhEntries, ...temperatureEntries].map((entry) => entry.date));
  const totalTrackingDays = trackedDates.size;

  return {
    lhTests: {
      total: lhEntries.length,
      positive: lhEntries.filter((entry) => entry.ovulationTest === "positive").length,
      negative: lhEntries.filter((entry) => entry.ovulationTest === "negative").length,
      latest: lhEntries.at(-1) ? { date: lhEntries.at(-1)!.date, result: lhEntries.at(-1)!.ovulationTest } : undefined,
    },
    basalTemperature: {
      total: temperatureEntries.length,
      latest: temperatureEntries.at(-1) ? { date: temperatureEntries.at(-1)!.date, value: temperatureEntries.at(-1)!.basalTemperature } : undefined,
    },
    totalTrackingDays,
    readiness: totalTrackingDays === 0 ? "empty" : totalTrackingDays < 5 ? "starter" : "growing",
  };
}
