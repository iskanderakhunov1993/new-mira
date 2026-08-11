"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, LoaderCircle, MoonStar, Sparkles } from "lucide-react";
import { getProfile, saveProfile, setLifecycleMode, trackProductEvent } from "@/lib/demo-session";
import { lifecycleModeCopy, lifecycleModes, modeSupportsCycleForecast, type LifecycleMode } from "@/lib/domain/lifecycle-mode";
import { careProgramCopy, getDefaultGoalForMode, getGoalsForMode, getProgramsForMode, lifecycleGoalCopy, normalizeGoalForMode, normalizeProgramsForMode, type CareProgram, type LifecycleGoal } from "@/lib/domain/lifecycle-personalization";

const TOTAL_STEPS = 2;

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [lastPeriod, setLastPeriod] = useState("");
  const [dateUnknown, setDateUnknown] = useState(false);
  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [cyclePattern, setCyclePattern] = useState<"regular" | "irregular" | "unknown">("regular");
  const [lifecycleMode, setLifecycleModeValue] = useState<LifecycleMode>("cycle");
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
      if (profile.onboardingComplete) return router.replace("/today");
      setLastPeriod(profile.lastPeriod ?? "");
      setDateUnknown((profile.onboardingStep ?? 1) >= 3 && !profile.lastPeriod);
      setCycleLength(profile.cycleLength ?? 28);
      setPeriodLength(profile.periodLength ?? 5);
      setCyclePattern(profile.cyclePattern ?? "regular");
      const mode = profile.lifecycle?.active?.kind ?? "cycle";
      setLifecycleModeValue(mode);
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
    if (step === 2 && modeSupportsCycleForecast(lifecycleMode) && !lastPeriod && !dateUnknown) return setError("Выберите дату или нажмите «Не помню точно»");

    setIsSaving(true);
    try {
      if (step === 1) {
        await setLifecycleMode(lifecycleMode, "onboarding", {
          ...(pregnancyWeek ? { pregnancyWeek: Number(pregnancyWeek) } : {}),
          ...(postpartumStart ? { postpartumStart } : {}),
          ...(lifecycleMode === "perimenopause" ? { trackBleeding } : {}),
        });
        await saveProfile({ onboardingStep: 2 });
        void trackProductEvent("onboarding_step_completed", "/onboarding");
        setStep(2);
      } else {
        await saveProfile({
          onboardingComplete: true,
          onboardingStep: TOTAL_STEPS,
          goal,
          carePrograms: selectedPrograms,
          ...(modeSupportsCycleForecast(lifecycleMode) ? {
            ...(dateUnknown ? { lastPeriod: undefined } : { lastPeriod }),
            cycleLength,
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

  function chooseLifecycleMode(mode: LifecycleMode) {
    setLifecycleModeValue(mode);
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

  return (
    <main className="onboarding-page onboarding-minimal">
      <header className="onboarding-header"><Link className="logo" href="/"><span className="logo-mark"><MoonStar /></span><span>Mira</span></Link><span className="step-count">{step} из {TOTAL_STEPS}</span></header>
      <div className="onboarding-progress" aria-label={`Шаг ${step} из ${TOTAL_STEPS}`}><span style={{ width: `${step / TOTAL_STEPS * 100}%` }} /></div>

      <section className="onboarding-card">
        <form onSubmit={next}>
          {step === 1 && <div className="onboarding-step onboarding-welcome">
            <span className="welcome-orb"><Sparkles /></span>
            <small>Добро пожаловать в Mira</small>
            <h1>Что актуально сейчас?</h1>
            <p>Это настраивает Mira под ваш период жизни. Режим можно изменить позже, история останется с вами.</p>
            <div className="goal-list">{lifecycleModes.map((mode) => <button className={lifecycleMode === mode ? "selected" : ""} type="button" onClick={() => chooseLifecycleMode(mode)} key={mode}><span className="goal-radio"><i /></span><span><strong>{lifecycleModeCopy[mode].label}</strong><small>{lifecycleModeCopy[mode].description}</small></span></button>)}</div>
          </div>}

          {step === 2 && <div className="onboarding-step onboarding-finish-setup">
            <span className="step-icon"><CalendarDays /></span>
            <h1>Что Mira должна помочь делать?</h1><p>Выберите одну главную цель. Дополнительные направления можно включить отдельно.</p>
            <div className="goal-list">{getGoalsForMode(lifecycleMode).map((item) => <button className={goal === item ? "selected" : ""} type="button" onClick={() => setGoal(item)} key={item}><span className="goal-radio"><i /></span><span><strong>{lifecycleGoalCopy[item].label}</strong><small>{lifecycleGoalCopy[item].description}</small></span></button>)}</div>
            <h2>Дополнительно</h2><div className="cycle-pattern-options">{getProgramsForMode(lifecycleMode).map((program) => <button className={selectedPrograms.includes(program) ? "selected" : ""} type="button" onClick={() => toggleProgram(program)} key={program}><span><Check /></span>{careProgramCopy[program].label}</button>)}</div>
          {modeSupportsCycleForecast(lifecycleMode) ? <><h1>Настроим вашу стартовую точку</h1><p>Достаточно первого дня последних месячных. Остальное Mira уточнит по вашим отметкам.</p><label className={`large-field onboarding-date-field ${dateUnknown ? "field-disabled" : ""}`}><span>Первый день последних месячных</span><input type="date" value={lastPeriod} disabled={dateUnknown} max={new Date().toISOString().slice(0, 10)} onChange={(event) => { setLastPeriod(event.target.value); setError(""); }} /></label><button className={`unknown-date centered ${dateUnknown ? "selected" : ""}`} type="button" onClick={() => { setDateUnknown((value) => !value); setError(""); }}><span><Check /></span>Не помню точно</button><div className="onboarding-inline-setting"><span>Обычно месячные идут</span><div className="cycle-length-control compact"><button type="button" aria-label="Уменьшить длительность" onClick={() => setPeriodLength(Math.max(1, periodLength - 1))}>−</button><strong>{periodLength}<span>дней</span></strong><button type="button" aria-label="Увеличить длительность" onClick={() => setPeriodLength(Math.min(14, periodLength + 1))}>+</button></div></div><div className="cycle-pattern-options"><button className={cyclePattern === "irregular" ? "selected" : ""} type="button" onClick={() => setCyclePattern("irregular")}><span><Check /></span>Цикл часто меняется</button><button className={cyclePattern === "unknown" ? "selected" : ""} type="button" onClick={() => setCyclePattern("unknown")}><span><Check /></span>Не знаю</button></div></> : <><span className="ready-check"><Check /></span><small>Всё готово</small><h1>Mira подстроена под вас</h1><p>{lifecycleModeCopy[lifecycleMode].description}</p>{lifecycleMode === "pregnancy" && <label className="large-field"><span>Неделя беременности <em>необязательно</em></span><input type="number" min="1" max="42" value={pregnancyWeek} placeholder="Например, 18" onChange={(event) => setPregnancyWeek(event.target.value)} /></label>}{lifecycleMode === "postpartum" && <label className="large-field onboarding-date-field"><span>Дата родов <em>необязательно</em></span><input type="date" max={new Date().toISOString().slice(0, 10)} value={postpartumStart} onChange={(event) => setPostpartumStart(event.target.value)} /></label>}{lifecycleMode === "perimenopause" && <button className={`unknown-date centered ${trackBleeding ? "selected" : ""}`} type="button" onClick={() => setTrackBleeding((value) => !value)}><span><Check /></span>Хочу отмечать кровотечения и изменения цикла</button>}<div className="welcome-preview"><span><Sparkles /></span><div><small>{lifecycleModeCopy[lifecycleMode].shortLabel}</small><strong>После входа Mira покажет только нужные разделы. Настройки можно изменить позже.</strong></div></div></>}
          </div>}

          {error && <p className="form-error onboarding-error" role="alert">{error}</p>}
          <div className="onboarding-actions">
            {step > 1 && <button className="back-button" type="button" disabled={isSaving} onClick={goBack}><ArrowLeft /> Назад</button>}
            <button className="button" type="submit" disabled={isSaving} aria-busy={isSaving}>{isSaving ? <><LoaderCircle className="spin" /> Готовим Mira</> : <>{step === 1 ? "Продолжить" : "Открыть Mira"}<ArrowRight /></>}</button>
          </div>
        </form>
      </section>
    </main>
  );
}
