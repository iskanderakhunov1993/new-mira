import assert from "node:assert/strict";
import test from "node:test";
import { buildLifecycleTodayCards } from "./lifecycle-today";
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
  assert.equal(cards[0].kind, "cycle");
  assert.match(cards.at(-1)?.title ?? "", /ЛГ-тесты/);
});
