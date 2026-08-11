import test from "node:test";
import assert from "node:assert/strict";
import { buildLifecycleObservationAnalytics } from "./lifecycle-observation-analytics";

test("groups lifecycle observations by calendar week without inventing missing days", () => {
    const result = buildLifecycleObservationAnalytics([
      { date: "2026-08-01", symptoms: ["Приливы жара"], symptomIntensity: { "Приливы жара": 2 } },
      { date: "2026-08-02", symptoms: ["Приливы жара", "Ночная потливость"] },
      { date: "2026-08-09", symptoms: ["Приливы жара"] },
    ]);
    assert.equal(result.trackedDays, 3);
    assert.equal(result.trackedWeeks, 2);
    assert.deepEqual({ name: result.topSymptoms[0].name, days: result.topSymptoms[0].days, averageIntensity: result.topSymptoms[0].averageIntensity }, { name: "Приливы жара", days: 3, averageIntensity: 2 });
    assert.deepEqual(result.topSymptoms[0].weeks.slice(-2), [2, 1]);
});

test("lifecycle observations exclude private and empty-state labels", () => {
    const result = buildLifecycleObservationAnalytics([{ date: "2026-08-01", symptoms: ["Всё в порядке", "Секс с защитой", "Усталость"] }]);
    assert.deepEqual(result.topSymptoms.map((item) => item.name), ["Усталость"]);
});
