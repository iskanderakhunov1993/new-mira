import type { DomainEntry } from "./types";

export type MenopauseCorrelationKey = "nightSweatSleep" | "flashesMood" | "sleepMood";

export type MenopauseCorrelation = {
  key: MenopauseCorrelationKey;
  observed: boolean;
  withValue: number | undefined;
  withoutValue: number | undefined;
  withDays: number;
  withoutDays: number;
  direction: "better" | "worse" | "similar";
};

export type MenopauseCorrelations = {
  windowDays: number;
  correlations: MenopauseCorrelation[];
  observed: MenopauseCorrelation[];
};

function average(values: number[]): number | undefined {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : undefined;
}

function gap(width: number, first: number, second: number) {
  return Math.abs(first - second) >= width;
}

function makeCorrelation(key: MenopauseCorrelationKey, withValues: number[], withoutValues: number[], threshold: number): MenopauseCorrelation {
  const withValue = average(withValues);
  const withoutValue = average(withoutValues);
  const observed = withValues.length >= 3 && withoutValues.length >= 3 && withValue !== undefined && withoutValue !== undefined && gap(threshold, withValue, withoutValue);
  const direction = !observed ? "similar" : withValue! > withoutValue! ? "better" : "worse";
  return { key, observed, withValue, withoutValue, withDays: withValues.length, withoutDays: withoutValues.length, direction };
}

/**
 * Descriptive pairwise comparisons between menopause symptoms.
 *
 * Each relation groups the user's own days by one state and compares the
 * average of another value, requiring at least three days per group before
 * saying anything. The result is a transparent observation about notes, never
 * a medical conclusion about cause.
 */
export function buildMenopauseCorrelations<T extends DomainEntry>(entries: T[], today: string, options: { days?: number } = {}): MenopauseCorrelations {
  const windowDays = options.days ?? 30;
  const end = new Date(`${today}T12:00:00Z`).getTime();
  const relevant = entries.filter((entry) => {
    const distance = Math.floor((end - new Date(`${entry.date}T12:00:00Z`).getTime()) / 86400000);
    return distance >= 0 && distance < windowDays;
  });

  const nightSweatSleepWith: number[] = [];
  const nightSweatSleepWithout: number[] = [];
  const flashesMoodWith: number[] = [];
  const flashesMoodWithout: number[] = [];
  const sleepMoodWith: number[] = [];
  const sleepMoodWithout: number[] = [];

  for (const entry of relevant) {
    const data = entry.lifecycleData?.menopause;
    if (!data) continue;
    if (data.nightSweat !== undefined && data.sleepQuality !== undefined) {
      (data.nightSweat ? nightSweatSleepWith : nightSweatSleepWithout).push(data.sleepQuality);
    }
    if (data.hotFlashCount !== undefined && data.moodScore !== undefined) {
      (data.hotFlashCount >= 5 ? flashesMoodWith : flashesMoodWithout).push(data.moodScore);
    }
    if (data.sleepQuality !== undefined && data.moodScore !== undefined) {
      (data.sleepQuality <= 2 ? sleepMoodWith : sleepMoodWithout).push(data.moodScore);
    }
  }

  const correlations = [
    makeCorrelation("nightSweatSleep", nightSweatSleepWith, nightSweatSleepWithout, 0.5),
    makeCorrelation("flashesMood", flashesMoodWith, flashesMoodWithout, 1),
    makeCorrelation("sleepMood", sleepMoodWith, sleepMoodWithout, 1),
  ];

  return { windowDays, correlations, observed: correlations.filter((correlation) => correlation.observed) };
}

export function correlationCopy(key: MenopauseCorrelationKey): { title: string; withLabel: string; withoutLabel: string } {
  switch (key) {
    case "nightSweatSleep":
      return { title: "Потливость и сон", withLabel: "после ночей с потливостью", withoutLabel: "после ночей без потливости" };
    case "flashesMood":
      return { title: "Приливы и настроение", withLabel: "в дни с частыми приливами", withoutLabel: "в дни с редкими приливами" };
    case "sleepMood":
      return { title: "Сон и настроение", withLabel: "в дни с плохим сном", withoutLabel: "в дни с хорошим сном" };
  }
}