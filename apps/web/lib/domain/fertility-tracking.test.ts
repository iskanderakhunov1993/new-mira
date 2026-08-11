import assert from "node:assert/strict";
import test from "node:test";
import { buildFertilityTrackingSummary } from "./fertility-tracking";

test("returns factual fertility tracking without inferring ovulation", () => {
  const summary = buildFertilityTrackingSummary([
    { date: "2026-08-03", ovulationTest: "negative", basalTemperature: 36.4 },
    { date: "2026-08-05", ovulationTest: "positive" },
    { date: "2026-08-06", basalTemperature: 36.7 },
  ]);
  assert.equal(summary.lhTests.total, 2);
  assert.equal(summary.lhTests.positive, 1);
  assert.equal(summary.basalTemperature.total, 2);
  assert.equal(summary.totalTrackingDays, 3);
  assert.equal(summary.readiness, "starter");
  assert.deepEqual(summary.lhTests.latest, { date: "2026-08-05", result: "positive" });
});

test("keeps an empty state when no fertility data was logged", () => {
  const summary = buildFertilityTrackingSummary([{ date: "2026-08-03", symptoms: ["Усталость"] }]);
  assert.equal(summary.readiness, "empty");
  assert.equal(summary.lhTests.total, 0);
  assert.equal(summary.basalTemperature.total, 0);
});
