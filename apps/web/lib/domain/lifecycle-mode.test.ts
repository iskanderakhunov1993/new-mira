import assert from "node:assert/strict";
import test from "node:test";
import { getLifecycleModeDefinition, modeAllowsCycleHistory, modeSupportsCycleForecast } from "./lifecycle-mode";

test("cycle forecasts are limited to cycle and planning modes", () => {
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
  assert.equal(getLifecycleModeDefinition("cycle").supportsBasalTemperature, true);
  assert.equal(getLifecycleModeDefinition("trying_to_conceive").supportsBasalTemperature, true);
  assert.equal(getLifecycleModeDefinition("pregnancy").supportsBasalTemperature, false);
  assert.equal(getLifecycleModeDefinition("postpartum").supportsBasalTemperature, false);
  assert.equal(getLifecycleModeDefinition("perimenopause").supportsBasalTemperature, false);
  assert.equal(getLifecycleModeDefinition("menopause_postmenopause").supportsBasalTemperature, false);
});

test("each specialized mode exposes three to five relevant quick actions", () => {
  for (const mode of ["trying_to_conceive", "pregnancy", "postpartum", "perimenopause", "menopause_postmenopause"] as const) {
    const actions = getLifecycleModeDefinition(mode).quickActions;
    assert.ok(actions.length >= 3 && actions.length <= 5);
    assert.equal(new Set(actions.map((action) => action.id)).size, actions.length);
  }
  assert.deepEqual(getLifecycleModeDefinition("trying_to_conceive").quickActions.map((action) => action.id), ["lh-test", "temperature", "wellbeing", "medication"]);
  assert.equal(getLifecycleModeDefinition("postpartum").diarySections.includes("feeding"), true);
});
