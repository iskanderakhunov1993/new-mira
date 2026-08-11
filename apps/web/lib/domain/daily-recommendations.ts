import { dateDiff } from "./cycle-engine";
import type { LifecycleMode } from "./lifecycle-mode";
import type { CyclePhase } from "./cycle-phase";
import type { DomainEntry } from "./types";

export type DailyRecommendation = {
  kind: "medication" | "supplement" | "water" | "movement" | "kit" | "test" | "temperature" | "fertility" | "checkin" | "safety" | "sleep" | "feeding" | "therapy";
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  tone: "blue" | "mint" | "peach" | "lilac";
};

type Input = {
  entries: DomainEntry[];
  today: string;
  weightKg?: number;
  lifecycleMode?: LifecycleMode;
  phase?: CyclePhase;
};

function medicationCard(input: Input): DailyRecommendation | undefined {
  const todayEntry = input.entries.find((entry) => entry.date === input.today);
  const pending = todayEntry?.medicationIntakes?.find((intake) => intake.effect === "pending");
  if (pending) return { kind: pending.reason === "supplement" ? "supplement" : "medication", eyebrow: "Ваши записи", title: `Оценить эффект: ${pending.name}`, description: "Дополните сохранённый приём фактической оценкой.", href: `/diary?section=medication&date=${input.today}`, tone: "blue" };

  const recentPlan = input.entries
    .filter((entry) => { const age = dateDiff(entry.date, input.today); return age > 0 && age <= 7; })
    .flatMap((entry) => entry.medicationIntakes ?? [])
    .find((intake) => intake.prescribedByDoctor || intake.reason === "supplement");
  if (!recentPlan) return undefined;
  return { kind: recentPlan.reason === "supplement" ? "supplement" : "medication", eyebrow: recentPlan.reason === "supplement" ? "Ваши витамины и добавки" : "Ваш план", title: `Отметить сегодня: ${recentPlan.name}`, description: "Это напоминание по вашей прошлой записи, а не назначение Mira.", href: `/diary?section=medication&date=${input.today}`, tone: recentPlan.reason === "supplement" ? "peach" : "blue" };
}

function modeRecommendations(input: Input): DailyRecommendation[] | undefined {
  const mode = input.lifecycleMode ?? "cycle";
  const medication = medicationCard(input);
  const todayEntry = input.entries.find((entry) => entry.date === input.today);
  if (mode === "adolescent") return [
    { kind: "checkin", eyebrow: "Самочувствие", title: "Как прошёл день", description: "Коротко отметьте боль, энергию или настроение — только то, что важно вам.", href: `/diary?section=symptoms&date=${input.today}`, tone: "lilac" },
    { kind: "sleep", eyebrow: "Забота о себе", title: "Сон и отдых", description: "Фактическая отметка помогает замечать изменения без оценки и давления.", href: `/diary?section=sleep&date=${input.today}`, tone: "peach" },
    { kind: "safety", eyebrow: "Важно знать", title: "Когда попросить помощи", description: "Сильную боль, обморок или очень обильное кровотечение не нужно терпеть в одиночку.", href: "/concerns", tone: "blue" },
  ];
  if (mode === "trying_to_conceive") return [
    todayEntry?.ovulationTest ? { kind: "test", eyebrow: "ЛГ-тест", title: "Результат сохранён", description: "Один тест не подтверждает овуляцию — Mira сопоставит его с другими отметками.", href: `/diary?section=tests&date=${input.today}`, tone: "mint" } : { kind: "test", eyebrow: "ЛГ-тест", title: "Отметить результат теста", description: "Сохраните фактический результат без вывода об овуляции.", href: `/diary?section=tests&date=${input.today}`, tone: "mint" },
    todayEntry?.basalTemperature ? { kind: "temperature", eyebrow: "Базальная температура", title: `${todayEntry.basalTemperature.toLocaleString("ru-RU")} °C`, description: "Сегодняшнее измерение сохранено.", href: `/diary?section=measurements&date=${input.today}`, tone: "blue" } : { kind: "temperature", eyebrow: "Базальная температура", title: "Записать после пробуждения", description: "Полезнее измерять в похожих условиях и смотреть динамику.", href: `/diary?section=measurements&date=${input.today}`, tone: "blue" },
    { kind: "fertility", eyebrow: "Окно фертильности", title: input.phase === "ovulation-window" ? "Предполагаемое окно сейчас" : "Ориентир обновляется по данным", description: "Это прогноз, а не подтверждение овуляции или гарантия беременности.", href: "/calendar", tone: "lilac" },
    ...(medication ? [medication] : []),
  ];
  if (mode === "pregnancy") return [
    { kind: "checkin", eyebrow: "Беременность", title: "Отметить самочувствие", description: "Короткая запись поможет увидеть изменения и подготовить вопросы врачу.", href: `/diary?section=symptoms&date=${input.today}`, tone: "lilac" },
    medication ?? { kind: "medication", eyebrow: "Лекарства", title: "Сохранить фактический приём", description: "Не начинайте и не отменяйте препарат по подсказке Mira.", href: `/diary?section=medication&date=${input.today}`, tone: "blue" },
    { kind: "safety", eyebrow: "Важно", title: "Когда нужна срочная помощь", description: "Проверьте тревожные признаки, если самочувствие заметно ухудшилось.", href: "/concerns", tone: "peach" },
  ];
  if (mode === "postpartum") return [
    { kind: "checkin", eyebrow: "Восстановление", title: "Как вы себя чувствуете", description: "Отметьте боль, кровотечение или другие важные изменения.", href: `/diary?section=symptoms&date=${input.today}`, tone: "lilac" },
    { kind: "sleep", eyebrow: "Ресурс", title: "Сон и настроение", description: "Даже приблизительная отметка помогает видеть нагрузку без оценки материнства.", href: `/diary?section=sleep&date=${input.today}`, tone: "peach" },
    { kind: "feeding", eyebrow: "Кормление", title: "Отметить способ и самочувствие", description: "Сохраняйте только то, что полезно лично вам.", href: `/diary?section=feeding&date=${input.today}`, tone: "mint" },
  ];
  if (mode === "perimenopause" || mode === "menopause_postmenopause") return [
    { kind: "checkin", eyebrow: "Симптомы", title: "Отметить приливы", description: "Добавьте частоту и выраженность, если это важно сегодня.", href: `/diary?section=symptoms&date=${input.today}`, tone: "lilac" },
    { kind: "sleep", eyebrow: "Самочувствие", title: "Сон и настроение", description: "Короткая отметка помогает видеть повторения со временем.", href: `/diary?section=sleep&date=${input.today}`, tone: "peach" },
    medication ?? { kind: "therapy", eyebrow: "Терапия", title: "Отметить назначенный приём", description: "Mira фиксирует ваш план, но не назначает гормональную терапию.", href: `/diary?section=medication&date=${input.today}`, tone: "blue" },
  ];
  return undefined;
}

export function buildDailyRecommendations(input: Input): DailyRecommendation[] {
  const tailored = modeRecommendations(input);
  if (tailored) return tailored.slice(0, 4);

  const todayEntry = input.entries.find((entry) => entry.date === input.today);
  const severeState = (todayEntry?.pain ?? 0) >= 7 || todayEntry?.period === "heavy";
  const result: DailyRecommendation[] = [];
  const medication = medicationCard(input);
  if (medication) result.push(medication);
  else if ((todayEntry?.pain ?? 0) > 0 && !severeState && !todayEntry?.medicationIntakes?.length) result.push({ kind: "medication", eyebrow: "После отметки боли", title: "Записать принятый препарат", description: "Только если вы уже приняли привычный или назначенный препарат.", href: `/diary?section=medication&date=${input.today}`, tone: "blue" });

  const target = input.weightKg ? Math.min(4500, Math.max(1200, Math.round((input.weightKg * 30) / 300) * 300)) : 1800;
  const water = todayEntry?.waterMl ?? 0;
  result.push({ kind: "water", eyebrow: "Вода", title: water ? `Отмечено ${(water / 1000).toLocaleString("ru-RU", { maximumFractionDigits: 1 })} л` : "Отметить воду", description: water ? `Личный ориентир в дневнике: ${(target / 1000).toLocaleString("ru-RU", { maximumFractionDigits: 1 })} л.` : "Сохраните фактическое количество в дневнике.", href: `/diary?section=measurements&date=${input.today}`, tone: "mint" });
  result.push(severeState ? { kind: "movement", eyebrow: "Активность", title: "Сначала оцените самочувствие", description: "При сильной боли или обильном кровотечении Mira не предлагает нагрузку.", href: todayEntry?.period === "heavy" ? "/concerns/heavy-flow" : "/concerns/pain", tone: "peach" } : { kind: "movement", eyebrow: "Активность", title: "Мягкое движение по самочувствию", description: "Можно отметить прогулку, растяжку или отдых без оценки результата как лечения.", href: `/diary?section=lifestyle&date=${input.today}`, tone: "peach" });
  result.push({ kind: "kit", eyebrow: "Личная аптечка", title: input.entries.some((entry) => entry.medicationIntakes?.length) ? "Проверить список препаратов" : "Добавить первый препарат", description: "Храните список фактических приёмов и оценку эффекта.", href: `/diary?section=medication&date=${input.today}`, tone: "lilac" });
  return result.slice(0, 4);
}
