"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarRange,
  Check,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Droplet,
  HeartPulse,
  Lightbulb,
  LockKeyhole,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  TestTube2,
  Thermometer,
} from "lucide-react";
import { AppTabBar } from "@/components/AppTabBar";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getInsightInteractions,
  getProfile,
  type InsightInteraction,
  type MiraProfile,
  saveInsightInteraction,
  trackProductEvent,
} from "@/lib/demo-session";
import { buildPersonalization } from "@/lib/personalization";
import { buildCycleAttention } from "@/lib/domain/cycle-period-stats";
import { buildInsightFeed, type InsightFeedItem } from "@/lib/domain/insight-feed";
import { resolveHealthStageMode, type LifecycleMode } from "@/lib/domain/lifecycle-mode";
import { getLifecycleExperience } from "@/lib/domain/lifecycle-experience";
import { buildLifecycleObservationAnalytics } from "@/lib/domain/lifecycle-observation-analytics";
import { buildMenopauseAnalytics } from "@/lib/domain/lifecycle-menopause-analytics";
import { buildMenopauseCorrelations, correlationCopy } from "@/lib/domain/lifecycle-menopause-correlations";
import { buildPmsAnalytics } from "@/lib/domain/pms-analytics";
import { buildFertilityTrackingSummary, type FertilityTrackingSummary } from "@/lib/domain/fertility-tracking";
import styles from "./insights.module.css";

type InsightsTab = "personal" | "checks";
type LoadState = "loading" | "ready" | "error";

const confidenceProgress: Record<InsightFeedItem["confidenceLevel"], number> = {
  first_signs: 38,
  moderate: 68,
  strong: 92,
  observed_change: 76,
};

function CycleDayStrip({ range }: { range?: { min: number; max: number } }) {
  if (!range) return null;
  const totalDays = Math.max(10, Math.min(14, range.max + 2));
  return <div className={styles.dayStrip} aria-label={`Обычно с ${range.min}-го по ${range.max}-й день цикла`}>
    {Array.from({ length: totalDays }, (_, index) => {
      const day = index + 1;
      const active = day >= range.min && day <= range.max;
      return <span className={active ? styles.activeDay : undefined} key={day}><small>{day}</small><i /></span>;
    })}
  </div>;
}

function PrimaryInsight({
  item,
  read,
  onDetail,
  onDismiss,
  onEvidence,
}: {
  item: InsightFeedItem;
  read: boolean;
  onDetail: () => void;
  onDismiss: () => void;
  onEvidence: () => void;
}) {
  return <Card className={styles.primaryCard}>
    <CardHeader className={styles.primaryHeader}>
      <div className={styles.statusRow}>
        <Badge className={item.tone === "attention" ? styles.attentionBadge : styles.patternBadge} variant="secondary">
          {item.tag}
        </Badge>
        {read && <span className={styles.readStatus}><CircleCheck />Прочитано</span>}
      </div>
      <CardTitle className={styles.primaryTitle}>{item.title}</CardTitle>
      <CardDescription className={styles.primaryDescription}>{item.description}</CardDescription>
      <CardAction className={styles.primaryIcon}><Sparkles /></CardAction>
    </CardHeader>
    <CardContent className={styles.primaryContent}>
      <CycleDayStrip range={item.cycleDayRange} />
      <div className={styles.confidenceRow}>
        <div><strong>{item.sample.matchedCycles} из {item.sample.evaluatedCycles} циклов</strong><span>{item.confidenceLabel}</span></div>
        <Progress className={styles.confidenceProgress} value={confidenceProgress[item.confidenceLevel]}>
          <ProgressLabel>Уровень данных</ProgressLabel>
          <ProgressValue>{(_formattedValue, value) => `${value ?? 0}%`}</ProgressValue>
        </Progress>
      </div>
      <Accordion className={styles.evidenceAccordion}>
        <AccordionItem value="evidence">
          <AccordionTrigger className={styles.evidenceTrigger} onClick={onEvidence}>Почему Mira это показывает</AccordionTrigger>
          <AccordionContent className={styles.evidenceContent}>
            <p><strong>Основание</strong>{item.basis}</p>
            <p><strong>Что можно сделать</strong>{item.nextStep}</p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </CardContent>
    <CardFooter className={styles.primaryFooter}>
      <Link className={styles.primaryCta} href={item.href} onClick={onDetail}>Посмотреть закономерность <ArrowRight /></Link>
      <Button className={styles.dismissButton} onClick={onDismiss} type="button" variant="ghost">Не актуально</Button>
    </CardFooter>
  </Card>;
}

function SecondaryInsight({ item, read, onOpen }: { item: InsightFeedItem; read: boolean; onOpen: () => void }) {
  return <Link className={styles.secondaryInsight} href={item.href} onClick={onOpen}>
    <span className={item.tone === "attention" ? styles.secondaryAttention : styles.secondaryPattern}>
      {read ? <Check /> : <Lightbulb />}
    </span>
    <span><small>{item.tag} · {item.confidenceLabel}</small><strong>{item.title}</strong></span>
    <ChevronRight />
  </Link>;
}

function LoadingState() {
  return <div aria-label="Загрузка инсайтов" className={styles.loadingState} role="status">
    <span /><span /><span /><span />
  </div>;
}

function PlanningInsight({ summary }: { summary: FertilityTrackingSummary }) {
  const isEmpty = summary.readiness === "empty";
  return <section aria-labelledby="planning-insight-heading" className={styles.feedSection}>
    <div className={styles.sectionHeading}><div><small>Планирование</small><h2 id="planning-insight-heading">Ваши наблюдения</h2></div></div>
    <Card className={styles.primaryCard}>
      <CardHeader className={styles.primaryHeader}>
        <Badge className={styles.patternBadge} variant="secondary">Только фактические данные</Badge>
        <CardTitle className={styles.primaryTitle}>{isEmpty ? "Начните с одной удобной отметки" : "Данные для планирования собраны"}</CardTitle>
        <CardDescription className={styles.primaryDescription}>{isEmpty ? "Добавьте ЛГ-тест или базальную температуру, когда это подходит вашему плану. Mira не делает выводов без данных." : "Здесь — ваши сохранённые тесты и измерения. Они помогают подготовить вопросы врачу, но сами по себе не подтверждают овуляцию или беременность."}</CardDescription>
        <CardAction className={styles.primaryIcon}><TestTube2 /></CardAction>
      </CardHeader>
      {!isEmpty && <CardContent className={styles.primaryContent}>
        <div className={styles.confidenceRow}><div><strong>{summary.totalTrackingDays} дней с данными</strong><span>{summary.lhTests.total} ЛГ-тестов · {summary.basalTemperature.total} измерений температуры</span></div><Progress className={styles.confidenceProgress} value={Math.min(100, summary.totalTrackingDays / 7 * 100)}><ProgressLabel>Заполненность истории</ProgressLabel><ProgressValue>{(_formattedValue, value) => `${value ?? 0}%`}</ProgressValue></Progress></div>
        <Accordion className={styles.evidenceAccordion}><AccordionItem value="planning-evidence"><AccordionTrigger className={styles.evidenceTrigger}>Что Mira учитывает</AccordionTrigger><AccordionContent className={styles.evidenceContent}><p><strong>ЛГ-тесты</strong>{summary.lhTests.positive ? `${summary.lhTests.positive} положительных результата сохранено.` : "Положительных результатов пока нет."}</p><p><strong>Базальная температура</strong>{summary.basalTemperature.latest ? `Последняя отметка: ${summary.basalTemperature.latest.value.toLocaleString("ru-RU", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} °C.` : "Измерений пока нет."}</p></AccordionContent></AccordionItem></Accordion>
      </CardContent>}
      <CardFooter className={styles.primaryFooter}><Link className={styles.primaryCta} href="/diary?section=tests">{isEmpty ? "Добавить ЛГ-тест" : "Открыть дневник"} <ArrowRight /></Link>{!isEmpty && <Link className={styles.dismissButton} href="/analytics"><Thermometer />Сводка</Link>}</CardFooter>
    </Card>
  </section>;
}

function observationModeCopy(mode: LifecycleMode) {
  if (mode === "pregnancy") return { title: "Самочувствие во время беременности", empty: "Начните с одной записи о самочувствии, сне или лекарствах — если это полезно вам." };
  if (mode === "postpartum") return { title: "Восстановление и ресурс", empty: "Начните с одной записи о самочувствии, сне, настроении или кормлении — без оценки и давления." };
  if (mode === "perimenopause") return { title: "Динамика симптомов", empty: "Начните с приливов, сна, настроения или другого важного симптома." };
  return { title: "Динамика самочувствия", empty: "Начните с приливов, сна, настроения или другого важного симптома." };
}

export default function InsightsPage() {
  const [profile, setProfile] = useState<MiraProfile | null>(null);
  const [interactions, setInteractions] = useState<Map<string, InsightInteraction>>(new Map());
  const [activeTab, setActiveTab] = useState<InsightsTab>("personal");
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [interactionError, setInteractionError] = useState<string | null>(null);
  const [lastDismissed, setLastDismissed] = useState<InsightFeedItem | null>(null);

  const load = useCallback(async () => {
    setLoadState("loading");
    setInteractionError(null);
    try {
      const nextProfile = await getProfile({ refresh: true });
      setProfile(nextProfile);
      try {
        const nextInteractions = await getInsightInteractions();
        setInteractions(new Map(nextInteractions.map((item) => [item.insightKey, item])));
      } catch {
        setInteractionError("Статусы инсайтов временно не синхронизированы. Сама страница продолжает работать.");
      }
      setLoadState("ready");
    } catch {
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    const loadTimer = window.setTimeout(() => { void load(); }, 0);
    void trackProductEvent("insights_viewed", "/insights");
    return () => window.clearTimeout(loadTimer);
  }, [load]);

  const entries = useMemo(() => profile?.entries ?? [], [profile?.entries]);
  const personalization = useMemo(() => buildPersonalization(entries), [entries]);
  const attention = useMemo(() => buildCycleAttention(personalization.completed), [personalization.completed]);
  const feed = useMemo(() => buildInsightFeed({
    completedCycles: personalization.completed.length,
    attention,
    pattern: personalization.patterns[0],
  }), [attention, personalization.completed.length, personalization.patterns]);
  const visibleFeed = feed.filter((item) => !interactions.get(item.id)?.dismissedAt);
  const primary = visibleFeed[0];
  const secondary = visibleFeed.slice(1);
  const trackedDays = entries.filter((entry) => entry.period || entry.symptoms?.length || entry.pain !== undefined || entry.mood || entry.energy || entry.sleepHours !== undefined || entry.medicationIntakes?.length).length;
  const symptomMarks = entries.reduce((sum, entry) => sum + (entry.symptoms?.length ?? 0), 0);
  const fertilityTracking = useMemo(() => buildFertilityTrackingSummary(entries), [entries]);
  const lifecycleMode = resolveHealthStageMode(profile?.lifecycle?.active);
  const lifecycle = getLifecycleExperience(profile?.lifecycle?.active).forInsights();
  const observationAnalytics = useMemo(() => buildLifecycleObservationAnalytics(entries), [entries]);
  const menopauseAnalytics = useMemo(() => buildMenopauseAnalytics(entries, new Date().toISOString().slice(0, 10)), [entries]);
  const menopauseCorrelations = useMemo(() => buildMenopauseCorrelations(entries, new Date().toISOString().slice(0, 10)), [entries]);
  const pmsAnalytics = useMemo(() => buildPmsAnalytics(entries, new Date().toISOString().slice(0, 10)), [entries]);
  const hasPmsProgram = Boolean(profile?.carePrograms?.includes("pms"));
  const observationCopy = observationModeCopy(lifecycleMode);
  const observationReady = observationAnalytics.trackedDays >= 5 && observationAnalytics.trackedWeeks >= 2;
  const ready = lifecycle.kind === "cycle" ? personalization.completed.length >= 3 : observationReady;
  const privateInsightsEnabled = Boolean(profile?.preferences?.privateInsights && profile?.consents?.sensitiveInsights);

  function optimisticInteraction(item: InsightFeedItem, action: "read" | "dismiss" | "restore") {
    const previous = interactions.get(item.id);
    const now = new Date().toISOString();
    const optimistic = action === "read"
      ? { insightKey: item.id, readAt: previous?.readAt ?? now, dismissedAt: previous?.dismissedAt ?? null }
      : action === "dismiss"
        ? { insightKey: item.id, readAt: previous?.readAt ?? now, dismissedAt: now }
        : { insightKey: item.id, readAt: previous?.readAt ?? null, dismissedAt: null };
    setInteractions((current) => new Map(current).set(item.id, optimistic));
    setInteractionError(null);
    void saveInsightInteraction(item.id, action).then((saved) => {
      setInteractions((current) => new Map(current).set(item.id, saved));
    }).catch(() => {
      setInteractions((current) => {
        const next = new Map(current);
        if (previous) next.set(item.id, previous); else next.delete(item.id);
        return next;
      });
      setInteractionError("Не удалось сохранить действие. Попробуйте ещё раз.");
    });
  }

  function openInsight(item: InsightFeedItem) {
    optimisticInteraction(item, "read");
    void trackProductEvent("insight_detail_opened", "/insights");
  }

  function openEvidence(item: InsightFeedItem) {
    optimisticInteraction(item, "read");
    void trackProductEvent("insight_evidence_opened", "/insights");
  }

  function dismissInsight(item: InsightFeedItem) {
    setLastDismissed(item);
    optimisticInteraction(item, "dismiss");
    void trackProductEvent("insight_dismissed", "/insights");
  }

  function restoreInsight() {
    if (!lastDismissed) return;
    optimisticInteraction(lastDismissed, "restore");
    void trackProductEvent("insight_restored", "/insights");
  }

  return <main className={styles.page}>
    <div className={styles.shell}>
      <header className={styles.header}>
        <div><small>{lifecycle.label} · только ваши записи</small><h1>Инсайты</h1><p>{lifecycle.introduction}</p></div>
        <span><Lightbulb /></span>
      </header>

      <Tabs className={styles.tabs} onValueChange={(value) => value && setActiveTab(value as InsightsTab)} value={activeTab}>
        <TabsList aria-label="Разделы инсайтов" className={styles.tabsList}>
          <TabsTrigger value="personal">Для вас</TabsTrigger>
          <TabsTrigger value="checks">Проверить</TabsTrigger>
        </TabsList>

        <TabsContent className={styles.tabContent} value="personal">
          {loadState === "loading" && <LoadingState />}
          {loadState === "error" && <Alert className={styles.stateAlert} variant="destructive"><CircleAlert /><AlertTitle>Не удалось загрузить инсайты</AlertTitle><AlertDescription>Проверьте соединение и попробуйте снова.</AlertDescription><AlertAction><Button onClick={() => void load()} variant="outline">Повторить</Button></AlertAction></Alert>}
          {loadState === "ready" && <>
            {interactionError && <Alert className={styles.syncAlert}><CircleAlert /><AlertTitle>Синхронизация недоступна</AlertTitle><AlertDescription>{interactionError}</AlertDescription></Alert>}
            {lastDismissed && interactions.get(lastDismissed.id)?.dismissedAt && <Alert className={styles.undoAlert}><RotateCcw /><AlertTitle>Инсайт скрыт</AlertTitle><AlertDescription>Он исчезнет только для этой версии данных.</AlertDescription><AlertAction><Button onClick={restoreInsight} variant="outline">Вернуть</Button></AlertAction></Alert>}

            {lifecycleMode === "trying_to_conceive" ? <PlanningInsight summary={fertilityTracking} /> : lifecycle.kind !== "cycle" ? <>
              {(lifecycleMode === "perimenopause" || lifecycleMode === "menopause_postmenopause") && menopauseAnalytics.trackedDays > 0 && <section aria-labelledby="menopause-analytics-heading" className={styles.feedSection}>
                <div className={styles.sectionHeading}><div><small>По вашим отметкам</small><h2 id="menopause-analytics-heading">Динамика менопаузальных симптомов</h2></div></div>
                <Card className={styles.primaryCard}>
                  <CardHeader className={styles.primaryHeader}>
                    <Badge className={styles.patternBadge} variant="secondary">Только ваши записи</Badge>
                    <CardTitle className={styles.primaryTitle}>{menopauseAnalytics.score !== undefined ? `Симптомная нагрузка: ${menopauseAnalytics.score} из 100` : "Отметки собираются"}</CardTitle>
                    <CardDescription className={styles.primaryDescription}>{menopauseAnalytics.score !== undefined ? "Оценка по приливам, сну, настроению и концентрации за последние 14 дней. Это наблюдение, а не медицинский вывод." : "Добавьте 3 дня отметок о приливах, сне и настроении, чтобы появилась оценка."}</CardDescription>
                    <CardAction className={styles.primaryIcon}><Thermometer /></CardAction>
                  </CardHeader>
                  {menopauseAnalytics.score !== undefined && <CardContent className={styles.primaryContent}>
                    <div className={styles.confidenceRow}><div><strong>{menopauseAnalytics.hotFlashTotal} приливов за {menopauseAnalytics.hotFlashDays} дней</strong><span>{menopauseAnalytics.nightSweatNights} ночей с потливостью · {menopauseAnalytics.brainFogDays} дней с туманом в голове</span></div><Progress className={styles.confidenceProgress} value={menopauseAnalytics.score}><ProgressLabel>Симптомная нагрузка</ProgressLabel><ProgressValue>{(_formattedValue, value) => `${value ?? 0} из 100`}</ProgressValue></Progress></div>
                    <Accordion className={styles.evidenceAccordion}><AccordionItem value="evidence"><AccordionTrigger className={styles.evidenceTrigger}>Что Mira учитывает</AccordionTrigger><AccordionContent className={styles.evidenceContent}><p><strong>Приливы</strong>{menopauseAnalytics.hotFlashDays ? `${menopauseAnalytics.hotFlashTotal} за ${menopauseAnalytics.hotFlashDays} дней, в среднем ${menopauseAnalytics.hotFlashPerDay !== undefined ? Math.round(menopauseAnalytics.hotFlashPerDay * 10) / 10 : "—"} в день.` : "Отметок о приливах пока нет."}</p><p><strong>Сон и настроение</strong>{menopauseAnalytics.sleepQuality !== undefined || menopauseAnalytics.moodScore !== undefined ? "Средние значения по вашим отметкам за 14 дней." : "Отметок о сне и настроении пока нет."}</p><p><strong>Терапия</strong>{menopauseAnalytics.therapyDays ? `Приём отмечен в ${menopauseAnalytics.therapyDays} ${menopauseAnalytics.therapyDays === 1 ? "день" : "днях"}.` : "Отметок о терапии пока нет."}</p><p><strong>Триггеры приливов</strong>{menopauseAnalytics.topTriggers.length ? `Чаще всего: ${menopauseAnalytics.topTriggers.slice(0, 3).map((trigger) => `${trigger.name} — ${trigger.days} дн.`).join(", ")}.` : "Отметок о триггерах пока нет."}</p></AccordionContent></AccordionItem></Accordion>
                  </CardContent>}
                  <CardFooter className={styles.primaryFooter}><Link className={styles.primaryCta} href="/diary?section=menopause">Добавить отметку <ArrowRight /></Link></CardFooter>
                </Card>
              </section>}
              {menopauseCorrelations.observed.length > 0 && <section aria-labelledby="menopause-correlations-heading" className={styles.feedSection}>
                <div className={styles.sectionHeading}><div><small>Связи между симптомами</small><h2 id="menopause-correlations-heading">Что связано в ваших отметках</h2></div></div>
                <Card className={styles.primaryCard}>
                  <CardHeader className={styles.primaryHeader}>
                    <Badge className={styles.patternBadge} variant="secondary">По вашим отметкам</Badge>
                    <CardTitle className={styles.primaryTitle}>Наблюдаемые связи за {menopauseCorrelations.windowDays} дней</CardTitle>
                    <CardDescription className={styles.primaryDescription}>Сравнение ваших дней по трём парам симптомов. Это наблюдение о закономерности, а не вывод о причине.</CardDescription>
                    <CardAction className={styles.primaryIcon}><HeartPulse /></CardAction>
                  </CardHeader>
                  <CardContent className={styles.primaryContent}>
                    <div className={styles.secondaryList}>{menopauseCorrelations.observed.map((item) => { const copy = correlationCopy(item.key); const scale = item.key === "nightSweatSleep" ? "качество сна" : "настроение"; const lower = item.direction === "worse"; return <div className={styles.secondaryInsight} key={item.key}><span className={styles.secondaryPattern}><Lightbulb /></span><span><small>{lower ? `${copy.withLabel} ${scale} отмечалось ниже` : `${copy.withLabel} ${scale} отмечалось выше`} · {item.withDays} против {item.withoutDays} дней</small><strong>{copy.title}</strong></span></div>; })}</div>
                    <Accordion className={styles.evidenceAccordion}><AccordionItem value="correlation-evidence"><AccordionTrigger className={styles.evidenceTrigger}>Как Mira считает связи</AccordionTrigger><AccordionContent className={styles.evidenceContent}><p><strong>Метод</strong>Mira сравнивает средние значения в ваших днях: качество сна в ночи с потливостью и без неё, настроение в дни с частыми и редкими приливами, настроение в дни с плохим и хорошим сном. Нужно не меньше трёх дней в каждой группе.</p><p><strong>Ограничение</strong>Связь не означает причину. Для оценки причин и лечения нужен врач.</p></AccordionContent></AccordionItem></Accordion>
                  </CardContent>
                  <CardFooter className={styles.primaryFooter}><Link className={styles.primaryCta} href="/diary?section=menopause">Добавить отметку <ArrowRight /></Link></CardFooter>
                </Card>
              </section>}
              <section aria-labelledby="main-insight-heading" className={styles.feedSection}>
                <div className={styles.sectionHeading}><div><small>Главное наблюдение</small><h2 id="main-insight-heading">{observationCopy.title}</h2></div></div>
                {observationReady && observationAnalytics.topSymptoms[0] ? <Card className={styles.primaryCard}>
                  <CardHeader className={styles.primaryHeader}>
                    <Badge className={styles.patternBadge} variant="secondary">По вашим отметкам</Badge>
                    <CardTitle className={styles.primaryTitle}>{observationAnalytics.topSymptoms[0].name}</CardTitle>
                    <CardDescription className={styles.primaryDescription}>Вы отмечали это в {observationAnalytics.topSymptoms[0].days} днях за последние {observationAnalytics.trackedWeeks} недели. Это личное наблюдение, а не медицинский вывод.</CardDescription>
                    <CardAction className={styles.primaryIcon}><Sparkles /></CardAction>
                  </CardHeader>
                  <CardContent className={styles.primaryContent}>
                    <div className={styles.confidenceRow}><div><strong>{observationAnalytics.trackedDays} дней с отметками</strong><span>{observationAnalytics.trackedWeeks} недели наблюдений</span></div><Progress className={styles.confidenceProgress} value={Math.min(100, observationAnalytics.trackedWeeks / 4 * 100)}><ProgressLabel>Достаточность данных</ProgressLabel><ProgressValue>{(_formattedValue, value) => `${value ?? 0}%`}</ProgressValue></Progress></div>
                    <Accordion className={styles.evidenceAccordion}><AccordionItem value="evidence"><AccordionTrigger className={styles.evidenceTrigger} onClick={() => void trackProductEvent("insight_evidence_opened", "/insights")}>Почему Mira это показывает</AccordionTrigger><AccordionContent className={styles.evidenceContent}><p><strong>Основание</strong>Только ваши сохранённые отметки за последние недели.</p><p><strong>Что можно сделать</strong>{lifecycleMode === "pregnancy" ? "Продолжайте отмечать самочувствие, сон и лекарства, чтобы подготовить вопросы врачу." : lifecycleMode === "postpartum" ? "Продолжайте отмечать самочувствие, сон, настроение и кормление, если это полезно вам." : "Продолжайте отмечать приливы, сон и настроение, чтобы увидеть динамику."}</p></AccordionContent></AccordionItem></Accordion>
                  </CardContent>
                  <CardFooter className={styles.primaryFooter}><Link className={styles.primaryCta} href="/analytics" onClick={() => void trackProductEvent("insight_detail_opened", "/insights")}>Посмотреть наблюдения <ArrowRight /></Link></CardFooter>
                </Card> : <Card className={styles.emptyCard}><CardContent><Sparkles /><h2>{observationCopy.title}</h2><p>{observationCopy.empty} Сейчас: {observationAnalytics.trackedDays} дней с отметками · {observationAnalytics.trackedWeeks} недели.</p><Link href="/diary?section=symptoms">Добавить отметку</Link></CardContent></Card>}
              </section>
              {observationAnalytics.topSymptoms.length > 1 && <section aria-labelledby="more-insights-heading" className={styles.secondarySection}><div className={styles.sectionHeading}><div><small>Ещё по вашим отметкам</small><h2 id="more-insights-heading">Другие наблюдения</h2></div></div><div className={styles.secondaryList}>{observationAnalytics.topSymptoms.slice(1, 4).map((item) => <Link className={styles.secondaryInsight} href="/analytics" key={item.key}><span className={styles.secondaryPattern}><Lightbulb /></span><span><small>{item.days} дней за последние недели</small><strong>{item.name}</strong></span><ChevronRight /></Link>)}</div></section>}
            </> : <>{hasPmsProgram && pmsAnalytics.ready && pmsAnalytics.pattern !== "insufficient" && <section aria-labelledby="pms-analytics-heading" className={styles.feedSection}>
                <div className={styles.sectionHeading}><div><small>По фазам цикла</small><h2 id="pms-analytics-heading">Симптомы до и после середины цикла</h2></div></div>
                <Card className={styles.primaryCard}>
                  <CardHeader className={styles.primaryHeader}>
                    <Badge className={styles.patternBadge} variant="secondary">Оценка по фазам</Badge>
                    <CardTitle className={styles.primaryTitle}>{pmsAnalytics.pattern === "pms_pattern" ? "Симптомы чаще во второй половине цикла" : "Симптомы распределены равномерно"}</CardTitle>
                    <CardDescription className={styles.primaryDescription}>Сравнение ваших отметок в первой и последних 14 днях цикла за {pmsAnalytics.cyclesAnalyzed} завершённых циклов. Это личное наблюдение по фазам, а не диагноз.</CardDescription>
                    <CardAction className={styles.primaryIcon}><CalendarRange /></CardAction>
                  </CardHeader>
                  <CardContent className={styles.primaryContent}>
                    <div className={styles.confidenceRow}><div><strong>{pmsAnalytics.lutealPerDay !== undefined ? `${pmsAnalytics.lutealPerDay.toLocaleString("ru-RU", { maximumFractionDigits: 1 })} против ${pmsAnalytics.follicularPerDay !== undefined ? pmsAnalytics.follicularPerDay.toLocaleString("ru-RU", { maximumFractionDigits: 1 }) : "—"} в день` : "—"}</strong><span>нагрузка симптомов · лютеальная против фолликулярной фазы</span></div><Progress className={styles.confidenceProgress} value={pmsAnalytics.stable ? 92 : 68}><ProgressLabel>Надёжность</ProgressLabel><ProgressValue>{(_formattedValue, value) => `${value ?? 0}%`}</ProgressValue></Progress></div>
                    {pmsAnalytics.topSymptoms.length > 0 && <div className={styles.secondaryList}>{pmsAnalytics.topSymptoms.slice(0, 4).map((item) => <div className={styles.secondaryInsight} key={item.name}><span className={styles.secondaryPattern}><Lightbulb /></span><span><small>{item.days} {item.days === 1 ? "день" : "дней"} во второй половине</small><strong>{item.name}</strong></span></div>)}</div>}
                    <Accordion className={styles.evidenceAccordion}><AccordionItem value="pms-evidence"><AccordionTrigger className={styles.evidenceTrigger}>Как Mira делит цикл на фазы</AccordionTrigger><AccordionContent className={styles.evidenceContent}><p><strong>Ориентир</strong>Вторая половина цикла оценивается как 14 дней перед началом следующих месячных — стандартная ориентировочная длина лютеиновой фазы.</p><p><strong>Ограничение</strong>Без тестов и температуры Mira не подтверждает овуляцию. Это описание ваших отметок по фазам, а не диагноз.</p></AccordionContent></AccordionItem></Accordion>
                  </CardContent>
                  <CardFooter className={styles.primaryFooter}><Link className={styles.primaryCta} href="/diary?section=symptoms">Добавить отметку <ArrowRight /></Link></CardFooter>
                </Card>
              </section>}{primary ? <>
              <section aria-labelledby="main-insight-heading" className={styles.feedSection}>
                <div className={styles.sectionHeading}><div><small>Главное наблюдение</small><h2 id="main-insight-heading">Что Mira заметила</h2></div></div>
                <PrimaryInsight
                  item={primary}
                  onDetail={() => openInsight(primary)}
                  onDismiss={() => dismissInsight(primary)}
                  onEvidence={() => openEvidence(primary)}
                  read={Boolean(interactions.get(primary.id)?.readAt)}
                />
              </section>
              {secondary.length > 0 && <section aria-labelledby="more-insights-heading" className={styles.secondarySection}>
                <div className={styles.sectionHeading}><div><small>Ещё по вашим отметкам</small><h2 id="more-insights-heading">Другие наблюдения</h2></div></div>
                <div className={styles.secondaryList}>{secondary.map((item) => <SecondaryInsight item={item} key={item.id} onOpen={() => openInsight(item)} read={Boolean(interactions.get(item.id)?.readAt)} />)}</div>
              </section>}
            </> : ready ? <Card className={styles.emptyCard}><CardContent><CircleCheck /><h2>Всё просмотрено</h2><p>Новых наблюдений пока нет. Mira покажет их, когда изменятся данные или появится устойчивое повторение.</p><Link href="/diary?section=symptoms">Добавить отметку</Link></CardContent></Card> : <Card className={styles.emptyCard}><CardContent><Sparkles /><h2>Собираем личную картину</h2><p>{personalization.completed.length} из 3 завершённых циклов · {trackedDays} дней с отметками. До достаточной выборки Mira не делает выводов.</p><Link href="/diary?section=symptoms">Добавить отметку</Link></CardContent></Card>}</>}

            <Accordion className={styles.transparency}>
              <AccordionItem value="data">
                <AccordionTrigger className={styles.transparencyTrigger}>Какие данные использует Mira</AccordionTrigger>
                <AccordionContent className={styles.transparencyContent}>
                  <div><span><CalendarRange /><strong>{lifecycleMode === "trying_to_conceive" ? fertilityTracking.totalTrackingDays : lifecycle.kind === "cycle" ? personalization.completed.length : observationAnalytics.trackedWeeks}</strong><small>{lifecycleMode === "trying_to_conceive" ? "дней с данными" : lifecycle.kind === "cycle" ? "завершённых циклов" : "недель наблюдений"}</small></span><span><Droplet /><strong>{lifecycleMode === "trying_to_conceive" ? fertilityTracking.lhTests.total : lifecycle.kind === "cycle" ? entries.filter((entry) => entry.period).length : observationAnalytics.trackedDays}</strong><small>{lifecycleMode === "trying_to_conceive" ? "ЛГ-тестов" : lifecycle.kind === "cycle" ? "отметок месячных" : "дней с отметками"}</small></span><span><HeartPulse /><strong>{symptomMarks}</strong><small>отметок симптомов</small></span><span><LockKeyhole /><strong>{privateInsightsEnabled ? "Вкл." : "Выкл."}</strong><small>приватные инсайты</small></span></div>
                  <p>Интимные данные не анализируются и не попадают в отчёт без отдельного согласия.</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </>}
        </TabsContent>

        <TabsContent className={styles.tabContent} value="checks">
          <Card className={styles.checksIntro}><CardHeader><CardAction><Stethoscope /></CardAction><Badge variant="outline">Не диагноз</Badge><CardTitle>Проверить самочувствие</CardTitle><CardDescription>Короткие маршруты помогают оценить срочность и собрать факты для врача.</CardDescription></CardHeader></Card>
          <div className={styles.checksList}>
            <Link href="/concerns/pain" onClick={() => void trackProductEvent("insight_check_started", "/insights")}><HeartPulse /><span><small>1–2 минуты</small><strong>Сильная или повторяющаяся боль</strong><em>Оценить интенсивность и тревожные признаки</em></span><ChevronRight /></Link>
            <Link href="/concerns/heavy-flow" onClick={() => void trackProductEvent("insight_check_started", "/insights")}><Droplet /><span><small>1–2 минуты</small><strong>Обильное кровотечение</strong><em>Зафиксировать частоту смены средств и самочувствие</em></span><ChevronRight /></Link>
            {lifecycle.cycleForecast && <Link href="/concerns/delay" onClick={() => void trackProductEvent("insight_check_started", "/insights")}><CalendarRange /><span><small>Около минуты</small><strong>Задержка месячных</strong><em>Проверить контекст без автоматического вывода</em></span><ChevronRight /></Link>}
          </div>
          <Link className={styles.doctorLink} href="/analytics/report"><Stethoscope /><span><strong>Подготовить отчёт для врача</strong><small>Вы сами выбираете, какие данные включить</small></span><ChevronRight /></Link>
          <Alert className={styles.disclaimer}><ShieldCheck /><AlertTitle>Важно</AlertTitle><AlertDescription>Результат проверки не является диагнозом. При резком ухудшении самочувствия обращайтесь за медицинской помощью.</AlertDescription></Alert>
        </TabsContent>
      </Tabs>
    </div>
    <AppTabBar active="insights" analyticsLabel={lifecycle.analyticsLabel} />
  </main>;
}
