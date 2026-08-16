import assert from "node:assert/strict";
import test from "node:test";
import { buildKnowledgeRecommendations } from "./knowledge-recommendations";

test("recommends current phase and today's recorded state", () => {
  const recommendations = buildKnowledgeRecommendations({ entries: [{ date: "2026-07-22", energy: "low", symptoms: ["Усталость"] }], today: "2026-07-22", phase: "menstruation" });
  assert.deepEqual(recommendations.map((item) => item.articleId), ["daily-period-3", "relief-4", "cycle-basics-1"]);
});

test("prioritizes recorded heavy flow and pain without inventing causes", () => {
  const recommendations = buildKnowledgeRecommendations({ entries: [{ date: "2026-07-22", period: "heavy", pain: 6 }], today: "2026-07-22", phase: "menstruation" });
  assert.deepEqual(recommendations.map((item) => item.articleId), ["flow-1", "relief-1", "daily-period-3"]);
  assert.ok(recommendations.every((item) => !item.reason.toLowerCase().includes("причин")));
});

test("uses neutral starter materials without current data", () => {
  const recommendations = buildKnowledgeRecommendations({ entries: [], today: "2026-07-22" });
  assert.deepEqual(recommendations.map((item) => item.articleId), ["cycle-basics-1", "cycle-basics-2", "daily-period-1"]);
});

test("keeps perimenopause recommendations free from cycle and fertility content", () => {
  const recommendations = buildKnowledgeRecommendations({
    entries: [{ date: "2026-07-22", symptoms: ["Приливы жара", "Ночная потливость"] }],
    today: "2026-07-22",
    lifecycleMode: "perimenopause",
  });
  assert.deepEqual(recommendations.map((item) => item.articleId), ["perimenopause-2", "perimenopause-1", "perimenopause-3"]);
  assert.ok(recommendations.every((item) => item.articleId.startsWith("perimenopause-")));
});

test("keeps menopause recommendations free from cycle and bleeding forecasts", () => {
  const recommendations = buildKnowledgeRecommendations({
    entries: [{ date: "2026-07-22", symptoms: ["Приливы жара", "Сухость во влагалище"] }],
    today: "2026-07-22",
    lifecycleMode: "menopause_postmenopause",
  });
  assert.deepEqual(recommendations.map((item) => item.articleId), ["menopause-2", "menopause-4", "menopause-1"]);
  assert.ok(recommendations.every((item) => item.articleId.startsWith("menopause-")));
});

test("adolescent recommendations stay inside the first-cycle collection", () => {
  const recommendations = buildKnowledgeRecommendations({
    entries: [{ date: "2026-07-22", period: "heavy", pain: 6 }],
    today: "2026-07-22",
    lifecycleMode: "adolescent",
  });
  assert.deepEqual(recommendations.map((item) => item.articleId), ["adolescent-5", "adolescent-4", "adolescent-1"]);
  assert.ok(recommendations.every((item) => item.articleId.startsWith("adolescent-")));
});

test("planning recommendations stay inside the fertility collection", () => {
  const recommendations = buildKnowledgeRecommendations({
    entries: [{ date: "2026-07-22", ovulationTest: "positive", basalTemperature: 36.7 }],
    today: "2026-07-22",
    lifecycleMode: "trying_to_conceive",
  });
  assert.deepEqual(recommendations.map((item) => item.articleId), ["fertility-1", "fertility-2", "fertility-3"]);
});

test("pregnancy recommendations avoid cycle forecast materials", () => {
  const recommendations = buildKnowledgeRecommendations({
    entries: [{ date: "2026-07-22", symptoms: ["Тошнота"], medicationIntakes: [{ name: "Препарат", time: "09:00" }] }],
    today: "2026-07-22",
    lifecycleMode: "pregnancy",
  });
  assert.deepEqual(recommendations.map((item) => item.articleId), ["pregnancy-2", "pregnancy-1", "pregnancy-4"]);
});

test("postpartum recommendations keep the recovery focus", () => {
  const recommendations = buildKnowledgeRecommendations({
    entries: [{ date: "2026-07-22", sleepHours: 4, symptoms: ["Усталость"] }],
    today: "2026-07-22",
    lifecycleMode: "postpartum",
  });
  assert.deepEqual(recommendations.map((item) => item.articleId), ["postpartum-2", "postpartum-1", "postpartum-4"]);
});
