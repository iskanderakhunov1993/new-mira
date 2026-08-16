import assert from "node:assert/strict";
import test from "node:test";
import { buildMenopauseCorrelations, correlationCopy } from "./lifecycle-menopause-correlations";
import type { DomainEntry } from "./types";

function day(date: string, menopause: NonNullable<DomainEntry["lifecycleData"]>["menopause"]): DomainEntry {
  return { date, lifecycleData: { menopause } };
}

test("returns no observation without enough days in each group", () => {
  const analytics = buildMenopauseCorrelations([day("2026-08-15", { nightSweat: true, sleepQuality: 1 }), day("2026-08-16", { nightSweat: false, sleepQuality: 3 })], "2026-08-17");
  assert.equal(analytics.observed.length, 0);
  assert.equal(analytics.correlations.length, 3);
});

test("observes worse sleep on nights with sweating", () => {
  const entries = [
    day("2026-07-20", { nightSweat: true, sleepQuality: 1 }),
    day("2026-07-21", { nightSweat: true, sleepQuality: 2 }),
    day("2026-07-22", { nightSweat: true, sleepQuality: 1 }),
    day("2026-07-23", { nightSweat: false, sleepQuality: 3 }),
    day("2026-07-24", { nightSweat: false, sleepQuality: 3 }),
    day("2026-07-25", { nightSweat: false, sleepQuality: 3 }),
  ];
  const analytics = buildMenopauseCorrelations(entries, "2026-08-17");
  const relation = analytics.correlations.find((item) => item.key === "nightSweatSleep")!;
  assert.equal(relation.observed, true);
  assert.equal(relation.withValue, 4 / 3);
  assert.equal(relation.withoutValue, 3);
  assert.equal(relation.direction, "worse");
  assert.equal(analytics.observed.length, 1);
});

test("observes lower mood on days with frequent flashes", () => {
  const entries = [
    day("2026-07-20", { hotFlashCount: 7, moodScore: 2 }),
    day("2026-07-21", { hotFlashCount: 6, moodScore: 2 }),
    day("2026-07-22", { hotFlashCount: 8, moodScore: 1 }),
    day("2026-07-23", { hotFlashCount: 1, moodScore: 4 }),
    day("2026-07-24", { hotFlashCount: 2, moodScore: 5 }),
    day("2026-07-25", { hotFlashCount: 0, moodScore: 4 }),
  ];
  const analytics = buildMenopauseCorrelations(entries, "2026-08-17");
  const relation = analytics.correlations.find((item) => item.key === "flashesMood")!;
  assert.equal(relation.observed, true);
  assert.equal(relation.direction, "worse");
});

test("observes lower mood on days with poor sleep", () => {
  const entries = [
    day("2026-07-20", { sleepQuality: 1, moodScore: 2 }),
    day("2026-07-21", { sleepQuality: 2, moodScore: 3 }),
    day("2026-07-22", { sleepQuality: 1, moodScore: 1 }),
    day("2026-07-23", { sleepQuality: 3, moodScore: 4 }),
    day("2026-07-24", { sleepQuality: 3, moodScore: 5 }),
    day("2026-07-25", { sleepQuality: 3, moodScore: 4 }),
  ];
  const analytics = buildMenopauseCorrelations(entries, "2026-08-17");
  const relation = analytics.correlations.find((item) => item.key === "sleepMood")!;
  assert.equal(relation.observed, true);
  assert.equal(relation.direction, "worse");
});

test("does not observe when values are close", () => {
  const entries = [
    day("2026-07-20", { nightSweat: true, sleepQuality: 3 }),
    day("2026-07-21", { nightSweat: true, sleepQuality: 2 }),
    day("2026-07-22", { nightSweat: true, sleepQuality: 3 }),
    day("2026-07-23", { nightSweat: false, sleepQuality: 3 }),
    day("2026-07-24", { nightSweat: false, sleepQuality: 2 }),
    day("2026-07-25", { nightSweat: false, sleepQuality: 3 }),
  ];
  const analytics = buildMenopauseCorrelations(entries, "2026-08-17");
  const relation = analytics.correlations.find((item) => item.key === "nightSweatSleep")!;
  assert.equal(relation.observed, false);
  assert.equal(relation.direction, "similar");
});

test("excludes entries outside the window", () => {
  const entries = [
    day("2026-07-01", { nightSweat: true, sleepQuality: 1 }),
    day("2026-07-22", { nightSweat: true, sleepQuality: 1 }),
    day("2026-07-23", { nightSweat: true, sleepQuality: 1 }),
    day("2026-07-24", { nightSweat: false, sleepQuality: 3 }),
    day("2026-07-25", { nightSweat: false, sleepQuality: 3 }),
  ];
  const analytics = buildMenopauseCorrelations(entries, "2026-08-17", { days: 30 });
  const relation = analytics.correlations.find((item) => item.key === "nightSweatSleep")!;
  assert.equal(relation.withDays, 2);
  assert.equal(relation.withoutDays, 2);
  assert.equal(relation.observed, false);
});

test("provides readable copy for every relation", () => {
  for (const key of ["nightSweatSleep", "flashesMood", "sleepMood"] as const) {
    const copy = correlationCopy(key);
    assert.ok(copy.title.length > 0);
    assert.ok(copy.withLabel.length > 0);
    assert.ok(copy.withoutLabel.length > 0);
  }
});