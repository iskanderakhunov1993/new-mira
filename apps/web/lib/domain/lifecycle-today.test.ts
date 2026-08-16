import assert from "node:assert/strict";
import test from "node:test";
import { buildLifecycleTodayCards } from "./lifecycle-today";
import type { DomainEntry } from "./types";
import type { TodayCard } from "./today-cards";

const cycleCards: TodayCard[] = [
  { kind: "cycle", eyebrow: "Прогноз", title: "Месячные", description: "", href: "/calendar", tone: "blue" },
  { kind: "article", eyebrow: "Статья", title: "Общая статья", description: "", href: "/knowledge", tone: "article" },
];

test("menopause Today contains no cycle forecast", () => {
  const cards = buildLifecycleTodayCards({ mode: "menopause_postmenopause", entries: [], today: "2026-08-13", cycleCards });
  assert.equal(cards.some((card) => card.kind === "cycle"), false);
  assert.match(cards[0].title, /качество жизни/);
});

test("perimenopause shows a cautious repeated observation", () => {
  const cards = buildLifecycleTodayCards({ mode: "perimenopause", today: "2026-08-13", cycleCards, entries: [
    { date: "2026-08-12", symptoms: ["Приливы жара"] },
    { date: "2026-08-10", symptoms: ["Приливы жара"] },
  ] });
  assert.equal(cards[0].kind, "observation");
  assert.match(cards[0].description, /не медицинский вывод/);
});

test("planning keeps a cycle orientation but replaces generic reading", () => {
  const cards = buildLifecycleTodayCards({ mode: "trying_to_conceive", entries: [], today: "2026-08-13", cycleCards });
  assert.match(cards[0].title, /ЛГ-тесты/);
  assert.equal(cards[1].kind, "cycle");
  assert.equal(cards[1].title, "Месячные");
});

test("adolescent shows a mode reading card before cycle content", () => {
  const cards = buildLifecycleTodayCards({ mode: "adolescent", entries: [], today: "2026-08-13", cycleCards });
  assert.match(cards[0].title, /нормально в первые годы/);
  assert.equal(cards[1].kind, "cycle");
});

test("adolescent with a pms program shows the pms observation first", () => {
  const pmsEntries: DomainEntry[] = [
    { date: "2026-06-01", period: "medium", periodStarted: true },
    { date: "2026-06-29", period: "medium", periodStarted: true },
    { date: "2026-07-27", period: "medium", periodStarted: true },
    { date: "2026-06-03", symptoms: ["Усталость"] },
    { date: "2026-07-01", symptoms: ["Усталость"] },
    { date: "2026-06-16", symptoms: ["Раздражительность"], symptomIntensity: { Раздражительность: 2 } },
    { date: "2026-06-18", symptoms: ["Раздражительность"], symptomIntensity: { Раздражительность: 2 } },
    { date: "2026-07-14", symptoms: ["Раздражительность"], symptomIntensity: { Раздражительность: 2 } },
    { date: "2026-07-16", symptoms: ["Раздражительность"], symptomIntensity: { Раздражительность: 2 } },
    { date: "2026-07-14", symptoms: ["Вздутие"], symptomIntensity: { Вздутие: 2 } },
    { date: "2026-07-16", symptoms: ["Вздутие"], symptomIntensity: { Вздутие: 2 } },
  ];
  const cards = buildLifecycleTodayCards({ mode: "adolescent", carePrograms: ["pms"], entries: pmsEntries, today: "2026-08-01", cycleCards });
  assert.equal(cards[0].kind, "observation");
  assert.match(cards[0].title, /Раздражительность/);
  assert.match(cards[1].title, /нормально в первые годы/);
});

test("pregnancy Today shows the latest gestational week and pressure", () => {
  const cards = buildLifecycleTodayCards({ mode: "pregnancy", today: "2026-08-13", cycleCards, entries: [
    { date: "2026-08-12", lifecycleData: { pregnancy: { gestationalWeek: 24, systolicPressure: 118, diastolicPressure: 76 } } },
  ] });
  assert.match(cards[0].title, /24/);
  assert.match(cards[0].description, /118\/76/);
  assert.equal(cards[0].href, "/diary?section=pregnancy");
});

test("pregnancy Today falls back to reading when no facts are entered", () => {
  const cards = buildLifecycleTodayCards({ mode: "pregnancy", entries: [], today: "2026-08-13", cycleCards });
  assert.match(cards[0].title, /приёму/);
});

test("postpartum Today shows weeks since birth and feeding", () => {
  const cards = buildLifecycleTodayCards({ mode: "postpartum", today: "2026-08-13", cycleCards, entries: [
    { date: "2026-08-12", lifecycleData: { postpartum: { weeksSinceBirth: 6, feeding: "breastfeeding" } } },
  ] });
  assert.match(cards[0].title, /6/);
  assert.match(cards[0].description, /грудное/);
  assert.equal(cards[0].href, "/diary?section=postpartum");
});
