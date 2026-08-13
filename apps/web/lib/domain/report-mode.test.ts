import assert from "node:assert/strict";
import test from "node:test";
import { getReportModeConfig, reportSelectionForMode } from "./report-mode";

test("perimenopause report keeps bleeding history but removes cycle comparison", () => {
  const config = getReportModeConfig("perimenopause");
  assert.equal(config.visibleKeys.includes("periods"), true);
  assert.equal(config.visibleKeys.includes("comparison"), false);
  assert.equal(config.labels.periods?.label, "Кровотечения и изменения");
});

test("menopause report contains no cycle or fertility sections", () => {
  const config = getReportModeConfig("menopause_postmenopause");
  assert.equal(config.visibleKeys.includes("periods"), false);
  assert.equal(config.visibleKeys.includes("comparison"), false);
  assert.match(config.summaryTitle, /после менопаузы/i);
  assert.equal(reportSelectionForMode("menopause_postmenopause").periods, false);
});

test("private report sections stay disabled in every mode", () => {
  for (const mode of ["cycle", "perimenopause", "menopause_postmenopause", "pregnancy", "postpartum"] as const) {
    const selection = reportSelectionForMode(mode);
    assert.equal(selection.notes, false);
    assert.equal(selection.intimacy, false);
  }
});
