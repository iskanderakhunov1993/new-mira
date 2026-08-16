import assert from "node:assert/strict";
import test from "node:test";
import { getLifecycleExperience } from "./lifecycle-experience";

test("menopause hides cycle-only controls consistently", () => {
  const experience = getLifecycleExperience({ kind: "menopause_postmenopause", baseKind: "menopause_postmenopause" });
  assert.equal(experience.forToday().cycleForecast, false);
  assert.equal(experience.forDiary().basalTemperature, false);
  assert.equal(experience.forCalendar().fertilityTools, false);
  assert.equal(experience.forProfile().analyticsLabel, "Динамика");
});

test("trying to conceive exposes fertility tools consistently", () => {
  const experience = getLifecycleExperience({ kind: "trying_to_conceive", baseKind: "cycle", journeyKind: "trying_to_conceive" });
  assert.equal(experience.forToday().cycleForecast, true);
  assert.equal(experience.forCalendar().fertilityTools, true);
  assert.equal(experience.forDiary().basalTemperature, true);
  assert.equal(experience.forOnboarding().requiresCycleSetup, true);
});

test("pregnancy keeps safe diary scope and removes cycle setup", () => {
  const experience = getLifecycleExperience({ kind: "pregnancy", baseKind: "cycle", journeyKind: "pregnancy" });
  const diary = experience.forDiary();
  assert.equal(experience.forOnboarding().requiresCycleSetup, false);
  assert.equal(diary.allowsSection("period"), false);
  assert.equal(diary.allowsMedicationReason("heavy_bleeding"), false);
  assert.equal(diary.allowsMedicationReason("contraception"), false);
  assert.equal(experience.forAnalytics().analyticsLabel, "Беременность");
});

test("postpartum uses a stable navigation label without cycle claims", () => {
  const experience = getLifecycleExperience({ kind: "postpartum", baseKind: "cycle", journeyKind: "postpartum" });
  assert.equal(experience.forAnalytics().analyticsLabel, "Восстановление");
});

test("every lifecycle mode has a complete screen experience", () => {
  const modes = ["adolescent", "cycle", "trying_to_conceive", "pregnancy", "postpartum", "perimenopause", "menopause_postmenopause"] as const;
  for (const kind of modes) {
    const experience = getLifecycleExperience({ kind, baseKind: kind === "adolescent" || kind === "perimenopause" || kind === "menopause_postmenopause" ? kind : "cycle" });
    assert.ok(experience.forToday().quickActions.length > 0);
    assert.ok(experience.forKnowledge().topicIds.length > 0);
    assert.ok(experience.forInsights().introduction.length > 0);
  }
});
