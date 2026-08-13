"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Bell, Bug, CalendarClock, Check, ChevronRight, ClipboardCheck, Download, Droplets, Eye, FileHeart, HandHeart, Lightbulb, LogOut, Pill, ShieldCheck, Sparkles, Trash2, UserRound, X } from "lucide-react";
import { clearHealthHistory, defaultNotificationPreferences, deleteLocalProfile, getAssessments, getProfile, MiraProfile, type NotificationPreferenceKey, saveProfile, setLifecycleMode, signOutAccount } from "@/lib/demo-session";
import { journeyIsAvailableForBase, lifecycleBaseStages, lifecycleContextFromStage, lifecycleJourneys, lifecycleModeCopy, resolveHealthStageMode, type LifecycleMode } from "@/lib/domain/lifecycle-mode";
import { getLifecycleExperience } from "@/lib/domain/lifecycle-experience";
import type { JourneyOutcome } from "@/lib/domain/lifecycle-transition";
import { careProgramCopy, getGoalsForMode, getLifecycleTransitionPreview, getProgramsForMode, lifecycleGoalCopy, normalizeGoalForMode, normalizeProgramsForMode, type CareProgram, type LifecycleGoal } from "@/lib/domain/lifecycle-personalization";
import { PwaInstallAction } from "@/components/PwaInstallAction";
import { TelegramLinkAction } from "@/components/TelegramLinkAction";

type ConfirmAction = "history" | "account" | null;
type SupportInfo = "bug" | "idea" | "donate" | null;

const notificationItems: { key: NotificationPreferenceKey; label: string; description: string; icon: typeof Bell }[] = [
  { key: "dailyCheckIn", label: "Ежедневная отметка", description: "Вечером — если хотите подвести итог дня", icon: ClipboardCheck },
  { key: "periodForecast", label: "Прогноз месячных", description: "За 2 дня до ожидаемого начала", icon: CalendarClock },
  { key: "medicationPlan", label: "Личный план лекарств", description: "Только для препаратов, которые вы добавили сами", icon: Pill },
  { key: "water", label: "Вода", description: "Мягкое напоминание днём", icon: Droplets },
  { key: "weeklySummary", label: "Недельная сводка", description: "Короткий итог ваших наблюдений", icon: Sparkles },
];

const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || process.env.NEXT_PUBLIC_LEGAL_OPERATOR_EMAIL?.trim() || "";
const configuredDonationUrl = process.env.NEXT_PUBLIC_DONATION_URL?.trim() || "";
const donationUrl = configuredDonationUrl.startsWith("https://") ? configuredDonationUrl : "";

function formatDays(value: number) {
  const mod10 = value % 10;
  const mod100 = value % 100;
  const unit = mod10 === 1 && mod100 !== 11 ? "день" : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? "дня" : "дней";
  return `${value} ${unit}`;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<MiraProfile | null>(null);
  const [name, setName] = useState("");
  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [goal, setGoal] = useState<LifecycleGoal>("understand_cycle");
  const [selectedPrograms, setSelectedPrograms] = useState<CareProgram[]>([]);
  const [saved, setSaved] = useState(false);
  const [lifecycleMode, setLifecycleModeValue] = useState<LifecycleMode>("cycle");
  const [pendingLifecycleMode, setPendingLifecycleMode] = useState<LifecycleMode | null>(null);
  const [isSavingLifecycleMode, setIsSavingLifecycleMode] = useState(false);
  const [lifecycleError, setLifecycleError] = useState("");
  const [pregnancyOutcome, setPregnancyOutcome] = useState<JourneyOutcome | "">("");
  const [confirming, setConfirming] = useState<ConfirmAction>(null);
  const [supportInfo, setSupportInfo] = useState<SupportInfo>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | "unsupported">("default");
  const [notificationError, setNotificationError] = useState("");

  useEffect(() => {
    void getProfile().then((current) => {
      const mode = resolveHealthStageMode(current?.lifecycle?.active);
      setProfile(current); setName(current?.name ?? ""); setCycleLength(current?.cycleLength ?? 28); setPeriodLength(current?.periodLength ?? 5); setGoal(normalizeGoalForMode(mode, current?.goal)); setSelectedPrograms(normalizeProgramsForMode(mode, current?.carePrograms)); setLifecycleModeValue(mode);
      if ("Notification" in window) setNotificationPermission(Notification.permission);
      else setNotificationPermission("unsupported");
    }).catch(() => setProfile(null));
  }, []);

  async function updateProfile() {
    const updated = await saveProfile({ name: name.trim() || undefined, cycleLength, periodLength, goal, carePrograms: selectedPrograms });
    setProfile(updated); setSaved(true); window.setTimeout(() => setSaved(false), 1800);
  }

  async function updatePreference(key: "cycleForecasts" | "privateInsights") {
    const preferences = { cycleForecasts: profile?.preferences?.cycleForecasts ?? true, privateInsights: profile?.preferences?.privateInsights ?? false, [key]: !(profile?.preferences?.[key] ?? (key === "cycleForecasts")) };
    const consents = key === "privateInsights" ? { ...profile?.consents, sensitiveInsights: preferences.privateInsights } : profile?.consents;
    const updated = await saveProfile({ preferences, consents }); setProfile(updated);
  }

  async function updateGoal(nextGoal: LifecycleGoal) {
    setGoal(nextGoal);
    const updated = await saveProfile({ goal: nextGoal });
    setProfile(updated);
  }

  async function toggleProgram(program: CareProgram) {
    const nextPrograms = selectedPrograms.includes(program) ? selectedPrograms.filter((item) => item !== program) : [...selectedPrograms, program];
    setSelectedPrograms(nextPrograms);
    const updated = await saveProfile({ carePrograms: nextPrograms });
    setProfile(updated);
  }

  async function updateNotification(key: NotificationPreferenceKey) {
    setNotificationError("");
    const current = { ...defaultNotificationPreferences, ...profile?.preferences?.notifications };
    const enabled = !current[key];
    if (enabled) {
      if (!("Notification" in window)) {
        setNotificationPermission("unsupported");
        setNotificationError("На этом устройстве уведомления PWA не поддерживаются.");
        return;
      }
      const permission = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
      setNotificationPermission(permission);
      if (permission !== "granted") {
        setNotificationError("Разрешите уведомления для Mira в настройках браузера или устройства.");
        return;
      }
    }
    const updated = await saveProfile({ preferences: { ...profile?.preferences, notifications: { ...current, [key]: enabled } } });
    setProfile(updated);
  }

  function sendNotificationTest() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    new Notification("Mira", { body: "Уведомления включены. Вы можете изменить их в профиле.", icon: "/icons/mira-icon.svg" });
  }

  async function confirmLifecycleMode() {
    if (!pendingLifecycleMode) return;
    setIsSavingLifecycleMode(true);
    setLifecycleError("");
    try {
      const preview = getLifecycleTransitionPreview(lifecycleMode, pendingLifecycleMode, goal, selectedPrograms);
      const requiresOutcome = lifecycleMode === "pregnancy" && pendingLifecycleMode !== "pregnancy";
      if (requiresOutcome && !pregnancyOutcome) {
        setLifecycleError("Выберите, чем завершилась беременность. Это нужно только для корректной истории.");
        return;
      }
      const updated = await setLifecycleMode(pendingLifecycleMode, "profile", undefined, pregnancyOutcome || undefined);
      setProfile(updated);
      setGoal(preview.nextGoal);
      setSelectedPrograms(preview.nextPrograms);
      setLifecycleModeValue(pendingLifecycleMode);
      setPendingLifecycleMode(null);
      setPregnancyOutcome("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message === "Pregnancy outcome choice is required") {
        setLifecycleError("Выберите, чем завершилась беременность, и повторите переход.");
      } else if (message === "Lifecycle transition is not available") {
        setLifecycleError("Этот переход недоступен для текущего периода жизни. Сначала выберите подходящий основной режим.");
      } else if (message === "Unauthorized") {
        setLifecycleError("Сессия завершилась. Войдите снова, чтобы сохранить режим.");
      } else {
        setLifecycleError("Не удалось сохранить режим. Повторите попытку через несколько секунд.");
      }
    } finally {
      setIsSavingLifecycleMode(false);
    }
  }

  async function exportData() {
    const data = profile;
    if (!data) return;
    const assessments = await getAssessments();
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), profile: data, assessments }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
    anchor.href = url; anchor.download = `mira-data-${new Date().toISOString().slice(0, 10)}.json`; anchor.click(); URL.revokeObjectURL(url);
  }

  async function confirmAction() {
    if (confirming === "history") { const updated = await clearHealthHistory(); setProfile(updated); setConfirming(null); }
    if (confirming === "account") { await deleteLocalProfile(); router.replace("/"); }
  }

  async function logout() {
    await signOutAccount();
    router.replace("/login");
  }

  async function restartSpotlight() {
    const updated = await saveProfile({ onboardingStep: 1, spotlightStatus: "pending" });
    setProfile(updated);
    router.push("/onboarding?repeat=1");
  }

  function toggleSupportInfo(value: Exclude<SupportInfo, null>) {
    setSupportInfo((current) => current === value ? null : value);
  }

  const feedbackLink = (type: "bug" | "idea") => {
    if (!supportEmail) return "";
    const subject = type === "bug" ? "Mira: сообщение об ошибке" : "Mira: идея для продукта";
    const body = type === "bug"
      ? "Где возникла ошибка:\n\nЧто произошло:\n\nЧто ожидалось:\n\nШаги для повторения:\n"
      : "Моя идея:\n\nКакую задачу она поможет решить:\n";
    return `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const entryCount = profile?.entries?.length ?? 0;
  const lifecycle = getLifecycleExperience({ kind: lifecycleMode }).forProfile();
  const lifecycleContext = lifecycleContextFromStage(profile?.lifecycle?.active);
  const transitionPreview = pendingLifecycleMode ? getLifecycleTransitionPreview(lifecycleMode, pendingLifecycleMode, goal, selectedPrograms) : null;
  return <main className="profile-page"><div className="profile-shell">
    <header className="profile-top"><Link href="/today" aria-label="Вернуться на главную"><ArrowLeft /></Link><div><small>Аккаунт</small><h1>Профиль</h1></div><span><UserRound /></span></header>

    <section className="profile-identity"><span>{(profile?.name ?? profile?.email ?? "M").slice(0, 1).toUpperCase()}</span><div><h2>{profile?.name || "Пользователь Mira"}</h2><p>{profile ? (profile.email || "Telegram Mini App") : "Профиль загружается"}</p></div><ShieldCheck /></section>

    <section className="profile-goal profile-stage"><header><small>Мой период жизни</small><h2>{lifecycleModeCopy[lifecycleMode].label}</h2><p>Основной этап и временный сценарий настраиваются отдельно. История всегда сохранится.</p></header>
      <h3>Основной этап</h3><div>{lifecycleBaseStages.map((mode) => <button className={lifecycleContext.baseKind === mode ? "selected" : ""} type="button" onClick={() => mode !== lifecycleContext.baseKind && setPendingLifecycleMode(mode)} key={mode}>{lifecycleModeCopy[mode].shortLabel}</button>)}</div>
      <h3>Временный сценарий</h3><p className="profile-stage-note">Можно включить поверх основного этапа и позже вернуться обратно.</p><div><button className={!lifecycleContext.journeyKind ? "selected" : ""} type="button" onClick={() => lifecycleContext.journeyKind && setPendingLifecycleMode(lifecycleContext.baseKind)}>Нет, не сейчас</button>{lifecycleJourneys.filter((mode) => journeyIsAvailableForBase(lifecycleContext.baseKind, mode)).map((mode) => <button className={lifecycleContext.journeyKind === mode ? "selected" : ""} type="button" onClick={() => lifecycleContext.journeyKind !== mode && setPendingLifecycleMode(mode)} key={mode}>{lifecycleModeCopy[mode].shortLabel}</button>)}</div>
    </section>

    <section className="profile-goal"><header><h2>Моя цель</h2><p>Главный фокус Mira для выбранного периода.</p></header><div>{getGoalsForMode(lifecycleMode).map((item) => <button className={goal === item ? "selected" : ""} type="button" onClick={() => void updateGoal(item)} key={item}>{lifecycleGoalCopy[item].label}</button>)}</div></section>

    <section className="profile-goal"><header><h2>Дополнительные программы</h2><p>Включите только то, что актуально сейчас.</p></header><div>{getProgramsForMode(lifecycleMode).map((program) => <button className={selectedPrograms.includes(program) ? "selected" : ""} type="button" onClick={() => void toggleProgram(program)} key={program}>{careProgramCopy[program].label}</button>)}</div></section>

    <section className="profile-section"><header><div><h2>{lifecycle.cycleForecast ? "Цикл" : "Профиль"}</h2></div></header><div className="profile-fields"><label><span>Имя</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Как к вам обращаться" /></label>{lifecycle.cycleForecast && <div><label><span>Длина цикла</span><select value={cycleLength} onChange={(event) => setCycleLength(Number(event.target.value))}>{Array.from({ length: 25 }, (_, index) => index + 21).map((value) => <option value={value} key={value}>{formatDays(value)}</option>)}</select></label><label><span>Длительность месячных</span><select value={periodLength} onChange={(event) => setPeriodLength(Number(event.target.value))}>{Array.from({ length: 9 }, (_, index) => index + 2).map((value) => <option value={value} key={value}>{formatDays(value)}</option>)}</select></label></div>}</div><button className={`profile-save ${saved ? "saved" : ""}`} onClick={updateProfile}>{saved ? <><Check />Сохранено</> : "Сохранить"}</button></section>

    <section className="profile-section profile-list"><header><div><h2>Настройки</h2></div></header>{lifecycle.cycleForecast && <button onClick={() => updatePreference("cycleForecasts")}><i><Eye /></i><span><strong>Прогнозы цикла</strong></span><b className={(profile?.preferences?.cycleForecasts ?? true) ? "on" : ""}><em /></b></button>}<button onClick={() => updatePreference("privateInsights")}><i><ShieldCheck /></i><span><strong>Приватные данные в инсайтах</strong><small>Интимные отметки учитываются только с разрешения</small></span><b className={(profile?.preferences?.privateInsights ?? false) ? "on" : ""}><em /></b></button><button onClick={restartSpotlight}><i><UserRound /></i><span><strong>Повторить знакомство</strong></span><ChevronRight /></button></section>

    <section className="profile-section profile-list profile-notifications"><header><div><h2>Уведомления</h2><p>{notificationPermission === "granted" ? "Включены для этого устройства" : notificationPermission === "denied" ? "Разрешение отключено в браузере" : "Выберите только нужные напоминания"}</p></div>{notificationPermission === "granted" && <button type="button" className="profile-notification-test" onClick={sendNotificationTest}>Проверить</button>}</header>
      {notificationItems.filter((item) => item.key !== "periodForecast" || lifecycle.cycleForecast).map(({ key, label, description, icon: Icon }) => {
        const enabled = profile?.preferences?.notifications?.[key] ?? false;
        return <button type="button" key={key} onClick={() => void updateNotification(key)}><i><Icon /></i><span><strong>{label}</strong><small>{description}</small></span><b className={enabled ? "on" : ""} aria-label={enabled ? "Включено" : "Выключено"}><em /></b></button>;
      })}
      {notificationError && <p className="profile-notification-error" role="alert">{notificationError}</p>}
      <p className="profile-notification-note">Mira не отправляет медицинские назначения. Доставку в фоне подключим после настройки защищённого Web Push.</p>
    </section>

    <section className="profile-section profile-list profile-install"><header><div><h2>Приложение</h2></div></header><PwaInstallAction /><TelegramLinkAction /></section>

    <section className="profile-section profile-list"><header><div><h2>Ваши данные</h2></div></header><Link href="/analytics/report"><i><FileHeart /></i><span><strong>Отчёт для врача</strong><small>Выбрать разделы и сохранить PDF</small></span><ChevronRight /></Link><button onClick={() => void exportData()}><i><Download /></i><span><strong>Скачать данные</strong><small>JSON · {entryCount} отметок</small></span><ChevronRight /></button></section>

    <section className="profile-section profile-list profile-support"><header><div><h2>Помощь</h2></div></header><button type="button" aria-expanded={supportInfo === "bug"} onClick={() => toggleSupportInfo("bug")}><i><Bug /></i><span><strong>Сообщить об ошибке</strong></span><ChevronRight /></button><button type="button" aria-expanded={supportInfo === "idea"} onClick={() => toggleSupportInfo("idea")}><i><Lightbulb /></i><span><strong>Предложить идею</strong></span><ChevronRight /></button><button type="button" aria-expanded={supportInfo === "donate"} onClick={() => toggleSupportInfo("donate")}><i><HandHeart /></i><span><strong>Поддержать Mira</strong></span><ChevronRight /></button>
      {supportInfo && <aside className="profile-support-panel" aria-live="polite">
        <button type="button" className="profile-support-close" aria-label="Закрыть" onClick={() => setSupportInfo(null)}><X /></button>
        {supportInfo === "bug" && <><strong>Нашли ошибку?</strong><p>Опишите экран, что произошло и какой результат вы ожидали. Данные о здоровье не прикладываются автоматически.</p>{feedbackLink("bug") ? <a href={feedbackLink("bug")}>Написать о проблеме</a> : <small>Канал обратной связи пока не подключён.</small>}</>}
        {supportInfo === "idea" && <><strong>Есть идея?</strong><p>Расскажите, что вы хотите делать в Mira проще. Симптомы, заметки и история цикла в обращение не передаются.</p>{feedbackLink("idea") ? <a href={feedbackLink("idea")}>Предложить идею</a> : <small>Канал обратной связи пока не подключён.</small>}</>}
        {supportInfo === "donate" && <><strong>Mira полностью бесплатна</strong><p>Если хотите помочь развитию проекта, можно сделать добровольный донат. Он не открывает дополнительные функции и не влияет на доступ.</p>{donationUrl ? <a href={donationUrl} target="_blank" rel="noreferrer">Перейти к донату</a> : <small>Ссылка для доната пока не подключена.</small>}</>}
      </aside>}
    </section>

    <section className="profile-section profile-list profile-danger"><header><div><h2>Аккаунт</h2></div></header><button onClick={() => setConfirming("history")}><i><Trash2 /></i><span><strong>Очистить историю</strong><small>Циклы, симптомы и заметки</small></span><ChevronRight /></button><button onClick={logout}><i><LogOut /></i><span><strong>Выйти</strong></span><ChevronRight /></button><button onClick={() => setConfirming("account")}><i><Trash2 /></i><span><strong>Удалить аккаунт</strong><small>Профиль и все данные</small></span><ChevronRight /></button></section>

    <p className="profile-version">Mira · PWA</p>
  </div>

  {confirming && <div className="profile-confirm-backdrop" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="confirm-title"><span><Trash2 /></span><h2 id="confirm-title">{confirming === "history" ? "Очистить историю?" : "Удалить профиль?"}</h2><p>{confirming === "history" ? `Будут удалены ${entryCount} отметок: месячные, симптомы, боль, настроение и заметки. Данные профиля сохранятся.` : "Будут удалены профиль, настройки и вся история здоровья из базы Mira. Отменить действие после удаления нельзя."}</p><button className="confirm-delete" onClick={confirmAction}>{confirming === "history" ? "Очистить историю" : "Удалить всё"}</button><button className="confirm-cancel" onClick={() => setConfirming(null)}>Отмена</button></section></div>}
  {pendingLifecycleMode && transitionPreview && <div className="profile-confirm-backdrop" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="lifecycle-title"><span><Sparkles /></span><h2 id="lifecycle-title">Перейти в режим «{lifecycleModeCopy[pendingLifecycleMode].shortLabel}»?</h2><p>{lifecycleModeCopy[pendingLifecycleMode].description}</p><ul>{transitionPreview.forecastWillHide && <li>Прогноз цикла будет скрыт, но история сохранится.</li>}{transitionPreview.forecastWillAppear && <li>Появятся прогноз и инструменты цикла.</li>}<li>Главная цель: {lifecycleGoalCopy[transitionPreview.nextGoal].label}.</li>{transitionPreview.removedPrograms.map((program) => <li key={program}>Программа «{careProgramCopy[program].label}» будет отключена как нерелевантная.</li>)}</ul>{lifecycleMode === "pregnancy" && pendingLifecycleMode !== "pregnancy" && <label className="profile-transition-outcome"><span>Чем завершилась беременность?</span><select value={pregnancyOutcome} onChange={(event) => setPregnancyOutcome(event.target.value as JourneyOutcome | "")}><option value="">Выберите вариант</option><option value="birth">Роды</option><option value="loss">Потеря беременности</option><option value="termination">Прерывание беременности</option><option value="not_specified">Не хочу указывать</option></select></label>}<p>Дневник и отчёты останутся в Mira. Переход произойдёт только после подтверждения.</p>{lifecycleError && <p className="form-error" role="alert">{lifecycleError}</p>}<button className="confirm-lifecycle" disabled={isSavingLifecycleMode} onClick={() => void confirmLifecycleMode()}>{isSavingLifecycleMode ? "Сохраняем…" : "Подтвердить переход"}</button><button className="confirm-cancel" disabled={isSavingLifecycleMode} onClick={() => { setLifecycleError(""); setPregnancyOutcome(""); setPendingLifecycleMode(null); }}>Отмена</button></section></div>}
  </main>;
}
