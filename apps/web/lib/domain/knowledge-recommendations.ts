import type { CyclePhase } from "./cycle-phase";
import type { DomainEntry } from "./types";
import type { LifecycleMode } from "./lifecycle-mode";

export type KnowledgeRecommendation = {
  articleId: string;
  reason: string;
};

const phaseArticles: Record<CyclePhase, KnowledgeRecommendation> = {
  menstruation: { articleId: "daily-period-3", reason: "Для текущей фазы цикла" },
  follicular: { articleId: "cycle-basics-2", reason: "Для текущей фазы цикла" },
  "ovulation-window": { articleId: "discharge-2", reason: "Для текущей фазы цикла" },
  luteal: { articleId: "pms-1", reason: "Для текущей фазы цикла" },
};

const fallbackArticles: KnowledgeRecommendation[] = [
  { articleId: "cycle-basics-1", reason: "Полезно для начала" },
  { articleId: "cycle-basics-2", reason: "О цикле простыми словами" },
  { articleId: "daily-period-1", reason: "Практический материал" },
];

const perimenopauseFallback: KnowledgeRecommendation[] = [
  { articleId: "perimenopause-1", reason: "О вашем текущем периоде жизни" },
  { articleId: "perimenopause-2", reason: "Как наблюдать приливы" },
  { articleId: "perimenopause-3", reason: "Сон и настроение" },
];

const menopauseFallback: KnowledgeRecommendation[] = [
  { articleId: "menopause-1", reason: "О вашем текущем периоде жизни" },
  { articleId: "menopause-2", reason: "Как наблюдать приливы" },
  { articleId: "menopause-3", reason: "Сон, настроение и энергия" },
];

const adolescentFallback: KnowledgeRecommendation[] = [
  { articleId: "adolescent-1", reason: "Полезно для начала" },
  { articleId: "adolescent-2", reason: "О первых циклах простыми словами" },
  { articleId: "adolescent-3", reason: "Комфорт во время месячных" },
];

const planningFallback: KnowledgeRecommendation[] = [
  { articleId: "fertility-1", reason: "Как понимать данные без лишних выводов" },
  { articleId: "fertility-2", reason: "О календарном ориентире" },
  { articleId: "fertility-3", reason: "Подготовка к беременности" },
];

const pregnancyFallback: KnowledgeRecommendation[] = [
  { articleId: "pregnancy-1", reason: "Бережное наблюдение за самочувствием" },
  { articleId: "pregnancy-2", reason: "О лекарствах и вопросах врачу" },
  { articleId: "pregnancy-4", reason: "Когда лучше не откладывать помощь" },
];

const postpartumFallback: KnowledgeRecommendation[] = [
  { articleId: "postpartum-1", reason: "О восстановлении после родов" },
  { articleId: "postpartum-2", reason: "О сне и личном ресурсе" },
  { articleId: "postpartum-4", reason: "Когда лучше не откладывать помощь" },
];

export function buildKnowledgeRecommendations(options: { entries: DomainEntry[]; today: string; phase?: CyclePhase; lifecycleMode?: LifecycleMode }): KnowledgeRecommendation[] {
  const todayEntry = options.entries.find((entry) => entry.date === options.today);
  const symptoms = new Set(todayEntry?.symptoms ?? []);
  const result: KnowledgeRecommendation[] = [];
  const add = (item: KnowledgeRecommendation) => {
    if (!result.some((current) => current.articleId === item.articleId)) result.push(item);
  };

  if (options.lifecycleMode === "adolescent") {
    if (todayEntry?.period === "heavy") add({ articleId: "adolescent-5", reason: "По сегодняшней отметке кровотечения" });
    if ((todayEntry?.pain ?? 0) > 0 || symptoms.has("Спазмы")) add({ articleId: "adolescent-4", reason: "По сегодняшней отметке самочувствия" });
    adolescentFallback.forEach(add);
    return result.slice(0, 3);
  }

  if (options.lifecycleMode === "menopause_postmenopause") {
    if (symptoms.has("Приливы жара") || symptoms.has("Ночная потливость")) add({ articleId: "menopause-2", reason: "По сегодняшней отметке самочувствия" });
    if (symptoms.has("Перепады настроения") || symptoms.has("Усталость") || todayEntry?.sleepHours !== undefined) add({ articleId: "menopause-3", reason: "По вашим отметкам сна и настроения" });
    if (symptoms.has("Сухость во влагалище")) add({ articleId: "menopause-4", reason: "По сегодняшней отметке комфорта" });
    menopauseFallback.forEach(add);
    return result.slice(0, 3);
  }

  if (options.lifecycleMode === "perimenopause") {
    if (symptoms.has("Приливы жара") || symptoms.has("Ночная потливость")) add({ articleId: "perimenopause-2", reason: "По сегодняшней отметке самочувствия" });
    if (symptoms.has("Перепады настроения") || symptoms.has("Усталость") || todayEntry?.sleepHours !== undefined) add({ articleId: "perimenopause-3", reason: "По вашим отметкам сна и настроения" });
    if (todayEntry?.period === "heavy") add({ articleId: "perimenopause-4", reason: "По отметке кровотечения" });
    perimenopauseFallback.forEach(add);
    return result.slice(0, 3);
  }

  if (options.lifecycleMode === "trying_to_conceive") {
    if (todayEntry?.ovulationTest) add({ articleId: "fertility-1", reason: "По сегодняшней отметке ЛГ-теста" });
    if (todayEntry?.basalTemperature !== undefined) add({ articleId: "fertility-2", reason: "По сегодняшнему измерению температуры" });
    planningFallback.forEach(add);
    return result.slice(0, 3);
  }

  if (options.lifecycleMode === "pregnancy") {
    if (todayEntry?.medicationIntakes?.length) add({ articleId: "pregnancy-2", reason: "По сегодняшней отметке лекарства" });
    if (symptoms.has("Тошнота") || symptoms.has("Головная боль") || todayEntry?.sleepHours !== undefined) add({ articleId: "pregnancy-1", reason: "По сегодняшней отметке самочувствия" });
    pregnancyFallback.forEach(add);
    return result.slice(0, 3);
  }

  if (options.lifecycleMode === "postpartum") {
    if (todayEntry?.sleepHours !== undefined) add({ articleId: "postpartum-2", reason: "По сегодняшней отметке сна" });
    if (symptoms.has("Усталость") || symptoms.has("Мало энергии") || todayEntry?.mood) add({ articleId: "postpartum-1", reason: "По сегодняшней отметке самочувствия" });
    postpartumFallback.forEach(add);
    return result.slice(0, 3);
  }

  if (todayEntry?.period === "heavy") add({ articleId: "flow-1", reason: "По сегодняшней отметке выделений" });
  if ((todayEntry?.pain ?? 0) > 0 || symptoms.has("Спазмы") || symptoms.has("Боль внизу живота")) add({ articleId: "relief-1", reason: "По сегодняшней отметке самочувствия" });
  if (options.phase) add(phaseArticles[options.phase]);
  if (todayEntry?.energy === "low" || symptoms.has("Усталость") || symptoms.has("Мало энергии")) add({ articleId: "relief-4", reason: "По сегодняшней отметке энергии" });
  if (symptoms.has("Головная боль") || symptoms.has("Тошнота")) add({ articleId: "relief-3", reason: "По сегодняшней отметке самочувствия" });
  if (symptoms.has("Раздражительность") || symptoms.has("Перепады настроения") || symptoms.has("Чувствительная грудь") || symptoms.has("Вздутие")) add({ articleId: "pms-3", reason: "По сегодняшней отметке симптомов" });

  fallbackArticles.forEach(add);
  return result.slice(0, 3);
}
