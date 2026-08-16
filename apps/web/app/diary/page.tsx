"use client";

import { Dispatch, SetStateAction, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BarChart3, Baby, CalendarDays, Check, ChevronLeft, ChevronRight, CircleAlert, Droplet, FileText, GlassWater, HeartPulse, Minus, MoonStar, Pill, Plus, Save, Scale, Search, Smile, Thermometer, X } from "lucide-react";
import { AppTabBar } from "@/components/AppTabBar";
import { CycleEntry, getProfile, MiraProfile, saveEntry, saveProfile } from "@/lib/demo-session";
import { MEDICATION_EFFECT_LABELS, MEDICATION_REASON_LABELS, type MedicationEffect, type MedicationIntake, type MedicationReason } from "@/lib/domain/medication";
import { symptomGroups, SymptomIcon } from "@/lib/symptom-catalog";
import { getLifecycleExperience } from "@/lib/domain/lifecycle-experience";

type Section = "period" | "symptoms" | "mood" | "sleep" | "notes" | "digestion" | "discharge" | "energy" | "intimacy" | "medication" | "lifestyle" | "contraception" | "tests" | "feeding" | "measurements" | "menopause" | "pregnancy" | "postpartum";

const contextGroupIds = new Set(["intimacy", "lifestyle", "contraception", "tests"]);
const contextOptions = new Set(symptomGroups.filter((group) => contextGroupIds.has(group.id)).flatMap((group) => group.options));
const contraceptionMethodLabels: Record<string, string> = { pill: "Таблетки", ring: "Кольцо", patch: "Пластырь", iud: "ВМС", implant: "Имплант", injection: "Инъекция", condom: "Презерватив", other: "Другой метод" };
const contraceptionStatusLabels: Record<string, string> = { on_time: "Принято вовремя", missed: "Пропуск", changed: "Смена метода", stopped: "Отмена" };
const sexualActivityLabels: Record<string, string> = { none: "Секса не было", protected: "Секс с защитой", unprotected: "Секс без защиты" };
const sexualComfortLabels: Record<string, string> = { comfortable: "Комфортно", dryness: "Сухость", pain: "Боль во время секса", bleeding: "Кровь после секса" };
const pregnancyTestLabels: Record<string, string> = { negative: "Тест на беременность: отрицательный", positive: "Тест на беременность: положительный" };
const ovulationTestLabels: Record<string, string> = { negative: "Тест на овуляцию: отрицательный", positive: "Тест на овуляцию: положительный" };
const moodOptions: { value: CycleEntry["mood"]; label: string }[] = [
  { value: "low", label: "Тяжело" },
  { value: "calm", label: "Спокойно" },
  { value: "good", label: "Хорошо" },
];

const hotFlashTriggerOptions = ["Стресс", "Тёплая погода", "Жара в помещении", "Горячая еда", "Кофеин", "Алкоголь", "Острая еда", "Физическая нагрузка", "Не заметила триггера"];

const emptyGroupOptions = ["Всё в порядке", "Без изменений", "Выделений нет", "Секса не было", "Без тренировки", "Ничего не принимала"];
const exclusiveSets = [
  ["Секса не было", "Секс с защитой", "Секс без защиты"],
  ["Без тренировки", "Ходьба", "Растяжка", "Йога", "Тренировка", "Бег", "Плавание", "Велосипед", "Аэробика или танцы", "Командный спорт", "Высокая нагрузка"],
  ["Контрацептив вовремя", "Пропуск контрацептива"],
  ["Таблетки", "Кольцо", "Пластырь", "ВМС", "Имплант", "Инъекция", "Презерватив", "Другой метод"],
  ["Принято вовремя", "Пропуск", "Смена метода", "Отмена"],
  ["Тест на беременность: отрицательный", "Тест на беременность: положительный"],
  ["Тест на овуляцию: отрицательный", "Тест на овуляцию: положительный"],
];
const painLocationOptions = ["Низ живота", "Поясница", "С одной стороны", "Таз", "Другое"];
const painTypeOptions = ["Тянущая", "Острая", "Пульсирующая", "Спазмы", "Давящая"];
const intensityGroupIds = new Set(["symptoms", "digestion", "discharge", "energy"]);

function formatDay(value: string) {
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", weekday: "long" }).format(new Date(`${value}T12:00:00`));
}

type MeasurementKey = "waterMl" | "weightKg" | "basalTemperature";

function MeasurementChart({ entries, metric, unit }: { entries: CycleEntry[]; metric: MeasurementKey; unit: string }) {
  const points = entries.filter((entry) => typeof entry[metric] === "number").slice(-10).map((entry) => ({ date: entry.date, value: entry[metric] as number }));
  if (!points.length) return <div className="measurement-chart-empty">Пока нет сохранённых значений. Добавьте измерение и нажмите «Сохранить».</div>;
  const values = points.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = Math.max(max - min, metric === "basalTemperature" ? .2 : 1);
  const coordinates = points.map((point, index) => ({ ...point, x: points.length === 1 ? 50 : 7 + (index / (points.length - 1)) * 86, y: 82 - ((point.value - min) / spread) * 62 }));
  const path = coordinates.map((point, index) => `${index ? "L" : "M"} ${point.x} ${point.y}`).join(" ");
  const formatDate = (value: string) => new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" }).format(new Date(`${value}T12:00:00`));
  return <div className="measurement-chart" role="img" aria-label={`Диаграмма: ${points.length} сохранённых значений`}>
    <div className="measurement-chart-summary"><strong>{points.at(-1)?.value.toLocaleString("ru-RU")} {unit}</strong><span>Последнее значение · {points.length} отметок</span></div>
    <svg viewBox="0 0 100 95" preserveAspectRatio="none" aria-hidden="true"><path className="measurement-chart-grid" d="M 5 20 H 95 M 5 51 H 95 M 5 82 H 95" /><path className="measurement-chart-line" d={path} />{coordinates.map((point) => <circle key={point.date} cx={point.x} cy={point.y} r="2.4" />)}</svg>
    <div className="measurement-chart-dates"><span>{formatDate(points[0].date)}</span><span>{formatDate(points.at(-1)!.date)}</span></div>
  </div>;
}

function DiaryContent() {
  const searchParams = useSearchParams();
  const requested = searchParams.get("section") as Section | null;
  const requestedDate = searchParams.get("date");
  const [date, setDate] = useState(() => requestedDate ?? new Date().toISOString().slice(0, 10));
  const [period, setPeriod] = useState<CycleEntry["period"]>();
  const [pain, setPain] = useState(0);
  const [painLocations, setPainLocations] = useState<string[]>([]);
  const [painTypes, setPainTypes] = useState<string[]>([]);
  const [painImpact, setPainImpact] = useState<CycleEntry["painImpact"]>("none");
  const [periodClots, setPeriodClots] = useState(false);
  const [periodLeak, setPeriodLeak] = useState(false);
  const [periodNightChange, setPeriodNightChange] = useState(false);
  const [periodHourlyChange, setPeriodHourlyChange] = useState(false);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [symptomIntensity, setSymptomIntensity] = useState<Record<string, 1 | 2 | 3>>({});
  const [medicationIntakes, setMedicationIntakes] = useState<MedicationIntake[]>([]);
  const [medicationName, setMedicationName] = useState("");
  const [medicationIngredient, setMedicationIngredient] = useState("");
  const [medicationTime, setMedicationTime] = useState(() => new Date().toTimeString().slice(0, 5));
  const [medicationReason, setMedicationReason] = useState<MedicationReason>("pain");
  const [medicationPrescribed, setMedicationPrescribed] = useState(false);
  const [mood, setMood] = useState<CycleEntry["mood"]>();
  const [sleepHours, setSleepHours] = useState<number>();
  const [hotFlashCount, setHotFlashCount] = useState<number | "">("");
  const [hotFlashSeverity, setHotFlashSeverity] = useState<1 | 2 | 3>();
  const [hotFlashTriggers, setHotFlashTriggers] = useState<string[]>([]);
  const [nightSweat, setNightSweat] = useState(false);
  const [sleepQuality, setSleepQuality] = useState<1 | 2 | 3>();
  const [moodScore, setMoodScore] = useState<1 | 2 | 3 | 4 | 5>();
  const [brainFog, setBrainFog] = useState(false);
  const [therapyTaken, setTherapyTaken] = useState(false);
  const [notes, setNotes] = useState("");
  const [waterMl, setWaterMl] = useState(0);
  const [weightKg, setWeightKg] = useState<number | "">("");
  const [basalTemperature, setBasalTemperature] = useState<number | "">("");
  const [gestationalWeek, setGestationalWeek] = useState<number | "">("");
  const [systolicPressure, setSystolicPressure] = useState<number | "">("");
  const [diastolicPressure, setDiastolicPressure] = useState<number | "">("");
  const [appointmentPlanned, setAppointmentPlanned] = useState(false);
  const [weeksSinceBirth, setWeeksSinceBirth] = useState<number | "">("");
  const [feeding, setFeeding] = useState<"breastfeeding" | "pumping" | "mixed" | "formula">();
  const [recovery, setRecovery] = useState<"comfortable" | "some_discomfort" | "difficult">();
  const [openChart, setOpenChart] = useState<MeasurementKey | null>(null);
  const [saved, setSaved] = useState(false);
  const [query, setQuery] = useState("");
  const [profile, setProfile] = useState<MiraProfile | null>(null);
  const [editingCategories, setEditingCategories] = useState(false);
  const [hiddenGroups, setHiddenGroups] = useState<string[]>([]);
  const [showMoreSections, setShowMoreSections] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void getProfile({ refresh: true }).then((currentProfile) => {
      if (cancelled) return;
      const entry = currentProfile?.entries?.find((item) => item.date === date);
      setProfile(currentProfile);
      setPeriod(entry?.period); setPain(entry?.pain ?? 0); setPainLocations(entry?.painLocations ?? []); setPainTypes(entry?.painTypes ?? []); setPainImpact(entry?.painImpact ?? "none");
      setPeriodClots(Boolean(entry?.periodClots)); setPeriodLeak(Boolean(entry?.periodLeak)); setPeriodNightChange(Boolean(entry?.periodNightChange)); setPeriodHourlyChange(Boolean(entry?.periodHourlyChange));
      const structuredMarks = [
        ...(entry?.activityTypes ?? []),
        ...(contraceptionMethodLabels[entry?.contraceptionMethod ?? ""] ? [contraceptionMethodLabels[entry!.contraceptionMethod!]] : []),
        ...(contraceptionStatusLabels[entry?.contraceptionStatus ?? ""] ? [contraceptionStatusLabels[entry!.contraceptionStatus!]] : []),
        ...(pregnancyTestLabels[entry?.pregnancyTest ?? ""] ? [pregnancyTestLabels[entry!.pregnancyTest!]] : []),
        ...(ovulationTestLabels[entry?.ovulationTest ?? ""] ? [ovulationTestLabels[entry!.ovulationTest!]] : []),
        ...(sexualActivityLabels[entry?.sexualActivity ?? ""] ? [sexualActivityLabels[entry!.sexualActivity!]] : []),
        ...(sexualComfortLabels[entry?.sexualComfort ?? ""] ? [sexualComfortLabels[entry!.sexualComfort!]] : []),
      ].filter(Boolean);
      setSymptoms([...new Set([...(entry?.symptoms ?? []), ...structuredMarks])]); setSymptomIntensity(entry?.symptomIntensity ?? {});
      setMedicationIntakes(entry?.medicationIntakes ?? []);
      setMood(entry?.mood); setSleepHours(entry?.sleepHours); setNotes(entry?.notes ?? ""); setSaved(false);
      const menopause = entry?.lifecycleData?.menopause;
      setHotFlashCount(menopause?.hotFlashCount ?? ""); setHotFlashSeverity(menopause?.hotFlashSeverity); setHotFlashTriggers(menopause?.hotFlashTriggers ?? []); setNightSweat(Boolean(menopause?.nightSweat));
      setSleepQuality(menopause?.sleepQuality); setMoodScore(menopause?.moodScore); setBrainFog(Boolean(menopause?.brainFog)); setTherapyTaken(Boolean(menopause?.therapyTaken));
      setWaterMl(entry?.waterMl ?? 0); setWeightKg(entry?.weightKg ?? currentProfile?.weightKg ?? ""); setBasalTemperature(entry?.basalTemperature ?? ""); setOpenChart(null);
      const pregnancy = entry?.lifecycleData?.pregnancy;
      setGestationalWeek(pregnancy?.gestationalWeek ?? ""); setSystolicPressure(pregnancy?.systolicPressure ?? ""); setDiastolicPressure(pregnancy?.diastolicPressure ?? ""); setAppointmentPlanned(Boolean(pregnancy?.appointmentPlanned));
      const postpartum = entry?.lifecycleData?.postpartum;
      setWeeksSinceBirth(postpartum?.weeksSinceBirth ?? ""); setFeeding(postpartum?.feeding); setRecovery(postpartum?.recovery);
    }).catch(() => setProfile(null));
    return () => { cancelled = true; };
  }, [date]);

  useEffect(() => {
    if (!requested || requested === "symptoms" || !["period", "mood", "sleep", "notes", "digestion", "discharge", "energy", "intimacy", "medication", "lifestyle", "contraception", "tests", "feeding", "measurements", "menopause", "pregnancy", "postpartum"].includes(requested)) return;
    const timer = window.setTimeout(() => document.getElementById(`diary-${requested}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    return () => window.clearTimeout(timer);
  }, [requested]);

  function moveDate(days: number) {
    const next = new Date(`${date}T12:00:00`); next.setDate(next.getDate() + days);
    const today = new Date().toISOString().slice(0, 10);
    setDate(next.toISOString().slice(0, 10) > today ? today : next.toISOString().slice(0, 10));
  }

  function toggleSymptom(value: string) {
    setSymptoms((current) => {
      if (current.includes(value)) { setSymptomIntensity((levels) => { const next = { ...levels }; delete next[value]; return next; }); return current.filter((item) => item !== value); }
      const group = symptomGroups.find((item) => item.options.includes(value));
      if (!group) return [...current, value];
      const isEmptyChoice = emptyGroupOptions.includes(value);
      const conflictingEmptyChoice = group.options.find((item) => emptyGroupOptions.includes(item));
      const exclusiveSet = exclusiveSets.find((set) => set.includes(value));
      const blocked = new Set([
        ...(isEmptyChoice ? group.options : conflictingEmptyChoice ? [conflictingEmptyChoice] : []),
        ...(exclusiveSet ?? []),
      ]);
      setSymptomIntensity((levels) => Object.fromEntries(Object.entries(levels).filter(([name]) => !blocked.has(name))) as Record<string, 1 | 2 | 3>);
      return [...current.filter((item) => !blocked.has(item)), value];
    });
  }

  function toggleListValue(value: string, setter: Dispatch<SetStateAction<string[]>>) {
    setter((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  }

  function setIntensity(symptom: string, level: 1 | 2 | 3) {
    setSymptomIntensity((current) => ({ ...current, [symptom]: level }));
  }

  function addMedicationIntake() {
    const name = medicationName.trim();
    if (!name) return;
    setMedicationIntakes((current) => [...current, {
      id: `${date}-${Date.now()}`,
      name,
      activeIngredient: medicationIngredient.trim() || undefined,
      takenAt: medicationTime,
      reason: medicationReason,
      prescribedByDoctor: medicationPrescribed,
      effect: "pending",
    }]);
    setMedicationName(""); setMedicationIngredient("");
  }

  function updateMedication(id: string, update: Partial<MedicationIntake>) {
    setMedicationIntakes((current) => current.map((item) => item.id === id ? { ...item, ...update } : item));
  }

  async function save() {
    const numericWeight = weightKg === "" ? undefined : weightKg;
    const pick = <const T extends string>(mapping: Record<string, T>) => Object.entries(mapping).find(([label]) => symptoms.includes(label))?.[1];
    const activityTypes = symptomGroups.find((group) => group.id === "lifestyle")!.options.filter((item) => symptoms.includes(item));
    const generalSymptoms = symptoms.filter((item) => !contextOptions.has(item));
    const menopauseData = {
      ...(hotFlashCount !== "" ? { hotFlashCount } : {}),
      ...(hotFlashSeverity !== undefined ? { hotFlashSeverity } : {}),
      ...(hotFlashTriggers.length ? { hotFlashTriggers } : {}),
      ...(nightSweat ? { nightSweat } : {}),
      ...(sleepQuality !== undefined ? { sleepQuality } : {}),
      ...(moodScore !== undefined ? { moodScore } : {}),
      ...(brainFog ? { brainFog } : {}),
      ...(therapyTaken ? { therapyTaken } : {}),
    };
    const pregnancyData = {
      ...(gestationalWeek !== "" ? { gestationalWeek } : {}),
      ...(systolicPressure !== "" && diastolicPressure !== "" ? { systolicPressure, diastolicPressure } : {}),
      ...(appointmentPlanned ? { appointmentPlanned } : {}),
    };
    const postpartumData = {
      ...(weeksSinceBirth !== "" ? { weeksSinceBirth } : {}),
      ...(feeding !== undefined ? { feeding } : {}),
      ...(recovery !== undefined ? { recovery } : {}),
    };
    const lifecycleData = {
      ...(Object.keys(menopauseData).length ? { menopause: menopauseData } : {}),
      ...(Object.keys(pregnancyData).length ? { pregnancy: pregnancyData } : {}),
      ...(Object.keys(postpartumData).length ? { postpartum: postpartumData } : {}),
    };
    const lifecycleDataToSend = Object.keys(lifecycleData).length ? lifecycleData : undefined;
    let updated = await saveEntry({ date, period, periodClots: period ? periodClots || undefined : undefined, periodLeak: period ? periodLeak || undefined : undefined, periodNightChange: period ? periodNightChange || undefined : undefined, periodHourlyChange: period ? periodHourlyChange || undefined : undefined, pain: pain || undefined, painLocations: pain && painLocations.length ? painLocations : undefined, painTypes: pain && painTypes.length ? painTypes : undefined, painImpact: pain ? painImpact : undefined, symptoms: generalSymptoms, symptomIntensity: Object.keys(symptomIntensity).length ? symptomIntensity : undefined, medicationIntakes: medicationIntakes.length ? medicationIntakes : undefined, activityTypes, contraceptionMethod: pick({ "Таблетки": "pill", "Кольцо": "ring", "Пластырь": "patch", "ВМС": "iud", "Имплант": "implant", "Инъекция": "injection", "Презерватив": "condom", "Другой метод": "other" }) ?? null, contraceptionStatus: pick({ "Принято вовремя": "on_time", "Пропуск": "missed", "Смена метода": "changed", "Отмена": "stopped" }) ?? null, pregnancyTest: pick({ "Тест на беременность: отрицательный": "negative", "Тест на беременность: положительный": "positive" }) ?? null, ovulationTest: pick({ "Тест на овуляцию: отрицательный": "negative", "Тест на овуляцию: положительный": "positive" }) ?? null, sexualActivity: pick({ "Секса не было": "none", "Секс с защитой": "protected", "Секс без защиты": "unprotected" }) ?? null, sexualComfort: pick({ "Комфортно": "comfortable", "Сухость": "dryness", "Боль во время секса": "pain", "Кровь после секса": "bleeding" }) ?? null, mood, sleepHours, waterMl: waterMl || undefined, weightKg: numericWeight, basalTemperature: basalTemperature === "" ? undefined : basalTemperature, notes: notes.trim() || undefined, lifecycleData: lifecycleDataToSend }, { replace: true });
    if (numericWeight) updated = await saveProfile({ weightKg: numericWeight });
    setProfile(updated);
    setSaved(true); window.setTimeout(() => setSaved(false), 2400);
  }

  const normalizedQuery = query.trim().toLowerCase();
  const matches = (value: string) => !normalizedQuery || value.toLowerCase().includes(normalizedQuery);
  const symptomsMode = requested === "symptoms";
  const intimacyMode = requested === "intimacy";
  const lifecycle = getLifecycleExperience(profile?.lifecycle?.active).forDiary();
  const allows = (section: Section | "measurements") => lifecycle.allowsSection(section);
  const visibleMedicationReasons = (Object.entries(MEDICATION_REASON_LABELS) as [MedicationReason, string][]).filter(([reason]) => {
    return lifecycle.allowsMedicationReason(reason);
  });
  const modeSymptomGroups = symptomGroups.map((group) => ({ ...group, options: lifecycle.filterOptions(group.id as Section, group.options) }));
  const visibleSymptomGroups = modeSymptomGroups.map((group) => ({ ...group, options: group.options.filter(matches) })).filter((group) => allows(group.id as Section) && !hiddenGroups.includes(group.id) && (!normalizedQuery || matches(group.title) || group.options.length > 0));
  const primaryGroupIds = new Set(["symptoms", "digestion", "discharge", "energy"]);
  const primarySymptomGroups = visibleSymptomGroups.filter((group) => primaryGroupIds.has(group.id));
  const additionalSymptomGroups = visibleSymptomGroups.filter((group) => !primaryGroupIds.has(group.id));
  const requestOpensAdditionalSections = Boolean(requested && !["period", "symptoms", "mood", "digestion", "discharge", "energy"].includes(requested));
  const showAdditionalSections = showMoreSections || Boolean(normalizedQuery) || requestOpensAdditionalSections;
  const visibleTrackingOptionCount = modeSymptomGroups.filter((group) => allows(group.id as Section)).reduce((sum, group) => sum + group.options.length, 0);
  const selectedMood = moodOptions.find((item) => item.value === mood);
  const hasSelection = Boolean(period || pain || symptoms.length || medicationIntakes.length || mood || notes.trim());
  const todayKey = new Date().toISOString().slice(0, 10);
  const cycleDay = profile?.lastPeriod ? Math.max(1, Math.floor((new Date(`${date}T12:00:00`).getTime() - new Date(`${profile.lastPeriod}T12:00:00`).getTime()) / 86400000) + 1) : 1;
  const waterTarget = weightKg === "" ? 1800 : Math.min(4500, Math.max(1200, Math.round((weightKg * 30) / 300) * 300));
  const waterProgress = Math.min(100, Math.round((waterMl / waterTarget) * 100));
  const quickFeelingLabels = lifecycle.quickFeelings;
  const quickFeelings = quickFeelingLabels.map((label) => ({ label, selected: symptoms.includes(label), action: () => toggleSymptom(label) }));

  function dateNavigator(compact: boolean) {
    return <section className={`diary-date ${compact ? "symptom-date-header" : ""}`}><button type="button" aria-label="Предыдущий день" onClick={() => moveDate(-1)}><ChevronLeft /></button><label>{!compact && <CalendarDays />}<span>{compact && date === todayKey ? "Сегодня" : formatDay(date)}</span>{compact && <small>{lifecycle.cycleForecast ? `${cycleDay}-й день цикла` : lifecycle.label}</small>}<input type="date" value={date} max={todayKey} onChange={(event) => setDate(event.target.value)} /></label><button type="button" aria-label="Следующий день" disabled={date === todayKey} onClick={() => moveDate(1)}><ChevronRight /></button></section>;
  }

  if (intimacyMode) {
    const intimacyOptions = symptomGroups.find((group) => group.id === "intimacy")!.options;
    const intimacyIcons: Record<string, string> = { "Секса не было": "⊘", "Секс с защитой": "🔒", "Секс без защиты": "♡", "Комфортно": "○", "Сухость": "◌", "Боль во время секса": "!", "Кровь после секса": "•" };
    return <main className="diary-page intimacy-entry-page"><div className="diary-shell"><header className="intimacy-reference-top"><button type="button" aria-label="Закрыть" onClick={() => { window.location.href = "/today"; }}><X /></button><label><strong>{date === todayKey ? "Сегодня" : formatDay(date)}</strong><span>{lifecycle.cycleForecast ? `${cycleDay}-й день цикла` : lifecycle.label}</span><input type="date" value={date} max={todayKey} onChange={(event) => setDate(event.target.value)} /></label><i /></header><section className="intimacy-reference-card"><h1>Интимная жизнь и комфорт</h1><div className="intimacy-reference-options">{intimacyOptions.map((item) => <button className={symptoms.includes(item) ? "selected" : ""} type="button" onClick={() => toggleSymptom(item)} key={item}><i>{intimacyIcons[item]}</i><span>{item}</span></button>)}</div><div className="intimacy-reference-save"><small>{saved ? <><Check /> Сохранено</> : "Данные останутся только в вашем дневнике"}</small><button type="button" onClick={save}><Save /> Сохранить</button></div></section></div><AppTabBar active="diary" /></main>;
  }

  return (
    <main className={`diary-page diary-tracker-page ${symptomsMode ? "symptom-entry-page" : ""}`}>
      <div className="diary-shell">
        {dateNavigator(true)}
        <label className="state-search"><Search /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти состояние или симптом" /></label>
        <section className="feeling-today-card"><h2>Как вы себя чувствуете сегодня?</h2><p>Частые отметки — можно выбрать несколько</p><div>{quickFeelings.map((item) => <button className={item.selected ? "selected" : ""} type="button" onClick={item.action} key={item.label}><span><SymptomIcon label={item.label} /></span><strong>{item.label}</strong></button>)}</div></section>
        {hasSelection && <section className="daily-summary has-selection"><div className="summary-heading"><div><small>Выбрано сегодня</small><h2>Ваши отметки</h2></div><span>{[period, pain > 0, ...symptoms, ...medicationIntakes, mood, notes.trim()].filter(Boolean).length}</span></div><div className="summary-chips">{selectedMood && <span className="summary-chip mood"><i><SymptomIcon label={selectedMood.label} /></i>{selectedMood.label}</span>}{period && <span className="summary-chip period"><Droplet />{period === "spotting" ? "Мажущие" : period === "light" ? "Слабые" : period === "medium" ? "Средние" : "Обильные"}</span>}{medicationIntakes.length > 0 && <span className="summary-chip medication"><Pill />{medicationIntakes.length} приём</span>}{symptoms.slice(0, 4).map((item) => <span className="summary-chip symptom" key={item}><SymptomIcon label={item} />{item}</span>)}{symptoms.length > 4 && <span className="summary-chip more">+{symptoms.length - 4}</span>}</div></section>}
        <div className="state-category-heading symptom-category-heading"><div><h2>Категории</h2><small>{visibleTrackingOptionCount} вариантов отметок · {lifecycle.label}</small></div><button type="button" onClick={() => setEditingCategories((value) => !value)}>{editingCategories ? "Готово" : "Настроить"}</button></div>
        {editingCategories && <div className="category-editor">{modeSymptomGroups.filter((group) => allows(group.id as Section) && group.options.length > 0).map((group) => <button className={hiddenGroups.includes(group.id) ? "" : "selected"} type="button" onClick={() => setHiddenGroups((current) => current.includes(group.id) ? current.filter((id) => id !== group.id) : [...current, group.id])} key={group.id}><Check />{group.title}</button>)}</div>}
        {allows("period") && !symptomsMode && (matches("месячные") || matches("боль") || matches("интенсивность")) && <section className="state-card state-period period-p0-card" id="diary-period">
          <div className="state-card-title"><span><Droplet /></span><div><h2>Месячные и боль</h2><p>Фактическая запись за выбранный день</p></div></div>
          <h3>Интенсивность выделений</h3><div className="state-chips flow-chips"><button className={period === undefined ? "selected" : ""} type="button" onClick={() => setPeriod(undefined)}><i><X /></i>Нет</button><button className={period === "spotting" ? "selected" : ""} type="button" onClick={() => setPeriod("spotting")}><i><Droplet /></i>Мажущие</button><button className={period === "light" ? "selected" : ""} type="button" onClick={() => setPeriod("light")}><i><Droplet /></i>Слабые</button><button className={period === "medium" ? "selected" : ""} type="button" onClick={() => setPeriod("medium")}><i><Droplet /></i>Средние</button><button className={period === "heavy" ? "selected" : ""} type="button" onClick={() => setPeriod("heavy")}><i><Droplet /></i>Обильные</button></div>
          {period && <><h3>Дополнительные признаки</h3><div className="p0-toggle-grid"><button className={periodClots ? "selected" : ""} type="button" onClick={() => setPeriodClots((value) => !value)}><Check />Сгустки</button><button className={periodLeak ? "selected" : ""} type="button" onClick={() => setPeriodLeak((value) => !value)}><Check />Протекание</button><button className={periodNightChange ? "selected" : ""} type="button" onClick={() => setPeriodNightChange((value) => !value)}><Check />Смена средства ночью</button><button className={periodHourlyChange ? "selected" : ""} type="button" onClick={() => setPeriodHourlyChange((value) => !value)}><Check />Смена каждый час несколько часов</button></div></>}
          <div className="state-slider-heading"><h3>Интенсивность боли</h3><strong>{pain === 0 ? "Нет" : `${pain} из 10`}</strong></div><input className="pain-range" type="range" min="0" max="10" value={pain} onInput={(event) => setPain(Number(event.currentTarget.value))} onChange={(event) => setPain(Number(event.target.value))} /><div className="range-labels"><span>Нет</span><span>Очень сильная</span></div>
          {pain > 0 && <div className="pain-details"><h3>Где болит?</h3><div className="p0-choice-row">{painLocationOptions.map((item) => <button className={painLocations.includes(item) ? "selected" : ""} type="button" onClick={() => toggleListValue(item, setPainLocations)} key={item}>{item}</button>)}</div><h3>Какая боль?</h3><div className="p0-choice-row">{painTypeOptions.map((item) => <button className={painTypes.includes(item) ? "selected" : ""} type="button" onClick={() => toggleListValue(item, setPainTypes)} key={item}>{item}</button>)}</div><h3>Как повлияла на день?</h3><div className="pain-impact"><button className={painImpact === "none" ? "selected" : ""} type="button" onClick={() => setPainImpact("none")}>Не мешала</button><button className={painImpact === "some" ? "selected" : ""} type="button" onClick={() => setPainImpact("some")}>Было сложнее</button><button className={painImpact === "strong" ? "selected" : ""} type="button" onClick={() => setPainImpact("strong")}>Помешала делам</button></div></div>}
          {(periodHourlyChange || pain >= 7 || painImpact === "strong") && <aside className="p0-attention"><CircleAlert /><div><strong>Эту запись стоит обсудить со специалистом</strong><p>{periodHourlyChange ? "Вы отметили необходимость менять средство каждый час несколько часов подряд. " : ""}{pain >= 7 || painImpact === "strong" ? "Сильная боль или боль, мешающая обычным делам, заслуживает медицинской оценки. " : ""}Mira показывает факт из вашей записи и не определяет причину.</p></div></aside>}
        </section>}
        {allows("menopause") && <section className="state-card state-menopause" id="diary-menopause">
          <div className="state-card-title"><span><Thermometer /></span><div><h2>Приливы и менопауза</h2><p>Короткая запись за выбранный день</p></div></div>
          <div className="state-slider-heading"><h3>Приливов сегодня</h3><strong>{hotFlashCount === "" ? "—" : `${hotFlashCount} ${hotFlashCount === 1 ? "раз" : hotFlashCount >= 2 && hotFlashCount <= 4 ? "раза" : "раз"}`}</strong></div>
          <div className="compact-sleep"><button type="button" aria-label="Убавить количество приливов" onClick={() => setHotFlashCount(Math.max(0, (hotFlashCount === "" ? 0 : hotFlashCount) - 1))}>−</button><strong>{hotFlashCount === "" ? "—" : hotFlashCount}</strong><button type="button" aria-label="Добавить прилив" onClick={() => setHotFlashCount(Math.min(50, (hotFlashCount === "" ? 0 : hotFlashCount) + 1))}>+</button></div>
          {hotFlashCount !== "" && <><h3>Обычная интенсивность</h3><div className="p0-choice-row">{[1, 2, 3].map((level) => <button className={hotFlashSeverity === level ? "selected" : ""} type="button" onClick={() => setHotFlashSeverity(level as 1 | 2 | 3)} key={level}>{level === 1 ? "Лёгкие" : level === 2 ? "Умеренные" : "Сильные"}</button>)}</div></>}
          {hotFlashCount !== "" && <><h3>Что могло вызвать приливы</h3><div className="p0-choice-row">{[...hotFlashTriggerOptions].map((option) => <button className={hotFlashTriggers.includes(option) ? "selected" : ""} type="button" onClick={() => setHotFlashTriggers((value) => value.includes(option) ? value.filter((item) => item !== option) : [...value, option])} key={option}>{option}</button>)}</div></>}
          <div className="p0-toggle-grid">
            <button className={nightSweat ? "selected" : ""} type="button" onClick={() => setNightSweat((value) => !value)}><Check />Ночная потливость</button>
            <button className={brainFog ? "selected" : ""} type="button" onClick={() => setBrainFog((value) => !value)}><Check />Туман в голове</button>
            <button className={therapyTaken ? "selected" : ""} type="button" onClick={() => setTherapyTaken((value) => !value)}><Check />Терапия принята</button>
          </div>
          <h3>Качество сна</h3><div className="p0-choice-row">{[1, 2, 3].map((level) => <button className={sleepQuality === level ? "selected" : ""} type="button" onClick={() => setSleepQuality(level as 1 | 2 | 3)} key={level}>{level === 1 ? "Плохой" : level === 2 ? "Средний" : "Хороший"}</button>)}</div>
          <h3>Настроение</h3><div className="p0-choice-row">{[1, 2, 3, 4, 5].map((score) => <button className={moodScore === score ? "selected" : ""} type="button" aria-label={`Настроение ${score} из 5`} onClick={() => setMoodScore(score as 1 | 2 | 3 | 4 | 5)} key={score}>{score}</button>)}</div>
        </section>}
        {allows("pregnancy") && <section className="state-card state-pregnancy" id="diary-pregnancy">
          <div className="state-card-title"><span><HeartPulse /></span><div><h2>Беременность</h2><p>Факты, которые полезно обсудить на приёме</p></div></div>
          <div className="state-slider-heading"><h3>Срок беременности</h3><strong>{gestationalWeek === "" ? "—" : `${gestationalWeek} нед.`}</strong></div>
          <div className="compact-sleep"><button type="button" aria-label="Уменьшить срок" onClick={() => setGestationalWeek(Math.max(1, (gestationalWeek === "" ? 1 : gestationalWeek) - 1))}>−</button><strong>{gestationalWeek === "" ? "—" : gestationalWeek}</strong><button type="button" aria-label="Увеличить срок" onClick={() => setGestationalWeek(Math.min(45, (gestationalWeek === "" ? 1 : gestationalWeek) + 1))}>+</button></div>
          <div className="state-slider-heading"><h3>Давление</h3></div>
          <div className="pressure-fields"><label><span>Систолическое</span><input inputMode="numeric" type="number" min="60" max="240" value={systolicPressure} placeholder="120" onChange={(event) => setSystolicPressure(event.target.value === "" ? "" : Number(event.target.value))} /></label><span className="pressure-separator">/</span><label><span>Диастолическое</span><input inputMode="numeric" type="number" min="40" max="160" value={diastolicPressure} placeholder="80" onChange={(event) => setDiastolicPressure(event.target.value === "" ? "" : Number(event.target.value))} /></label></div>
          <div className="p0-toggle-grid"><button className={appointmentPlanned ? "selected" : ""} type="button" onClick={() => setAppointmentPlanned((value) => !value)}><Check />Визит к врачу запланирован</button></div>
        </section>}
        {allows("postpartum") && <section className="state-card state-postpartum" id="diary-postpartum">
          <div className="state-card-title"><span><Baby /></span><div><h2>После родов</h2><p>Восстановление и способ кормления</p></div></div>
          <div className="state-slider-heading"><h3>Недель после родов</h3><strong>{weeksSinceBirth === "" ? "—" : `${weeksSinceBirth} нед.`}</strong></div>
          <div className="compact-sleep"><button type="button" aria-label="Уменьшить количество недель" onClick={() => setWeeksSinceBirth(Math.max(0, (weeksSinceBirth === "" ? 0 : weeksSinceBirth) - 1))}>−</button><strong>{weeksSinceBirth === "" ? "—" : weeksSinceBirth}</strong><button type="button" aria-label="Увеличить количество недель" onClick={() => setWeeksSinceBirth(Math.min(52, (weeksSinceBirth === "" ? 0 : weeksSinceBirth) + 1))}>+</button></div>
          <h3>Способ кормления</h3><div className="p0-choice-row">{[["breastfeeding", "Грудное"], ["pumping", "Сцеживание"], ["mixed", "Смешанное"], ["formula", "Смесь"]].map(([value, label]) => <button className={feeding === value ? "selected" : ""} type="button" onClick={() => setFeeding(value as "breastfeeding" | "pumping" | "mixed" | "formula")} key={value}>{label}</button>)}</div>
          <h3>Восстановление</h3><div className="p0-choice-row">{[["comfortable", "Комфортно"], ["some_discomfort", "Есть трудности"], ["difficult", "Тяжело"]].map(([value, label]) => <button className={recovery === value ? "selected" : ""} type="button" onClick={() => setRecovery(value as "comfortable" | "some_discomfort" | "difficult")} key={value}>{label}</button>)}</div>
        </section>}
        {allows("mood") && (matches("настроение") || matches("тяжело") || matches("спокойно") || matches("хорошо")) && <section className="state-card state-mood" id="diary-mood"><div className="state-card-title"><span><Smile /></span><div><h2>Настроение</h2><p>Как вы ощущали себя большую часть дня?</p></div></div><div className="state-chips mood-chips">{moodOptions.map((item) => <button className={mood === item.value ? "selected" : ""} type="button" onClick={() => setMood(item.value)} key={item.value}><i><SymptomIcon label={item.label} /></i>{item.label}</button>)}</div></section>}
        {[...primarySymptomGroups, ...(showAdditionalSections ? additionalSymptomGroups : [])].map((group) => { const Icon = group.icon; const options = normalizedQuery && matches(group.title) ? modeSymptomGroups.find((item) => item.id === group.id)!.options : group.options; const selectedInGroup = group.options.filter((item) => symptoms.includes(item) && !emptyGroupOptions.includes(item)); return <section className={`state-card state-group ${group.tone}`} id={group.id === "symptoms" ? "diary-symptoms" : `diary-${group.id}`} key={group.id}><div className="state-card-title"><span><Icon /></span><div><h2>{group.title}</h2><p>{group.description}</p></div></div><div className="state-chips grouped-chips">{options.map((item) => <button className={symptoms.includes(item) ? "selected" : ""} type="button" onClick={() => toggleSymptom(item)} key={item}><i><SymptomIcon label={item} /></i>{item}</button>)}</div>{intensityGroupIds.has(group.id) && selectedInGroup.length > 0 && <div className="symptom-intensity-list"><h3>Интенсивность <small>необязательно</small></h3>{selectedInGroup.map((item) => <div key={item}><span>{item}</span><div>{([1, 2, 3] as const).map((level) => <button className={symptomIntensity[item] === level ? "selected" : ""} type="button" aria-label={`${item}: ${level === 1 ? "слабо" : level === 2 ? "средне" : "сильно"}`} onClick={() => setIntensity(item, level)} key={level}>{level === 1 ? "Слабо" : level === 2 ? "Средне" : "Сильно"}</button>)}</div></div>)}</div>}</section>; })}
        {additionalSymptomGroups.length > 0 && !normalizedQuery && <button className="diary-more-sections" type="button" aria-expanded={showMoreSections} onClick={() => setShowMoreSections((value) => !value)}>{showMoreSections ? "Скрыть дополнительные отметки" : `Ещё отметки · ${additionalSymptomGroups.length} категории`}<ChevronRight /></button>}
        {allows("medication") && (matches("лекарства") || matches("препарат") || matches("таблетка")) && <section className="state-card medication-log-card" id="diary-medication">
          <div className="state-card-title"><span><Pill /></span><div><h2>Лекарства</h2><p>Фиксируем только то, что вы уже решили принять или что назначил врач</p></div></div>
          <div className="medication-form-grid">
            <label><span>Название *</span><input value={medicationName} maxLength={120} placeholder="Как на упаковке" onChange={(event) => setMedicationName(event.target.value)} /></label>
            <label><span>Действующее вещество</span><input value={medicationIngredient} maxLength={120} placeholder="Если известно" onChange={(event) => setMedicationIngredient(event.target.value)} /></label>
            <label><span>Время</span><input type="time" value={medicationTime} onChange={(event) => setMedicationTime(event.target.value)} /></label>
            <label><span>Причина</span><select value={visibleMedicationReasons.some(([value]) => value === medicationReason) ? medicationReason : "other"} onChange={(event) => setMedicationReason(event.target.value as MedicationReason)}>{visibleMedicationReasons.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
          </div>
          <label className="medication-prescribed"><input type="checkbox" checked={medicationPrescribed} onChange={(event) => setMedicationPrescribed(event.target.checked)} /><span>Назначено врачом</span></label>
          <button className="medication-add" type="button" disabled={!medicationName.trim()} onClick={addMedicationIntake}><Plus />Добавить приём</button>
          {medicationIntakes.length > 0 && <div className="medication-intake-list">{medicationIntakes.map((intake) => <article key={intake.id}>
            <header><div><strong>{intake.name}</strong><span>{intake.takenAt}{intake.dose ? ` · ${intake.dose}` : ""} · {MEDICATION_REASON_LABELS[intake.reason]}</span></div><button type="button" aria-label={`Удалить ${intake.name}`} onClick={() => setMedicationIntakes((current) => current.filter((item) => item.id !== intake.id))}><X /></button></header>
            <label><span>Как изменилось состояние?</span><select value={intake.effect} onChange={(event) => updateMedication(intake.id, { effect: event.target.value as MedicationEffect })}>{Object.entries(MEDICATION_EFFECT_LABELS).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
            <label><span>Побочные эффекты</span><input value={intake.sideEffects ?? ""} maxLength={500} placeholder="Необязательно" onChange={(event) => updateMedication(intake.id, { sideEffects: event.target.value || undefined })} /></label>
          </article>)}</div>}
        </section>}
        {allows("sleep") && (matches("сон") || matches("часы")) && <section className="state-card state-sleep" id="diary-sleep"><div className="state-card-title"><span><MoonStar /></span><div><h2>Сон</h2><p>Примерная продолжительность сна</p></div></div><div className="compact-sleep"><button type="button" onClick={() => setSleepHours(Math.max(3, (sleepHours ?? 8) - .5))}>−</button><strong>{sleepHours ?? "—"}<small> часов</small></strong><button type="button" onClick={() => setSleepHours(Math.min(12, (sleepHours ?? 8) + .5))}>+</button></div>{sleepHours !== undefined && <button className="track-clear-value" type="button" onClick={() => setSleepHours(undefined)}>Не сохранять сон</button>}</section>}
        {allows("measurements") && <section className="measurements-section" id="diary-measurements" aria-labelledby="measurements-title">
          <div className="measurements-heading"><div><h2 id="measurements-title">Измерения</h2><p>{lifecycle.basalTemperature ? "Вода, вес и базальная температура" : "Вода и вес"}</p></div><BarChart3 /></div>
          <article className="measurement-card water-card">
            <div className="measurement-card-title"><span><GlassWater /></span><div><h3>Вода</h3><p>Ориентир по вашему весу</p></div></div>
            <div className="water-control"><button type="button" aria-label="Убавить 300 мл" onClick={() => setWaterMl((value) => Math.max(0, value - 300))}><Minus /></button><strong>{(waterMl / 1000).toLocaleString("ru-RU", { maximumFractionDigits: 1 })}<small> / {(waterTarget / 1000).toLocaleString("ru-RU", { maximumFractionDigits: 1 })} л</small></strong><button type="button" aria-label="Добавить 300 мл" onClick={() => setWaterMl((value) => Math.min(6000, value + 300))}><Plus /></button></div>
            <div className="water-progress" aria-label={`Выполнено ${waterProgress}%`}><span style={{ width: `${waterProgress}%` }} /></div><small className="measurement-note">Шаг 300 мл · ориентировочная цель 30 мл/кг</small>
            <button className="measurement-chart-button" type="button" onClick={() => setOpenChart(openChart === "waterMl" ? null : "waterMl")}><BarChart3 />{openChart === "waterMl" ? "Скрыть диаграмму" : "Показать диаграмму"}</button>
            {openChart === "waterMl" && <MeasurementChart entries={profile?.entries ?? []} metric="waterMl" unit="мл" />}
          </article>
          <article className="measurement-card">
            <div className="measurement-card-title"><span className="weight"><Scale /></span><div><h3>Вес</h3><p>Укажите актуальное значение</p></div></div>
            <label className="measurement-input"><input aria-label="Вес в килограммах" type="number" inputMode="decimal" min="30" max="250" step="0.1" value={weightKg} placeholder="Например, 60" onChange={(event) => setWeightKg(event.target.value === "" ? "" : Number(event.target.value))} /><span>кг</span></label>
            <button className="measurement-chart-button" type="button" onClick={() => setOpenChart(openChart === "weightKg" ? null : "weightKg")}><BarChart3 />{openChart === "weightKg" ? "Скрыть диаграмму" : "Показать диаграмму"}</button>
            {openChart === "weightKg" && <MeasurementChart entries={profile?.entries ?? []} metric="weightKg" unit="кг" />}
          </article>
          {lifecycle.basalTemperature && <article className="measurement-card">
            <div className="measurement-card-title"><span className="temperature"><Thermometer /></span><div><h3>Базальная температура</h3><p>После пробуждения, до подъёма</p></div></div>
            <label className="measurement-input"><input aria-label="Базальная температура" type="number" inputMode="decimal" min="34" max="42" step="0.01" value={basalTemperature} placeholder="Например, 36,55" onChange={(event) => setBasalTemperature(event.target.value === "" ? "" : Number(event.target.value))} /><span>°C</span></label>
            <button className="measurement-chart-button" type="button" onClick={() => setOpenChart(openChart === "basalTemperature" ? null : "basalTemperature")}><BarChart3 />{openChart === "basalTemperature" ? "Скрыть диаграмму" : "Показать диаграмму"}</button>
            {openChart === "basalTemperature" && <MeasurementChart entries={profile?.entries ?? []} metric="basalTemperature" unit="°C" />}
          </article>}
        </section>}
        {allows("notes") && (matches("заметка") || matches("текст")) && <section className="state-card state-notes" id="diary-notes"><div className="state-card-title"><span><FileText /></span><div><h2>Личная заметка</h2><p>Не попадёт в отчёт врачу без вашего выбора</p></div></div><textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={500} placeholder="Что ещё важно запомнить об этом дне?" /><small className="note-count">{notes.length}/500</small></section>}
        <div className="diary-save-row"><p>{saved ? <><Check /> Запись сохранена и будет использована в истории и аналитике</> : "Изменения сохранятся для выбранной даты"}</p><button className="button" type="button" onClick={save}><Save /> Сохранить</button></div>
      </div>
      <AppTabBar active="diary" />
    </main>
  );
}

export default function DiaryPage() {
  return <Suspense fallback={<main className="diary-page" />}><DiaryContent /></Suspense>;
}
