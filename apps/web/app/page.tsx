import type { Metadata, Viewport } from "next";
import {
  ArrowRight,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  HeartPulse,
  LockKeyhole,
  MoonStar,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { LandingMotion } from "@/components/LandingMotion";
import { LandingMobileMenu } from "@/components/LandingMobileMenu";
import { PublicPageView, RegisterCta } from "@/components/PublicProductAnalytics";

export const metadata: Metadata = {
  title: "Mira — бережный трекер женского здоровья",
  description: "Понятный дневник цикла, самочувствия и жизненных периодов без лишних тревог.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f8f5fb" };

const benefits = [
  [CalendarDays, "Отмечайте важное", "Цикл, самочувствие и привычки — только то, что актуально сейчас."],
  [ChartNoAxesCombined, "Замечайте своё", "Mira показывает повторения, когда для них уже достаточно личных данных."],
  [ShieldCheck, "Сохраняйте контроль", "История принадлежит вам: её можно посмотреть, выгрузить или удалить."],
];

const stages = ["Первые циклы", "Цикл", "Планирование", "Беременность", "После родов", "Перименопауза", "Менопауза"];

function Logo() {
  return (
    <a className="ml-logo" href="#top" aria-label="Mira — к началу страницы">
      <span><MoonStar aria-hidden="true" /></span><b>Mira</b><small>Женское здоровье</small>
    </a>
  );
}

function Header() {
  return (
    <header className="ml-header" data-landing-header>
      <div className="ml-shell ml-header-inner">
        <Logo />
        <nav className="ml-desktop-nav" aria-label="Основная навигация">
          <a href="#how">Как помогает</a><a href="#stages">Периоды жизни</a><a href="#privacy">Данные</a>
        </nav>
        <div className="ml-header-actions"><a className="ml-login" href="/login">Войти</a><RegisterCta className="ml-button ml-button-small">Начать</RegisterCta></div>
        <LandingMobileMenu />
      </div>
    </header>
  );
}

function TodayPreview() {
  return (
    <aside className="ml-simple-preview" aria-label="Пример экрана Mira: ориентир на сегодня">
      <header><span>Сегодня</span><small>17 июня</small></header>
      <div className="ml-simple-day"><b>18</b><span>день цикла</span></div>
      <div className="ml-simple-line" aria-hidden="true">{Array.from({ length: 13 }, (_, index) => <i className={index === 7 ? "is-current" : index < 4 ? "is-period" : ""} key={index} />)}</div>
      <article><Sparkles aria-hidden="true" /><div><strong>Важное сегодня</strong><p>Отметьте самочувствие — это займёт меньше минуты.</p></div><ArrowRight aria-hidden="true" /></article>
    </aside>
  );
}

export default function LandingPage() {
  return (
    <main id="top" className="mira-landing mira-landing-simple">
      <LandingMotion />
      <PublicPageView name="landing_view" route="/" />
      <Header />

      <section className="ml-simple-hero ml-shell" aria-labelledby="hero-title">
        <div className="ml-simple-copy">
          <span className="ml-kicker"><HeartPulse aria-hidden="true" /> Бережный трекер женского здоровья</span>
          <h1 id="hero-title">Понимайте, <em>что важно вам.</em></h1>
          <p>Один спокойный дневник для цикла, самочувствия и разных периодов жизни. Mira не ставит диагнозов — она помогает видеть свою историю.</p>
          <div className="ml-simple-actions"><RegisterCta className="ml-button">Начать с Mira <ArrowRight /></RegisterCta><a className="ml-text-link" href="#how">Как это работает</a></div>
          <small className="ml-private-note"><LockKeyhole /> Ваши данные — под вашим контролем</small>
        </div>
        <TodayPreview />
      </section>

      <section className="ml-simple-benefits ml-shell" id="how" data-reveal aria-label="Как Mira помогает">
        {benefits.map(([Icon, title, text]) => <article key={title as string}><Icon aria-hidden="true" /><div><h2>{title as string}</h2><p>{text as string}</p></div></article>)}
      </section>

      <section className="ml-simple-stages ml-shell" id="stages" data-reveal aria-labelledby="stages-title">
        <span className="ml-section-label">Подстраивается под вас</span>
        <h2 id="stages-title">Одна история — разные периоды жизни</h2>
        <p>Выбираете актуальный режим, а Mira оставляет только нужные действия и рекомендации.</p>
        <ol>{stages.map((stage, index) => <li key={stage}><span>{String(index + 1).padStart(2, "0")}</span>{stage}</li>)}</ol>
        <RegisterCta className="ml-text-link">Выбрать свой период <ArrowRight /></RegisterCta>
      </section>

      <section className="ml-simple-quiet ml-shell" id="privacy" data-reveal>
        <div><ShieldCheck aria-hidden="true" /><span className="ml-section-label">Без лишнего</span><h2>Ваши наблюдения остаются вашими</h2><p>Вы сами решаете, что сохранять и что добавить в отчёт для разговора с врачом.</p></div>
        <ul><li><Check /> Короткие ежедневные отметки</li><li><Check /> Осторожные личные наблюдения</li><li><Check /> Понятная история по запросу</li></ul>
      </section>

      <section className="ml-simple-final ml-shell" data-reveal>
        <span><MoonStar aria-hidden="true" /></span><h2>Начните с одного дня</h2><p>Остальное Mira поможет собрать постепенно.</p><RegisterCta className="ml-button">Начать с Mira <ArrowRight /></RegisterCta>
      </section>

      <footer className="ml-footer"><div className="ml-shell ml-footer-inner"><div><Logo /><p>Бережный дневник женского здоровья.</p></div><nav aria-label="Навигация в подвале"><a href="/privacy">Конфиденциальность</a><a href="/terms">Условия использования</a></nav><p>© 2026 Mira</p></div></footer>
    </main>
  );
}
