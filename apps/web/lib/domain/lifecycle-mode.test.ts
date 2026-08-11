import assert from "node:assert/strict";
import test from "node:test";
import { getLifecycleModeDefinition, modeAllowsCycleHistory, modeSupportsCycleForecast } from "./lifecycle-mode";

test("cycle forecasts are limited to adolescent, cycle and planning modes", () => {
  assert.equal(modeSupportsCycleForecast("adolescent"), true);
  assert.equal(modeSupportsCycleForecast("cycle"), true);
  assert.equal(modeSupportsCycleForecast("trying_to_conceive"), true);
  assert.equal(modeSupportsCycleForecast("pregnancy"), false);
  assert.equal(modeSupportsCycleForecast("perimenopause"), false);
  assert.equal(modeSupportsCycleForecast("menopause_postmenopause"), false);
});

test("perimenopause keeps optional bleeding tracking without fertility tools", () => {
  const definition = getLifecycleModeDefinition("perimenopause");
  assert.equal(definition.diarySections.includes("period"), true);
  assert.equal(definition.supportsFertilityTools, false);
  assert.equal(definition.supportsCycleForecast, false);
  assert.equal(modeAllowsCycleHistory("perimenopause"), true);
});

test("pregnancy and postpartum never use cycle history as the active analytics focus", () => {
  assert.equal(getLifecycleModeDefinition("pregnancy").analyticsFocus, "pregnancy");
  assert.equal(getLifecycleModeDefinition("postpartum").analyticsFocus, "recovery");
  assert.equal(modeAllowsCycleHistory("pregnancy"), false);
  assert.equal(modeAllowsCycleHistory("postpartum"), false);
});

test("basal temperature stays only in cycle-aware modes", () => {
  assert.equal(getLifecycleModeDefinition("adolescent").supportsBasalTemperature, false);
  assert.equal(getLifecycleModeDefinition("cycle").supportsBasalTemperature, true);
  assert.equal(getLifecycleModeDefinition("trying_to_conceive").supportsBasalTemperature, true);
  assert.equal(getLifecycleModeDefinition("pregnancy").supportsBasalTemperature, false);
  assert.equal(getLifecycleModeDefinition("postpartum").supportsBasalTemperature, false);
  assert.equal(getLifecycleModeDefinition("perimenopause").supportsBasalTemperature, false);
  assert.equal(getLifecycleModeDefinition("menopause_postmenopause").supportsBasalTemperature, false);
});

test("each specialized mode exposes three to five relevant quick actions", () => {
  for (const mode of ["adolescent", "trying_to_conceive", "pregnancy", "postpartum", "perimenopause", "menopause_postmenopause"] as const) {
    const actions = getLifecycleModeDefinition(mode).quickActions;
    assert.ok(actions.length >= 3 && actions.length <= 5);
    assert.equal(new Set(actions.map((action) => action.id)).size, actions.length);
  }
  assert.deepEqual(getLifecycleModeDefinition("trying_to_conceive").quickActions.map((action) => action.id), ["lh-test", "temperature", "wellbeing", "medication"]);
  assert.equal(getLifecycleModeDefinition("postpartum").diarySections.includes("feeding"), true);
});

test("adolescent mode keeps cycle tracking but removes adult and fertility sections", () => {
  const definition = getLifecycleModeDefinition("adolescent");
  assert.equal(definition.supportsCycleForecast, true);
  assert.equal(definition.supportsFertilityTools, false);
  assert.equal(definition.supportsPregnancyTest, false);
  assert.equal(definition.diarySections.includes("intimacy"), false);
  assert.equal(definition.diarySections.includes("contraception"), false);
  assert.equal(definition.diarySections.includes("tests"), false);
  assert.equal(definition.diarySections.includes("lifestyle"), false);
  assert.equal(definition.diarySections.includes("measurements"), false);
});
