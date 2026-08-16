import type { DomainEntry } from "./types";
import type { LifecycleEntryData } from "./lifecycle-tracking";

export type MenopauseAnalytics = {
  trackedDays: number;
  hotFlashDays: number;
  hotFlashTotal: number;
  hotFlashPerDay: number | undefined;
  hotFlashSeverity: number | undefined;
  nightSweatNights: number;
  sleepQuality: number | undefined;
  moodScore: number | undefined;
  brainFogDays: number;
  therapyDays: number;
  topTriggers: { name: string; days: number }[];
  daysSinceLastPeriod: number | undefined;
  score: number | undefined;
};

function hasMenopauseData(data: LifecycleEntryData["menopause"]): boolean {
  return Boolean(data && (data.hotFlashCount !== undefined || data.hotFlashSeverity !== undefined || (data.hotFlashTriggers?.length ?? 0) > 0 || data.nightSweat !== undefined || data.sleepQuality !== undefined || data.moodScore !== undefined || data.brainFog !== undefined || data.therapyTaken !== undefined));
}

function dayLoad(data: NonNullable<LifecycleEntryData["menopause"]>): number {
  const parts: number[] = [];
  if (data.hotFlashCount !== undefined) parts.push(Math.min(1, data.hotFlashCount / 10));
  if (data.hotFlashSeverity !== undefined) parts.push((data.hotFlashSeverity - 1) / 2);
  if (data.nightSweat !== undefined) parts.push(data.nightSweat ? 1 : 0);
  if (data.sleepQuality !== undefined) parts.push((3 - data.sleepQuality) / 2);
  if (data.moodScore !== undefined) parts.push((5 - data.moodScore) / 4);
  if (data.brainFog !== undefined) parts.push(data.brainFog ? 1 : 0);
  return parts.length ? parts.reduce((sum, value) => sum + value, 0) / parts.length : 0;
}

function average(values: number[]): number | undefined {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : undefined;
}

export function buildMenopauseAnalytics<T extends DomainEntry>(entries: T[], today: string, options: { days?: number } = {}): MenopauseAnalytics {
  const windowDays = options.days ?? 14;
  const end = new Date(`${today}T12:00:00Z`).getTime();
  const relevant = entries.filter((entry) => {
    const distance = Math.floor((end - new Date(`${entry.date}T12:00:00Z`).getTime()) / 86400000);
    return distance >= 0 && distance < windowDays && hasMenopauseData(entry.lifecycleData?.menopause);
  });

  let hotFlashTotal = 0;
  let hotFlashDays = 0;
  let nightSweatNights = 0;
  let brainFogDays = 0;
  let therapyDays = 0;
  const severities: number[] = [];
  const sleepQualities: number[] = [];
  const moodScores: number[] = [];
  const loads: number[] = [];
  const triggerCounts = new Map<string, number>();

  for (const entry of relevant) {
    const data = entry.lifecycleData!.menopause!;
    if (data.hotFlashCount !== undefined || data.hotFlashSeverity !== undefined) {
      hotFlashDays += 1;
      hotFlashTotal += data.hotFlashCount ?? 0;
    }
    if (data.hotFlashSeverity !== undefined) severities.push(data.hotFlashSeverity);
    if (data.sleepQuality !== undefined) sleepQualities.push(data.sleepQuality);
    if (data.moodScore !== undefined) moodScores.push(data.moodScore);
    if (data.nightSweat) nightSweatNights += 1;
    if (data.brainFog) brainFogDays += 1;
    if (data.therapyTaken) therapyDays += 1;
    for (const trigger of data.hotFlashTriggers ?? []) {
      triggerCounts.set(trigger, (triggerCounts.get(trigger) ?? 0) + 1);
    }
    loads.push(dayLoad(data));
  }

  const periodDates = entries.filter((entry) => entry.period).map((entry) => entry.date).sort();
  const lastPeriod = periodDates.at(-1);
  const daysSinceLastPeriod = lastPeriod
    ? Math.floor((end - new Date(`${lastPeriod}T12:00:00Z`).getTime()) / 86400000)
    : undefined;

  return {
    trackedDays: relevant.length,
    hotFlashDays,
    hotFlashTotal,
    hotFlashPerDay: hotFlashDays ? hotFlashTotal / hotFlashDays : undefined,
    hotFlashSeverity: average(severities),
    nightSweatNights,
    sleepQuality: average(sleepQualities),
    moodScore: average(moodScores),
    brainFogDays,
    therapyDays,
    topTriggers: [...triggerCounts.entries()].map(([name, days]) => ({ name, days })).sort((a, b) => b.days - a.days),
    daysSinceLastPeriod: daysSinceLastPeriod !== undefined && daysSinceLastPeriod >= 0 ? daysSinceLastPeriod : undefined,
    score: loads.length >= 3 ? Math.round((loads.reduce((sum, value) => sum + value, 0) / loads.length) * 100) : undefined,
  };
}