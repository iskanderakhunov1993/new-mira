import assert from "node:assert/strict";
import test from "node:test";
import { planLifecycleTransition, needsPregnancyOutcome } from "./lifecycle-transition";

test("a temporary journey keeps the underlying life stage", () => {
  const result = planLifecycleTransition({
    current: { baseKind: "perimenopause" },
    nextBaseKind: "perimenopause",
    nextJourneyKind: "pregnancy",
  });
  assert.equal(result.allowed, true);
  assert.equal(result.effectiveMode, "pregnancy");
  assert.equal(result.returnToKind, "perimenopause");
});

test("pregnancy can return to the underlying stage", () => {
  const result = planLifecycleTransition({
    current: { baseKind: "perimenopause", journeyKind: "pregnancy" },
    nextBaseKind: "perimenopause",
    outcome: "not_specified",
  });
  assert.equal(result.allowed, true);
  assert.equal(result.effectiveMode, "perimenopause");
});

test("adult journeys are not offered in the first-cycle experience", () => {
  const result = planLifecycleTransition({
    current: { baseKind: "adolescent" },
    nextBaseKind: "adolescent",
    nextJourneyKind: "trying_to_conceive",
  });
  assert.equal(result.allowed, false);
  assert.equal(result.reason, "journey_not_available");
});

test("pregnancy exit is identifiable without inferring an outcome", () => {
  assert.equal(needsPregnancyOutcome("pregnancy", "postpartum"), true);
  assert.equal(needsPregnancyOutcome("pregnancy", undefined), true);
  assert.equal(needsPregnancyOutcome("trying_to_conceive", "pregnancy"), false);
});
