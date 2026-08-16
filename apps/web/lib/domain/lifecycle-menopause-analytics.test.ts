import assert from "node:assert/strict";
import test from "node:test";
import { buildMenopauseAnalytics } from "./lifecycle-menopause-analytics";
import type { DomainEntry } from "./types";

function entry(date: string, menopause?: DomainEntry["lifecycleData"]): DomainEntry {
  return { date, lifecycleData: menopause };
}

test("ignores entries without menopause data", () => {
  const analytics = buildMenopauseAnalytics([entry("2026-08-10")], "2026-08-17");
  assert.equal(analytics.trackedDays, 0);
  assert.equal(analytics.score, undefined);
});

test("counts hot flashes and averages severity over the window", () => {
  const entries = [
    entry("2026-08-15", { menopause: { hotFlashCount: 4, hotFlashSeverity: 2 } }),
    entry("2026-08-16", { menopause: { hotFlashCount: 6, hotFlashSeverity: 3 } }),
  ];
  const analytics = buildMenopauseAnalytics(entries, "2026-08-17");
  assert.equal(analytics.trackedDays, 2);
  assert.equal(analytics.hotFlashDays, 2);
  assert.equal(analytics.hotFlashTotal, 10);
  assert.equal(analytics.hotFlashPerDay, 5);
  assert.equal(analytics.hotFlashSeverity, 2.5);
  assert.equal(analytics.score, undefined);
});

test("treats zero hot flash count as a tracked day without flashes", () => {
  const analytics = buildMenopauseAnalytics([entry("2026-08-16", { menopause: { hotFlashCount: 0 } })], "2026-08-17");
  assert.equal(analytics.hotFlashDays, 1);
  assert.equal(analytics.hotFlashTotal, 0);
  assert.equal(analytics.hotFlashPerDay, 0);
});

test("aggregates night sweat, brain fog and therapy days", () => {
  const entries = [
    entry("2026-08-15", { menopause: { nightSweat: true, brainFog: true } }),
    entry("2026-08-16", { menopause: { nightSweat: false } }),
    entry("2026-08-17", { menopause: { therapyTaken: true, brainFog: true } }),
  ];
  const analytics = buildMenopauseAnalytics(entries, "2026-08-17");
  assert.equal(analytics.nightSweatNights, 1);
  assert.equal(analytics.brainFogDays, 2);
  assert.equal(analytics.therapyDays, 1);
});

test("computes a score only from enough tracked days", () => {
  const entries = [
    entry("2026-08-14", { menopause: { hotFlashCount: 8, hotFlashSeverity: 3, nightSweat: true, moodScore: 2, sleepQuality: 1, brainFog: true } }),
    entry("2026-08-15", { menopause: { hotFlashCount: 2, hotFlashSeverity: 1, nightSweat: false, moodScore: 4, sleepQuality: 3 } }),
    entry("2026-08-16", { menopause: { hotFlashCount: 3, hotFlashSeverity: 2, moodScore: 3, sleepQuality: 2 } }),
  ];
  const analytics = buildMenopauseAnalytics(entries, "2026-08-17");
  assert.equal(typeof analytics.score, "number");
  assert.ok(analytics.score! >= 0 && analytics.score! <= 100);
});

test("low symptom days produce a low score", () => {
  const calm = { hotFlashCount: 0, hotFlashSeverity: 1, nightSweat: false, moodScore: 5, sleepQuality: 3, brainFog: false };
  const entries = [
    entry("2026-08-14", { menopause: calm }),
    entry("2026-08-15", { menopause: calm }),
    entry("2026-08-16", { menopause: calm }),
  ];
  const analytics = buildMenopauseAnalytics(entries, "2026-08-17");
  assert.ok(analytics.score! <= 10);
});

test("counts days since the last recorded period", () => {
  const entries = [
    { date: "2026-08-01", period: "medium" as const },
    entry("2026-08-16", { menopause: { hotFlashCount: 1 } }),
  ];
  const analytics = buildMenopauseAnalytics(entries, "2026-08-17");
  assert.equal(analytics.daysSinceLastPeriod, 16);
});

test("limits the window and excludes future entries", () => {
  const entries = [
    entry("2026-08-01", { menopause: { hotFlashCount: 1 } }),
    entry("2026-08-16", { menopause: { hotFlashCount: 2 } }),
  ];
  const analytics = buildMenopauseAnalytics(entries, "2026-08-17", { days: 7 });
  assert.equal(analytics.trackedDays, 1);
});

test("ranks hot flash triggers by the number of days they repeat", () => {
  const entries = [
    entry("2026-08-15", { menopause: { hotFlashCount: 4, hotFlashTriggers: ["Стресс", "Кофеин"] } }),
    entry("2026-08-16", { menopause: { hotFlashCount: 6, hotFlashTriggers: ["Стресс", "Жара в помещении"] } }),
    entry("2026-08-17", { menopause: { hotFlashCount: 3, hotFlashTriggers: ["Кофеин"] } }),
  ];
  const analytics = buildMenopauseAnalytics(entries, "2026-08-17");
  assert.deepEqual(analytics.topTriggers.map((trigger) => trigger.name), ["Стресс", "Кофеин", "Жара в помещении"]);
  assert.deepEqual(analytics.topTriggers.map((trigger) => trigger.days), [2, 2, 1]);
});

test("counts a day with only triggers as tracked", () => {
  const analytics = buildMenopauseAnalytics([entry("2026-08-16", { menopause: { hotFlashTriggers: ["Стресс"] } })], "2026-08-17");
  assert.equal(analytics.trackedDays, 1);
  assert.equal(analytics.hotFlashDays, 0);
});