"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, LoaderCircle, MoonStar, Sparkles } from "lucide-react";
import { getProfile, saveProfile, setLifecycleContext, trackProductEvent } from "@/lib/demo-session";
import { journeyIsAvailableForBase, lifecycleBaseStages, resolveLifecycleMode, type LifecycleBaseStage, type LifecycleJourney, type LifecycleMode } from "@/lib/domain/lifecycle-mode";
import { getLifecycleExperience } from "@/lib/domain/lifecycle-experience";
import { careProgramCopy, getDefaultGoalForMode, getGoalsForMode, getProgramsForMode, lifecycleGoalCopy, normalizeGoalForMode, normalizeProgramsForMode, type CareProgram, type LifecycleGoal } from "@/lib/domain/lifecycle-personalization";

const TOTAL_STEPS = 3;

const baseStageCopy: Record<LifecycleBaseStage, { label: string; description: string }> = {
  adolescent: { label: "Циклы только начались", description: "Простой дневник и понятные объяснения без взрослых разделов." },
  cycle: { label: "Циклы продолжаются", description: "Месячные, симптомы, ПМС и личные закономерности." },
  perimenopause: { label: "Цикл заметно меняется", description: "Изменения кровотечений, приливы, сон и настроение." },
  menopause_postmenopause: { label: "Месячных уже нет", description: "Самочувствие, сон, интимное здоровье и назначенная терапия." },
};

const journeyCopy: Record<LifecycleJourney, { label: string; description: string }> = {
  trying_to_conceive: { label: "Планирую беременность", description: "Добавить тесты, температуру и наблюдения за фертильностью." },
  pregnancy: { label: "Беременна", description: "Переключить Mira на самочувствие, лекарства и вопросы врачу." },
  postpartum: { label: "Недавно родила", description: "Добавить восстановление, настроение, сон и кормление." },
};

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [lastPeriod, setLastPeriod] = useState("");
  const [dateUnknown, setDateUnknown] = useState(false);
  const [periodLength, setPeriodLength] = useState(5);
  const [cyclePattern, setCyclePattern] = useState<"regular" | "irregular" | "unknown">("regular");
  const [baseStage, setBaseStage] = useState<LifecycleBaseStage>("cycle");
  const [stageUnknown, setStageUnknown] = useState(false);
  const [journey, setJourney] = useState<LifecycleJourney | undefined>();
  const [goal, setGoal] = useState<LifecycleGoal>("understand_cycle");
  const [selectedPrograms, setSelectedPrograms] = useState<CareProgram[]>([]);
  const [pregnancyWeek, setPregnancyWeek] = useState("");
  const [postpartumStart, setPostpartumStart] = useState("");
  const [trackBleeding, setTrackBleeding] = useState(true);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    void getProfile({ refresh: true }).then((profile) => {
      // Telegram profiles intentionally have no email. Authentication has
      // already been verified server-side, so a profile is enough to onboard.
      if (!profile) return router.replace("/register");
      setLastPeriod(profile.lastPeriod ?? "");
      setDateUnknown((profile.onboardingStep ?? 1) >= 3 && !profile.lastPeriod);
      setPeriodLength(profile.periodLength ?? 5);
      setCyclePattern(profile.cyclePattern ?? "regular");
      const active = profile.lifecycle?.active;
      const storedBase = active?.baseKind ?? (active?.kind && lifecycleBaseStages.includes(active.kind as LifecycleBaseStage) ? active.kind as LifecycleBaseStage : "cycle");
      const storedJourney = active?.journeyKind ?? (active?.kind && ["trying_to_conceive", "pregnancy", "postpartum"].includes(active.kind) ? active.kind as LifecycleJourney : undefined);
      const mode = resolveLifecycleMode({ baseKind: storedBase, journeyKind: storedJourney });
      setBaseStage(storedBase);
      setJourney(storedJourney);
      setGoal(normalizeGoalForMode(mode, profile.goal));
      setSelectedPrograms(normalizeProgramsForMode(mode, profile.carePrograms));
      setStep(Math.min(TOTAL_STEPS, Math.max(1, profile.onboardingStep ?? 1)));
      setIsLoading(false);
      if ((profile.onboardingStep ?? 1) === 1) void trackProductEvent("onboarding_started", "/onboarding");
    }).catch(() => router.replace("/login"));
  }, [router]);

  async function next(event: FormEvent) {
    event.preventDefault();
    setError("");
    const lifecycleMode = resolveLifecycleMode({ baseKind: baseStage, journeyKind: journey });
    if (step === 3 && getLifecycleExperience({ kind: lifecycleMode }).forOnboarding().requiresCycleSetup && !lastPeriod && !dateUnknown) return setError("Выберите дату или нажмите «Не помню точно»");

    setIsSaving(true);
    try {
      if (step === 1) {
        void trackProductEvent("lifecycle_base_selected", "/onboarding");
        await saveProfile({ onboardingStep: 2 });
        void trackProductEvent("onboarding_step_completed", "/onboarding");
        setStep(2);
      } else if (step === 2) {
        void trackProductEvent("lifecycle_journey_selected", "/onboarding");
        await setLifecycleContext({ baseKind: baseStage, journeyKind: journey }, "onboarding", {
          stageUncertain: stageUnknown,
          ...(pregnancyWeek ? { pregnancyWeek: Number(pregnancyWeek) } : {}),
          ...(postpartumStart ? { postpartumStart } : {}),
          ...(baseStage === "perimenopause" ? { trackBleeding } : {}),
        });
        await saveProfile({ onboardingStep: 3 });
        void trackProductEvent("onboarding_step_completed", "/onboarding");
        setStep(3);
      } else {
        await saveProfile({
          onboardingComplete: true,
          onboardingStep: TOTAL_STEPS,
          goal,
          carePrograms: selectedPrograms,
          ...(getLifecycleExperience({ kind: lifecycleMode }).forOnboarding().requiresCycleSetup ? {
            ...(dateUnknown ? { lastPeriod: undefined } : { lastPeriod }),
            cyclePattern,
            periodLength,
          } : {}),
        });
        void trackProductEvent("onboarding_completed", "/onboarding");
        router.push("/today");
      }
    } catch {
      setError("Не удалось сохранить данные. Проверьте соединение и повторите попытку.");
    } finally {
      setIsSaving(false);
    }
  }

  function chooseBaseStage(value: LifecycleBaseStage, uncertain = false) {
    setBaseStage(value);
    setStageUnknown(uncertain);
    const nextJourney = journey && journeyIsAvailableForBase(value, journey) ? journey : undefined;
    setJourney(nextJourney);
    const mode = resolveLifecycleMode({ baseKind: value, journeyKind: nextJourney });
    setGoal(getDefaultGoalForMode(mode));
    setSelectedPrograms((current) => normalizeProgramsForMode(mode, current));
  }

  function chooseJourney(value?: LifecycleJourney) {
    setJourney(value);
    const mode = resolveLifecycleMode({ baseKind: baseStage, journeyKind: value });
    setGoal(getDefaultGoalForMode(mode));
    setSelectedPrograms((current) => normalizeProgramsForMode(mode, current));
  }

  function toggleProgram(program: CareProgram) {
    setSelectedPrograms((current) => current.includes(program) ? current.filter((item) => item !== program) : [...current, program]);
  }

  async function goBack() {
    const previous = Math.max(1, step - 1);
    setError("");
    setStep(previous);
    try { await saveProfile({ onboardingStep: previous }); } catch { /* текущий экран всё равно доступен */ }
  }

  if (isLoading) return <main className="onboarding-page onboarding-loading"><LoaderCircle /><p>Загружаем…</p></main>;

  const lifecycleMode: LifecycleMode = resolveLifecycleMode({ baseKind: baseStage, journeyKind: journey });

  return (
    <main className="onboarding-page onboarding-minimal">
      <header className="onboarding-header"><Link className="logo" href="/"><span className="logo-mark"><MoonStar /></span><span>Mira</span></Link><span className="step-count">{step} из {TOTAL_STEPS}</span></header>
      <div className="onboarding-progress" aria-label={`Шаг ${step} из ${TOTAL_STEPS}`}><span style={{ width: `${step / TOTAL_STEPS * 100}%` }} /></div>

      <section className="onboarding-card">
        <form onSubmit={next}>
          {step === 1 && <div className="onboarding-step onboarding-welcome">
            <span className="welcome-orb"><Sparkles /></span>
            <small>Добро пожаловать в Mira</small>
            <h1>Что происходит с циклом?</h1>
            <p>Выберите наиболее близкий вариант. Возраст ничего не переключит автоматически, а выбор можно изменить позже.</p>
            <div className="goal-list">{lifecycleBaseStages.map((item) => <button className={!stageUnknown && baseStage === item ? "selected" : ""} type="button" onClick={() => chooseBaseStage(item)} key={item}><span className="goal-radio"><i /></span><span><strong>{baseStageCopy[item].label}</strong><small>{baseStageCopy[item].description}</small></span></button>)}</div>
            <button className={`onboarding-unsure ${stageUnknown ? "selected" : ""}`} type="button" onClick={() => chooseBaseStage("cycle", true)}>Не уверена — помогите выбрать позже</button>
          </div>}

          {step === 2 && <div className="onboarding-step onboarding-journey-step">
            <span className="step-icon"><Sparkles /></span>
            <h1>Есть ли особый сценарий?</h1>
            <p>Это временная настройка поверх выбранного этапа. После завершения Mira вернётся к вашему обычному режиму.</p>
            <div className="goal-list">
              <button className={!journey ? "selected" : ""} type="button" onClick={() => chooseJourney(undefined)}><span className="goal-radio"><i /></span><span><strong>Нет, не сейчас</strong><small>Продолжить с выбранным этапом жизни.</small></span></button>
              {(["trying_to_conceive", "pregnancy", "postpartum"] as const).filter((item) => journeyIsAvailableForBase(baseStage, item)).map((item) => <button className={journey === item ? "selected" : ""} type="button" onClick={() => chooseJourney(item)} key={item}><span className="goal-radio"><i /></span><span><strong>{journeyCopy[item].label}</strong><small>{journeyCopy[item].description}</small></span></button>)}
            </div>
            {journey === "pregnancy" && <label className="large-field onboarding-compact-field"><span>Неделя беременности <em>необязательно</em></span><input type="number" min="1" max="42" value={pregnancyWeek} placeholder="Например, 18" onChange={(event) => setPregnancyWeek(event.target.value)} /></label>}
            {journey === "postpartum" && <label className="large-field onboarding-date-field onboarding-compact-field"><span>Дата родов <em>необязательно</em></span><input type="date" max={new Date().toISOString().slice(0, 10)} value={postpartumStart} onChange={(event) => setPostpartumStart(event.target.value)} /></label>}
            {baseStage === "perimenopause" && !journey && <button className={`unknown-date centered ${trackBleeding ? "selected" : ""}`} type="button" onClick={() => setTrackBleeding((value) => !value)}><span><Check /></span>Хочу отмечать кровотечения и изменения цикла</button>}
          </div>}

          {step === 3 && <div className="onboarding-step onboarding-finish-setup">
            <span className="step-icon"><CalendarDays /></span>
            <h1>Что Mira должна помочь делать?</h1><p>Выберите одну главную цель. Дополнительные направления можно включить отдельно.</p>
            <div className="goal-list">{getGoalsForMode(lifecycleMode).map((item) => <button className={goal === item ? "selected" : ""} type="button" onClick={() => setGoal(item)} key={item}><span className="goal-radio"><i /></span><span><strong>{lifecycleGoalCopy[item].label}</strong><small>{lifecycleGoalCopy[item].description}</small></span></button>)}</div>
            <h2>Дополнительно</h2><div className="cycle-pattern-options">{getProgramsForMode(lifecycleMode).map((program) => <button className={selectedPrograms.includes(program) ? "selected" : ""} type="button" onClick={() => toggleProgram(program)} key={program}><span><Check /></span>{careProgramCopy[program].label}</button>)}</div>
          {getLifecycleExperience({ kind: lifecycleMode }).forOnboarding().requiresCycleSetup ? <><h2 className="onboarding-subheading">Стартовая точка</h2><p>Достаточно первого дня последних месячных.</p><label className={`large-field onboarding-date-field ${dateUnknown ? "field-disabled" : ""}`}><span>Первый день последних месячных</span><input type="date" value={lastPeriod} disabled={dateUnknown} max={new Date().toISOString().slice(0, 10)} onChange={(event) => { setLastPeriod(event.target.value); setError(""); }} /></label><button className={`unknown-date centered ${dateUnknown ? "selected" : ""}`} type="button" onClick={() => { setDateUnknown((value) => !value); setError(""); }}><span><Check /></span>Не помню точно</button><div className="onboarding-inline-setting"><span>Обычно месячные идут</span><div className="cycle-length-control compact"><button type="button" aria-label="Уменьшить длительность" onClick={() => setPeriodLength(Math.max(1, periodLength - 1))}>−</button><strong>{periodLength}<span>дней</span></strong><button type="button" aria-label="Увеличить длительность" onClick={() => setPeriodLength(Math.min(14, periodLength + 1))}>+</button></div></div><div className="cycle-pattern-options"><button className={cyclePattern === "irregular" ? "selected" : ""} type="button" onClick={() => setCyclePattern("irregular")}><span><Check /></span>Цикл часто меняется</button><button className={cyclePattern === "unknown" ? "selected" : ""} type="button" onClick={() => setCyclePattern("unknown")}><span><Check /></span>Не знаю</button></div></> : <div className="welcome-preview"><span><Sparkles /></span><div><small>{getLifecycleExperience({ kind: lifecycleMode }).forOnboarding().label}</small><strong>После входа Mira покажет только нужные разделы. Настройки можно изменить позже.</strong></div></div>}
          </div>}

          {error && <p className="form-error onboarding-error" role="alert">{error}</p>}
          <div className="onboarding-actions">
            {step > 1 && <button className="back-button" type="button" disabled={isSaving} onClick={goBack}><ArrowLeft /> Назад</button>}
            <button className="button" type="submit" disabled={isSaving} aria-busy={isSaving}>{isSaving ? <><LoaderCircle className="spin" /> Готовим Mira</> : <>{step < TOTAL_STEPS ? "Продолжить" : "Открыть Mira"}<ArrowRight /></>}</button>
          </div>
        </form>
      </section>
    </main>
  );
}
