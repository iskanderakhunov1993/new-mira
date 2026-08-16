import assert from "node:assert/strict";
import test from "node:test";
import { buildPmsAnalytics } from "./pms-analytics";
import type { DomainEntry } from "./types";

function period(date: string): DomainEntry {
  return { date, period: "medium", periodStarted: true };
}

function symptoms(date: string, names: string[], intensity?: number): DomainEntry {
  return intensity === undefined
    ? { date, symptoms: names }
    : { date, symptoms: names, symptomIntensity: Object.fromEntries(names.map((name) => [name, intensity])) as Record<string, 1 | 2 | 3> };
}

const baseEntries: DomainEntry[] = [
  period("2026-06-01"),
  period("2026-06-29"),
  period("2026-07-27"),
];

test("returns insufficient when there are not enough completed cycles", () => {
  const analytics = buildPmsAnalytics(baseEntries, "2026-08-01");
  assert.equal(analytics.cyclesAnalyzed, 2);
  assert.equal(analytics.pattern, "insufficient");
});

test("requires tracking in both halves of the cycle", () => {
  const lutealOnly = [
    ...baseEntries,
    symptoms("2026-06-16", ["Раздражительность"], 2),
    symptoms("2026-06-18", ["Раздражительность"], 2),
  ];
  const analytics = buildPmsAnalytics(lutealOnly, "2026-08-01");
  assert.equal(analytics.ready, true);
  assert.equal(analytics.follicularDays, 0);
  assert.equal(analytics.pattern, "insufficient");
});

test("flags a pms pattern when luteal load is much higher", () => {
  const entries = [
    ...baseEntries,
    symptoms("2026-06-03", ["Усталость"]),
    symptoms("2026-07-01", ["Усталость"]),
    symptoms("2026-06-16", ["Раздражительность"], 2),
    symptoms("2026-06-18", ["Раздражительность"], 2),
    symptoms("2026-07-14", ["Раздражительность"], 2),
    symptoms("2026-07-16", ["Раздражительность"], 2),
    symptoms("2026-07-14", ["Вздутие"], 2),
    symptoms("2026-07-16", ["Вздутие"], 2),
  ];
  const analytics = buildPmsAnalytics(entries, "2026-08-01");
  assert.equal(analytics.cyclesAnalyzed, 2);
  assert.equal(analytics.follicularDays, 2);
  assert.equal(analytics.lutealDays, 4);
  assert.equal(analytics.follicularPerDay, 1);
  assert.equal(analytics.lutealPerDay, 3);
  assert.equal(analytics.pmsIndex, 3);
  assert.equal(analytics.pattern, "pms_pattern");
});

test("does not flag a pattern when both halves have a similar load", () => {
  const entries = [
    ...baseEntries,
    symptoms("2026-06-03", ["Усталость"], 2),
    symptoms("2026-07-01", ["Усталость"], 2),
    symptoms("2026-06-16", ["Усталость"], 2),
    symptoms("2026-07-14", ["Усталость"], 2),
  ];
  const analytics = buildPmsAnalytics(entries, "2026-08-01");
  assert.equal(analytics.pattern, "no_clear_pattern");
});

test("sorts luteal symptoms by how many days they appeared", () => {
  const entries = [
    ...baseEntries,
    symptoms("2026-06-03", ["Усталость"]),
    symptoms("2026-07-01", ["Усталость"]),
    symptoms("2026-06-16", ["Раздражительность", "Вздутие"], 2),
    symptoms("2026-06-18", ["Раздражительность"], 2),
    symptoms("2026-07-14", ["Раздражительность", "Вздутие"], 2),
    symptoms("2026-07-16", ["Раздражительность"], 2),
  ];
  const analytics = buildPmsAnalytics(entries, "2026-08-01");
  assert.equal(analytics.topSymptoms[0].name, "Раздражительность");
  assert.equal(analytics.topSymptoms[0].days, 4);
});

test("is stable after three completed cycles", () => {
  const entries = [
    period("2026-06-01"),
    period("2026-06-29"),
    period("2026-07-27"),
    period("2026-08-24"),
    symptoms("2026-06-03", ["Усталость"]),
    symptoms("2026-07-01", ["Усталость"]),
    symptoms("2026-07-29", ["Усталость"]),
    symptoms("2026-06-16", ["Раздражительность"], 2),
    symptoms("2026-07-14", ["Раздражительность"], 2),
    symptoms("2026-08-11", ["Раздражительность"], 2),
  ];
  const analytics = buildPmsAnalytics(entries, "2026-09-01");
  assert.equal(analytics.cyclesAnalyzed, 3);
  assert.equal(analytics.stable, true);
});