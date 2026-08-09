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
