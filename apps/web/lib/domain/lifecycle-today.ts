import type { DomainEntry } from "./types";
import type { LifecycleMode } from "./lifecycle-mode";
import type { TodayCard } from "./today-cards";

type LifecycleTodayInput = {
  mode: LifecycleMode;
  entries: DomainEntry[];
  today: string;
  cycleCards: TodayCard[];
};

function recentEntries(entries: DomainEntry[], today: string, days = 14) {
  const end = new Date(`${today}T12:00:00`).getTime();
  return entries.filter((entry) => {
    const distance = Math.floor((end - new Date(`${entry.date}T12:00:00`).getTime()) / 86400000);
    return distance >= 0 && distance < days;
  });
}

const readingCards: Partial<Record<LifecycleMode, TodayCard>> = {
  adolescent: { kind: "article", eyebrow: "Понятно о теле", title: "Что нормально в первые годы цикла", description: "Спокойные объяснения без лишних взрослых тем.", href: "/knowledge", tone: "article" },
  trying_to_conceive: { kind: "article", eyebrow: "Планирование", title: "Как читать ЛГ-тесты и температуру", description: "Ориентиры без обещаний овуляции или беременности.", href: "/knowledge", tone: "article" },
  pregnancy: { kind: "article", eyebrow: "Беременность", title: "Что подготовить к следующему приёму", description: "Самочувствие, лекарства и вопросы врачу.", href: "/knowledge", tone: "article" },
  postpartum: { kind: "article", eyebrow: "После родов", title: "Восстановление без сравнения с другими", description: "Сон, настроение и самочувствие в вашем темпе.", href: "/knowledge", tone: "article" },
  perimenopause: { kind: "article", eyebrow: "Перименопауза", title: "Какие изменения стоит записывать", description: "Кровотечения, приливы, сон и настроение для личной динамики.", href: "/knowledge", tone: "article" },
  menopause_postmenopause: { kind: "article", eyebrow: "Менопауза", title: "Что влияет на качество жизни", description: "Сон, приливы, настроение и урогенитальный комфорт.", href: "/knowledge", tone: "article" },
};

function observationCard(mode: LifecycleMode, entries: DomainEntry[], today: string): TodayCard | undefined {
  const recent = recentEntries(entries, today);
  const labels = recent.flatMap((entry) => entry.symptoms ?? []);
  const counts = labels.reduce<Record<string, number>>((result, label) => ({ ...result, [label]: (result[label] ?? 0) + 1 }), {});
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (!top || top[1] < 2) return undefined;
  const period = mode === "postpartum" ? "последние 14 дней" : "две недели";
  return { kind: "observation", eyebrow: "По вашим отметкам", title: `${top[0]} — ${top[1]} раза`, description: `Повторилось за ${period}. Это наблюдение, а не медицинский вывод.`, href: "/insights", tone: "pink" };
}

export function buildLifecycleTodayCards(input: LifecycleTodayInput): TodayCard[] {
  if (input.mode === "cycle") return input.cycleCards;
  if (input.mode === "adolescent" || input.mode === "trying_to_conceive") {
    const cycle = input.cycleCards.filter((card) => card.kind !== "article").slice(0, 3);
    return [...cycle, readingCards[input.mode]!];
  }
  const observation = observationCard(input.mode, input.entries, input.today);
  return [...(observation ? [observation] : []), readingCards[input.mode]!];
}
