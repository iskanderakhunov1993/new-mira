import type { LifecycleMode } from "./lifecycle-mode";

/**
 * Structured daily facts that are meaningful only in a specific life stage.
 *
 * They deliberately describe what the person entered, not a medical
 * conclusion. Keeping the shape here makes the API, diary and analytics use
 * one contract instead of each screen inventing its own fields.
 */
export type LifecycleEntryData = {
  pregnancy?: {
    gestationalWeek?: number;
    systolicPressure?: number;
    diastolicPressure?: number;
    appointmentPlanned?: boolean;
  };
  postpartum?: {
    weeksSinceBirth?: number;
    feeding?: "breastfeeding" | "pumping" | "mixed" | "formula";
    recovery?: "comfortable" | "some_discomfort" | "difficult";
  };
  menopause?: {
    hotFlashCount?: number;
    hotFlashSeverity?: 1 | 2 | 3;
    hotFlashTriggers?: string[];
    nightSweat?: boolean;
    sleepQuality?: 1 | 2 | 3;
    moodScore?: 1 | 2 | 3 | 4 | 5;
    brainFog?: boolean;
    therapyTaken?: boolean;
  };
};

export type LifecycleTrackingArea = keyof LifecycleEntryData;

export function trackingAreasForMode(mode: LifecycleMode): readonly LifecycleTrackingArea[] {
  switch (mode) {
    case "pregnancy": return ["pregnancy"];
    case "postpartum": return ["postpartum"];
    case "perimenopause":
    case "menopause_postmenopause": return ["menopause"];
    default: return [];
  }
}

export function hasRelevantLifecycleData(data: LifecycleEntryData | undefined, mode: LifecycleMode): boolean {
  if (!data) return false;
  return trackingAreasForMode(mode).some((area) => data[area] !== undefined);
}

export function isLifecycleDataRelevantForMode(data: LifecycleEntryData | undefined, mode: LifecycleMode): boolean {
  if (!data) return true;
  const allowed = new Set(trackingAreasForMode(mode));
  return (Object.keys(data) as LifecycleTrackingArea[]).every((area) => allowed.has(area));
}
