"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import {
  Activity,
  ArrowRight,
  Baby,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  CircleHelp,
  Droplets,
  HeartPulse,
  Leaf,
  LockKeyhole,
  MoonStar,
  ShieldCheck,
  Sparkles,
  SunMedium,
} from "lucide-react";

gsap.registerPlugin(useGSAP);

type Direction = "signal" | "dashboard" | "editorial" | "atlas" | "studio";

const directions: Array<{ id: Direction; number: string; label: string; short: string }> = [
  { id: "signal", number: "01", label: "Карта сигналов", short: "Карта" },
  { id: "dashboard", number: "02", label: "Мягкий дашборд", short: "Дашборд" },
  { id: "editorial", number: "03", label: "Личный журнал", short: "Журнал" },
  { id: "atlas", number: "04", label: "Атлас периодов", short: "Атлас" },
  { id: "studio", number: "05", label: "Тихий кабинет", short: "Кабинет" },
];

const modes = ["Первые циклы", "Цикл", "Планирование", "Беременность", "После родов", "Перименопауза", "Менопауза"];

function Brand() {
  return <Link className="lab-brand" href="/" aria-label="Mira — на главную"><span>M</span><b>Mira</b><small>Женское здоровье<br />в каждом этапе жизни</small></Link>;
}

function ModeRail() {
  return <div className="lab-mode-rail" aria-label="Периоды жизни Mira">{modes.map((mode, index) => <button key={mode} className={index === 1 ? "is-current" : ""} type="button">{mode}</button>)}</div>;
}

function Header() {
  return <header className="lab-header"><Brand /><ModeRail /><a href="/login" className="lab-login">Войти</a></header>;
}

function MiniChart({ className = "" }: { className?: string }) {
  return <svg className={`lab-line-chart ${className}`} viewBox="0 0 420 130" role="img" aria-label="Динамика самочувствия за семь дней"><path className="grid" d="M0 28H420M0 65H420M0 102H420" /><path className="line line-pink" d="M4 82C42 42 70 99 112 64S177 88 216 51s65 30 99 3 57 44 101 7" /><path className="line line-lilac" d="M4 100c39-22 67-7 105-31s61 12 99-8 78 25 106 6 74-30 102-19" /><path className="line line-teal" d="M4 112c45-11 69-5 108-14s63 15 103-1 54-12 97 4 72-2 104-18" /><circle cx="315" cy="38" r="7" /></svg>;
}

function TodayCard() {
  return <article className="lab-card lab-today-card"><div className="lab-card-head"><span>Сегодня</span><small>17 июня, понедельник</small></div><div className="lab-today-facts"><div><small>День цикла</small><strong>7</strong></div><div><small>Фаза</small><b>Фолликулярная</b></div></div><div className="lab-today-window"><small>Окно фертильности</small><strong>Высокая вероятность</strong></div><button type="button">Что важно сегодня <ArrowRight /></button><i className="lab-orbit lab-orbit-one" /><i className="lab-orbit lab-orbit-two" /></article>;
}

function SymptomCard() {
  return <article className="lab-card lab-symptom-card"><div className="lab-card-head"><span>Симптомы</span><button type="button">7 дней <ChevronDown /></button></div><MiniChart /><div className="lab-chart-legend"><span><i className="pink" />Боль внизу живота</span><span><i className="lilac" />Вздутие</span><span><i className="teal" />Усталость</span></div></article>;
}

function SleepCard() {
  return <article className="lab-card lab-sleep-card"><span><MoonStar /></span><b>Сон</b><strong>7 ч 24 мин</strong><small>Качество сна<br /><em>Хорошее</em></small><div aria-hidden="true">{[28, 41, 22, 54, 67, 38, 60, 31, 55].map((value, index) => <i style={{ height: `${value}%` }} key={index} />)}</div></article>;
}

function MoodCard() {
  return <article className="lab-card lab-mood-card"><span><SunMedium /></span><b>Настроение</b><small>Спокойствие</small><strong>76 <em>/ 100</em></strong><MiniChart className="small" /></article>;
}

function CycleCard() {
  return <article className="lab-card lab-cycle-card"><span><Droplets /></span><b>Мой цикл</b><div className="lab-ring"><i /></div><strong>26 дней</strong><small>Средняя длина цикла</small><p>Следующая менструация<br /><b>через 9 дней</b></p></article>;
}

function SupportCard() {
  return <article className="lab-card lab-support-card"><span><Sparkles /></span><b>Терапия и поддержка</b><small>Подобрано для вас</small><ul><li><MoonStar /><span>Магний + B6<small>Снижение тревожности</small></span></li><li><Activity /><span>Дыхательные практики<small>10 минут</small></span></li><li><HeartPulse /><span>Отслеживание боли<small>Понимание триггеров</small></span></li></ul><a href="/register">Смотреть всё <ArrowRight /></a></article>;
}

function SignalCanvas() {
  return <div className="lab-screen lab-signal"><Header /><main className="lab-hero-grid"><section className="lab-statement" data-lab-copy><span className="lab-eyebrow">Понимайте своё тело</span><h1>Mira видит<br /><em>целую картину.</em></h1><p>Цикл, самочувствие и перемены жизни — в одном понятном ритме.</p><a href="/register" className="lab-primary">Начать с Mira <ArrowRight /></a><div className="lab-proof"><span><ShieldCheck />Данные под защитой</span><span><CircleHelp />Без лишнего</span></div></section><section className="lab-mosaic" data-lab-mosaic><TodayCard /><SymptomCard /><SleepCard /><MoodCard /><CycleCard /><SupportCard /></section></main><section className="lab-bottom-row" data-lab-bottom><article><Leaf /><div><b>Ваше тело меняется. Mira помогает увидеть связь.</b><p>Сопоставляйте сон, настроение, симптомы и цикл без тревожных выводов.</p></div><ArrowRight /></article><article className="is-teal"><Sparkles /><div><b>Окно фертильности открыто</b><p>Сейчас ваши шансы выше обычного.</p></div><span className="lab-dot-track" /></article><article><LockKeyhole /><div><b>Конфиденциальность — наш приоритет</b><p>Ваши данные принадлежат только вам.</p></div><ArrowRight /></article></section></div>;
}

function Dashboard() {
  return <div className="lab-screen lab-dashboard"><Header /><main className="lab-dashboard-hero"><section className="lab-dashboard-copy" data-lab-copy><span className="lab-eyebrow">Одна история здоровья</span><h1>Не отдельные<br />трекеры.<em> Одна Mira.</em></h1><p>Выберите текущий период жизни — увидите именно те инструменты, которые нужны сейчас.</p><a href="/register" className="lab-primary">Создать свою Mira <ArrowRight /></a></section><section className="lab-dashboard-board" data-lab-mosaic><article className="lab-main-stat"><div><span>Сегодня</span><small>Цикл · день 7</small></div><strong>Что<br />важно<br /><em>сейчас</em></strong><button type="button">Открыть день <ArrowRight /></button><div className="lab-rhythm-bands" aria-hidden="true"><i /><i /><i /></div></article><article className="lab-dashboard-chart"><span>Симптомы</span><strong>Ваши заметки за 7 дней</strong><MiniChart /></article><article className="lab-mini-stat"><MoonStar /><span>Сон</span><strong>7:24</strong><small>Хорошее качество</small></article><article className="lab-mini-stat is-berry"><HeartPulse /><span>Самочувствие</span><strong>Спокойно</strong><small>76 / 100</small></article><article className="lab-pill-stat"><Droplets /><div><b>Мой цикл</b><small>Следующие месячные через 9 дней</small></div><i>26</i></article></section></main><section className="lab-dashboard-proof" data-lab-bottom><div><span>01</span><b>Отметить</b><p>Только то, что относится к вашему дню.</p></div><div><span>02</span><b>Понять</b><p>Наблюдать повторения при достаточных данных.</p></div><div><span>03</span><b>Действовать</b><p>Подготовить факты для разговора с врачом.</p></div></section></div>;
}

function Editorial() {
  return <div className="lab-screen lab-editorial"><Header /><main className="lab-editorial-hero"><section className="lab-editorial-copy" data-lab-copy><span className="lab-eyebrow">Личный дневник здоровья</span><h1>Слушать себя —<br /><em>это навык.</em></h1><p>Mira превращает короткие ежедневные отметки в аккуратную историю, к которой можно вернуться.</p><a href="/register" className="lab-primary">Начать свою историю <ArrowRight /></a><div className="lab-editorial-note"><span>«</span><p>Сегодня достаточно одной честной отметки.</p></div></section><section className="lab-editorial-stack" data-lab-mosaic><article className="lab-journal-card"><header><div><small>Ваш дневник</small><b>17 июня</b></div><CalendarDays /></header><div className="lab-journal-check"><span className="is-done">✓</span><div><b>Сон</b><small>7 ч 24 мин</small></div></div><div className="lab-journal-check"><span className="is-done">✓</span><div><b>Настроение</b><small>Спокойствие</small></div></div><div className="lab-journal-check"><span>+</span><div><b>Самочувствие</b><small>Добавить заметку</small></div></div><button type="button">Открыть дневник <ArrowRight /></button></article><article className="lab-editorial-insight"><span><ChartNoAxesCombined /></span><small>Наблюдение Mira</small><h2>Усталость чаще появляется в первые дни цикла</h2><p>Основано на 4 завершённых циклах.</p><a href="/insights">Посмотреть данные <ArrowRight /></a></article><article className="lab-editorial-timeline"><div><b>Цикл</b><small>26 дней · личный диапазон</small></div><div className="lab-journal-dots">{Array.from({ length: 14 }, (_, index) => <i className={index < 4 ? "is-pink" : index === 8 ? "is-active" : ""} key={index} />)}</div><p>Данные становятся полезнее в вашем темпе.</p></article></section></main><section className="lab-editorial-footer" data-lab-bottom><span>Для первых циклов</span><span>Для планирования</span><span>Для беременности</span><span>Для менопаузы</span></section></div>;
}

function Atlas() {
  const cards = [
    [Sparkles, "Первые циклы", "Понятно о теле и первых изменениях."],
    [Droplets, "Цикл", "Самочувствие, ПМС, контрацепция."],
    [Leaf, "Планирование", "Температура, тесты и окно фертильности."],
    [Baby, "Беременность", "Самочувствие, срок и вопросы врачу."],
    [HeartPulse, "После родов", "Восстановление, сон и поддержка."],
    [SunMedium, "Перименопауза", "Приливы, настроение и изменения цикла."],
    [MoonStar, "Менопауза", "Сон, энергия, терапия и долгосрочное здоровье."],
  ] as const;
  return <div className="lab-screen lab-atlas"><Header /><main className="lab-atlas-hero"><section className="lab-atlas-copy" data-lab-copy><span className="lab-eyebrow">Экосистема Mira</span><h1>Ваш период жизни<br /><em>задаёт интерфейс.</em></h1><p>Не нужно разбираться в лишнем. Меняете режим — Mira перестраивает Today, дневник, инсайты и рекомендации.</p><a href="/register" className="lab-primary">Подобрать мой режим <ArrowRight /></a></section><section className="lab-atlas-map" data-lab-mosaic>{cards.map(([Icon, name, text], index) => <article className={index === 1 ? "is-selected" : ""} key={name}><span><Icon /></span><small>0{index + 1}</small><h2>{name}</h2><p>{text}</p><i><ArrowRight /></i></article>)}</section></main><section className="lab-atlas-line" data-lab-bottom><div><b>Одна история, даже когда меняется режим</b><p>Записи остаются с вами, а интерфейс и рекомендации становятся уместными.</p></div><ShieldCheck /></section></div>;
}

function Studio() {
  return <div className="lab-screen lab-studio">
    <Header />
    <main className="lab-studio-hero">
      <section className="lab-studio-copy" data-lab-copy>
        <span className="lab-eyebrow">Здоровье — без шума</span>
        <h1>Понять своё тело.<br /><em>Спокойно.</em></h1>
        <p>Mira собирает ваши наблюдения в одну ясную историю — без диагнозов, тревожных обещаний и лишних экранов.</p>
        <div className="lab-studio-actions">
          <a href="/register" className="lab-primary">Начать с Mira <ArrowRight /></a>
          <a href="#studio-method" className="lab-text-link">Как это работает <ArrowRight /></a>
        </div>
        <div className="lab-studio-trust"><span><ShieldCheck />Только вы решаете, что хранить</span><span>·</span><span>Без рекламы</span></div>
      </section>
      <section className="lab-studio-preview" data-lab-mosaic aria-label="Пример интерфейса Mira">
        <article className="lab-studio-day">
          <header><div><small>Ваш сегодняшний ритм</small><strong>17 июня</strong></div><span><Droplets /></span></header>
          <div className="lab-studio-score"><span>День цикла</span><b>7</b><i>Фолликулярная фаза</i></div>
          <div className="lab-studio-track" aria-label="Шкала цикла"><i className="is-period" /><i className="is-period" /><i className="is-period" /><i className="is-period" /><i /><i /><i className="is-now" /><i /><i /><i /><i /><i /></div>
          <button type="button">Отметить самочувствие <ArrowRight /></button>
        </article>
        <article className="lab-studio-observation">
          <span><Sparkles /></span><small>Наблюдение, а не вывод</small><h2>В дни с коротким сном вы чаще отмечаете усталость.</h2><p>Основано на 4 завершённых циклах и 11 отметках.</p><a href="/insights">Посмотреть связь <ArrowRight /></a>
        </article>
        <article className="lab-studio-dialog">
          <span>Что сегодня важно?</span><div><b>Сон</b><small>7 ч 24 мин</small></div><div><b>Настроение</b><small>Спокойствие</small></div><i>+</i>
        </article>
      </section>
    </main>
    <section className="lab-studio-method" id="studio-method" data-lab-bottom>
      <article><span>01</span><h2>Отмечайте</h2><p>Только то, что действительно относится к вашему дню.</p></article>
      <article><span>02</span><h2>Наблюдайте</h2><p>Когда данных достаточно, Mira покажет повторения.</p></article>
      <article><span>03</span><h2>Обсуждайте</h2><p>Сохраняйте историю для себя или подготовьте отчёт врачу.</p></article>
    </section>
  </div>;
}

export function LandingLab() {
  const [direction, setDirection] = useState<Direction>("signal");
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
      timeline.fromTo("[data-lab-copy]", { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: .66 })
        .fromTo("[data-lab-mosaic] > *", { autoAlpha: 0, y: 18, scale: .985 }, { autoAlpha: 1, y: 0, scale: 1, duration: .54, stagger: .055 }, "<.08")
        .fromTo("[data-lab-bottom]", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .5 }, "<.1");
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [direction], revertOnUpdate: true });

  const screen = direction === "signal" ? <SignalCanvas /> : direction === "dashboard" ? <Dashboard /> : direction === "editorial" ? <Editorial /> : direction === "atlas" ? <Atlas /> : <Studio />;

  return <div className="landing-lab" ref={root}><div className="lab-switcher" role="tablist" aria-label="Варианты лендинга">{directions.map((item) => <button type="button" role="tab" aria-selected={direction === item.id} className={direction === item.id ? "is-active" : ""} onClick={() => setDirection(item.id)} key={item.id}><small>{item.number}</small><span className="lab-switcher-long">{item.label}</span><span className="lab-switcher-short">{item.short}</span></button>)}</div>{screen}</div>;
}
