import assert from "node:assert/strict";
import test from "node:test";
import { isLifecycleDataRelevantForMode, trackingAreasForMode } from "./lifecycle-tracking";

test("lifecycle tracking allows only facts relevant to the active life stage", () => {
  assert.deepEqual(trackingAreasForMode("pregnancy"), ["pregnancy"]);
  assert.deepEqual(trackingAreasForMode("perimenopause"), ["menopause"]);
  assert.equal(isLifecycleDataRelevantForMode({ pregnancy: { gestationalWeek: 20 } }, "pregnancy"), true);
  assert.equal(isLifecycleDataRelevantForMode({ pregnancy: { gestationalWeek: 20 } }, "perimenopause"), false);
});
