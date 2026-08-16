import assert from "node:assert/strict";
import test from "node:test";
import { buildLifecycleModeAnalytics } from "./lifecycle-analytics";

test("menopause analytics aggregates only entered menopausal facts", () => {
  const analytics = buildLifecycleModeAnalytics([
    { date: "2026-08-01", lifecycleData: { menopause: { hotFlashCount: 2, nightSweat: true } } },
    { date: "2026-08-02", lifecycleData: { menopause: { hotFlashCount: 1, therapyTaken: true } } },
  ], "menopause_postmenopause");

  assert.equal(analytics.title, "Самочувствие и поддержка");
  assert.deepEqual(analytics.facts, [
    { label: "Приливов отмечено", value: "3" },
    { label: "Ночей с потливостью", value: "1" },
    { label: "Дней с терапией", value: "1" },
  ]);
  assert.equal(analytics.completeness.level, "collecting");
});

test("pregnancy analytics does not infer a term when it was not entered", () => {
  const analytics = buildLifecycleModeAnalytics([{ date: "2026-08-01", symptoms: ["Усталость"] }], "pregnancy");
  assert.equal(analytics.facts[0]?.value, "Не указан");
});
