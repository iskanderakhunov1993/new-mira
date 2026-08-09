import test from "node:test";
import assert from "node:assert/strict";
import { isLifecycleMode, lifecycleModeCopy, modeAllowsCycleHistory, modeRequiresCycleSetup, modeSupportsCycleForecast } from "./lifecycle-mode";

test("only cycle-aware modes expose a cycle forecast", () => {
  assert.equal(modeSupportsCycleForecast("cycle"), true);
  assert.equal(modeSupportsCycleForecast("trying_to_conceive"), true);
  assert.equal(modeSupportsCycleForecast("pregnancy"), false);
  assert.equal(modeSupportsCycleForecast("menopause_postmenopause"), false);
});

test("modes without current periods do not require cycle setup", () => {
  assert.equal(modeRequiresCycleSetup("pregnancy"), false);
  assert.equal(modeRequiresCycleSetup("postpartum"), false);
  assert.equal(modeRequiresCycleSetup("menopause_postmenopause"), false);
  assert.equal(modeRequiresCycleSetup("perimenopause"), true);
});

test("mode input is restricted to the product lifecycle vocabulary", () => {
  assert.equal(isLifecycleMode("perimenopause"), true);
  assert.equal(isLifecycleMode("diagnosis"), false);
  assert.equal(isLifecycleMode(undefined), false);
  assert.equal(modeAllowsCycleHistory("pregnancy"), false);
  assert.equal(lifecycleModeCopy.postpartum.shortLabel, "После родов");
});
