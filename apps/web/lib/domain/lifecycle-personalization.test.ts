import assert from "node:assert/strict";
import test from "node:test";
import { getLifecycleTransitionPreview, normalizeGoalForMode, normalizeProgramsForMode } from "./lifecycle-personalization";

test("does not carry a cycle goal into pregnancy", () => {
  assert.equal(normalizeGoalForMode("pregnancy", "understand_cycle"), "pregnancy_wellbeing");
});

test("keeps only programs relevant to the next mode", () => {
  assert.deepEqual(normalizeProgramsForMode("perimenopause", ["pms", "hrt", "migraine"]), ["hrt", "migraine"]);
});

test("previews hiding the forecast without deleting history", () => {
  const preview = getLifecycleTransitionPreview("cycle", "pregnancy", "track_pms", ["pms", "medication"]);
  assert.equal(preview.nextGoal, "pregnancy_wellbeing");
  assert.deepEqual(preview.nextPrograms, ["medication"]);
  assert.deepEqual(preview.removedPrograms, ["pms"]);
  assert.equal(preview.forecastWillHide, true);
  });

test("adolescent mode gets a safe default goal and no contraception program", () => {
  assert.equal(normalizeGoalForMode("adolescent", "avoid_pregnancy"), "learn_cycle_safely");
  assert.deepEqual(normalizeProgramsForMode("adolescent", ["pms", "contraception", "iron"]), ["pms", "iron"]);
});

test("keeps chronic condition programs across life stages where they matter", () => {
  assert.deepEqual(normalizeProgramsForMode("cycle", ["pcos", "endometriosis", "hrt"]), ["pcos", "endometriosis"]);
  assert.deepEqual(normalizeProgramsForMode("adolescent", ["pcos", "endometriosis"]), ["pcos", "endometriosis"]);
  assert.deepEqual(normalizeProgramsForMode("perimenopause", ["pcos", "endometriosis", "hrt"]), ["pcos", "endometriosis", "hrt"]);
});

test("keeps endometriosis in pregnancy and postpartum, but not pcos", () => {
  assert.deepEqual(normalizeProgramsForMode("pregnancy", ["pcos", "endometriosis"]), ["endometriosis"]);
  assert.deepEqual(normalizeProgramsForMode("postpartum", ["pcos", "endometriosis"]), ["endometriosis"]);
});

test("previews removing chronic condition programs when they are not relevant", () => {
  const preview = getLifecycleTransitionPreview("cycle", "pregnancy", "manage_symptoms", ["pcos", "endometriosis"]);
  assert.deepEqual(preview.nextPrograms, ["endometriosis"]);
  assert.deepEqual(preview.removedPrograms, ["pcos"]);
});
