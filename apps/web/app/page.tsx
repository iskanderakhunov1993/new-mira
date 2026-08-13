import type { Metadata, Viewport } from "next";
import {
  ArrowRight,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  FileText,
  HeartPulse,
  Heart,
  LockKeyhole,
  MoonStar,
  Sparkles,
  ShieldCheck,
  ThermometerSun,
} from "lucide-react";
import { LandingMotion } from "@/components/LandingMotion";
import { LandingMobileMenu } from "@/components/LandingMobileMenu";
import { PublicPageView, RegisterCta } from "@/components/PublicProductAnalytics";

export const metadata: Metadata = {
  title: "Mira — бережный трекер женского здоровья",
  description: "Отмечайте цикл и самочувствие, замечайте личные закономерности и сохраняйте понятную историю для себя и врача.",
  openGraph: {
    title: "Mira — слушай себя",
    description: "Бережный трекер цикла, самочувствия и личных наблюдений.",
    type: "website",
    locale: "ru_RU",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f7f2fa" };

const steps = [
  ["01", "Отмечайте важное", "Цикл, настроение, сон, боль или лекарства — только то, что действительно относится к вашему дню."],
  ["02", "Видьте взаимосвязи", "Mira сопоставляет ваши записи, когда для сравнения накопилось достаточно данных."],
  ["03", "Возвращайтесь к фактам", "История помогает вспомнить динамику и подготовить вопросы для разговора с врачом."],
];

const lifeStages = [
  { icon: Sparkles, title: "Первые циклы", text: "Понятно о цикле, теле и первых изменениях.", tone: "adolescent" },
  { icon: HeartPulse, title: "Цикл и самочувствие", text: "Цикл, ПМС, контрацепция и личные наблюдения.", tone: "cycle" },
  { icon: ThermometerSun, title: "Перименопауза", text: "Приливы, сон, настроение и изменения цикла.", tone: "perimenopause" },
  { icon: MoonStar, title: "Менопауза и после", text: "Долгосрочное самочувствие, сон и поддержка.", tone: "menopause" },
];

const lifeJourneys = [
  { icon: CalendarDays, title: "Планирование", text: "Окно фертильности, тесты и температура." },
  { icon: Heart, title: "Беременность", text: "Самочувствие, срок и вопросы врачу." },
  { icon: HeartPulse, title: "После родов", text: "Восстановление, сон, настроение и кормление." },
];

function Logo() {
  return (
    <a className="ml-logo" href="#top" aria-label="Mira — к началу страницы">
      <span><MoonStar aria-hidden="true" /></span>
      <b>Mira</b>
      <small>Слушай себя</small>
    </a>
  );
}

function Header() {
  return (
    <header className="ml-header" data-landing-header>
      <div className="ml-shell ml-header-inner">
        <Logo />
        <nav className="ml-desktop-nav" aria-label="Основная навигация">
          <a href="#how">Как это работает</a>
          <a href="#stages">Периоды жизни</a>
          <a href="#signals">Наблюдения</a>
          <a href="#doctor">Для врача</a>
          <a href="#privacy">Конфиденциальность</a>
        </nav>
        <div className="ml-header-actions">
          <a className="ml-login" href="/login">Войти</a>
          <RegisterCta className="ml-button ml-button-small">Начать</RegisterCta>
        </div>
        <LandingMobileMenu />
      </div>
    </header>
  );
}

function TodayPreview() {
  return (
    <div className="ml-today-preview" aria-label="Пример экрана Mira: день цикла и краткая отметка">
      <header><span>Сегодня: день 18</span><small>Информационный пример</small></header>
      <div className="ml-cycle-line" aria-hidden="true">
        {Array.from({ length: 16 }, (_, index) => <i className={index === 8 ? "is-current" : index < 5 ? "is-period" : ""} key={index} />)}
      </div>
      <div className="ml-cycle-labels"><span>1</span><b>18</b><span>28</span></div>
      <article><span><MoonStar /></span><div><strong>Фертильное окно</strong><p>Прислушивайтесь к себе и отмечайте изменения, если они есть.</p></div></article>
    </div>
  );
}

function ReportPreview() {
  return (
    <div className="ml-report-preview" aria-label="Пример отчёта Mira для разговора с врачом">
      <header><div><small>Mira</small><strong>Сводка наблюдений</strong></div><FileText /></header>
      <p>10 июля — 9 августа 2026</p>
      <dl><div><dt>Длина цикла</dt><dd>28 дней</dd></div><div><dt>Менструация</dt><dd>4–5 дней</dd></div><div><dt>Записей</dt><dd>19</dd></div></dl>
      <div className="ml-report-chart" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div>
      <small>Отчёт основан на выбранных вами записях.</small>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main id="top" className="mira-landing">
      <LandingMotion />
      <PublicPageView name="landing_view" route="/" />
      <Header />

      <section className="ml-hero ml-shell" aria-labelledby="ml-hero-title">
        <div className="ml-hero-copy">
          <span className="ml-kicker"><HeartPulse /> Бережный трекер женского здоровья</span>
          <h1 id="ml-hero-title">Ваше самочувствие —<br /><em>в понятном контексте.</em></h1>
          <p>Отмечайте важное в своём ритме. Mira бережно собирает историю, чтобы вы могли замечать изменения со временем.</p>
          <div className="ml-hero-actions"><RegisterCta className="ml-button">Начать с Mira <ArrowRight /></RegisterCta></div>
          <span className="ml-private-note"><LockKeyhole /> Информационный сервис. Не заменяет врача.</span>
        </div>
        <TodayPreview />
      </section>

      <section className="ml-trust ml-shell" aria-label="Три принципа Mira">
        <article><span><CalendarDays /></span><div><strong>Ваш ритм</strong><p>Отмечайте столько, сколько нужно именно вам.</p></div></article>
        <article><span><ChartNoAxesCombined /></span><div><strong>Личные наблюдения</strong><p>Выводы появляются только при достаточном числе записей.</p></div></article>
        <article><span><ShieldCheck /></span><div><strong>Контроль у вас</strong><p>Вы решаете, что хранить, выгружать и с кем делиться.</p></div></article>
      </section>

      <section className="ml-section ml-how ml-shell" id="how" data-reveal>
        <div className="ml-section-heading"><span>Как это работает</span><h2>Три шага к лучшему пониманию себя</h2><p>Не нужно заполнять длинные анкеты: начните с одной короткой отметки в день.</p></div>
        <ol>{steps.map(([index, title, text]) => <li key={index}><span>{index}</span><div><strong>{title}</strong><p>{text}</p></div></li>)}</ol>
      </section>

      <section className="ml-life-map ml-shell" id="stages" data-reveal aria-labelledby="ml-life-title">
        <div className="ml-life-heading">
          <span className="ml-section-label">Одна Mira, разные периоды жизни</span>
          <h2 id="ml-life-title">Приложение меняется вместе с вами</h2>
          <p>Выбираете актуальный период — Mira показывает только нужные инструменты. История и личные наблюдения остаются с вами.</p>
        </div>
        <div className="ml-life-track" aria-label="Основные периоды жизни">
          {lifeStages.map(({ icon: Icon, title, text, tone }, index) => (
            <article className={`ml-life-stage is-${tone}`} key={title}>
              <span className="ml-life-index">0{index + 1}</span>
              <span className="ml-life-icon"><Icon aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="ml-life-journeys" aria-label="Сценарии, которые можно включить в нужный момент">
          <div><strong>Когда понадобится</strong><p>Это не отдельные приложения, а бережные сценарии внутри вашей истории.</p></div>
          <ul>
            {lifeJourneys.map(({ icon: Icon, title, text }) => <li key={title}><Icon aria-hidden="true" /><span><b>{title}</b><small>{text}</small></span></li>)}
          </ul>
        </div>
      </section>

      <section className="ml-signals ml-shell" id="signals" data-reveal>
        <div className="ml-section-heading"><span>Личные наблюдения</span><h2>Что Mira помогает замечать</h2><p>Это не диагнозы и не назначения — только понятный контекст для вашего самочувствия.</p></div>
        <div className="ml-signal-grid">
          <article><span><HeartPulse /></span><strong>Изменения энергии</strong><p>Когда усталость или ресурс повторяются в похожие дни цикла.</p></article>
          <article><span><ChartNoAxesCombined /></span><strong>Динамику симптомов</strong><p>Какие отметки встречаются чаще и как меняется их интенсивность.</p></article>
          <article><span><MoonStar /></span><strong>Сон и восстановление</strong><p>Как отдых соотносится с вашим настроением и самочувствием.</p></article>
        </div>
      </section>

      <section className="ml-privacy ml-shell" id="privacy" data-reveal>
        <div className="ml-privacy-symbol"><ShieldCheck /></div>
        <div><span className="ml-section-label">Ваша история — ваша</span><h2>Только вы решаете, что хранить и чем делиться</h2><p>В профиле можно выбрать данные для выгрузки, очистить отдельные записи или удалить аккаунт.</p><a href="/privacy">Подробнее о конфиденциальности <ArrowRight /></a></div>
      </section>

      <section className="ml-doctor ml-shell" id="doctor" data-reveal>
        <div className="ml-doctor-copy"><span className="ml-section-label">Отчёт для разговора с врачом</span><h2>Приходите не с воспоминаниями, а с аккуратной историей</h2><p>Выберите период и категории записей. Mira соберёт фактические данные в структурированную сводку.</p><ul><li><Check /> Выбранный период</li><li><Check /> Симптомы и самочувствие</li><li><Check /> Ваши заметки</li></ul><a className="ml-button-secondary" href="/analytics/report">Посмотреть пример отчёта <ArrowRight /></a></div>
        <ReportPreview />
      </section>

      <section className="ml-final ml-shell" data-reveal>
        <span><MoonStar /></span><h2>Будьте ближе к себе каждый день</h2><p>Mira рядом, чтобы бережно поддержать этот путь наблюдений.</p><RegisterCta className="ml-button">Начать с Mira <ArrowRight /></RegisterCta><small>Mira не ставит диагнозы и не заменяет консультацию врача.</small>
      </section>

      <footer className="ml-footer"><div className="ml-shell ml-footer-inner"><div><Logo /><p>Бережный дневник цикла и самочувствия.<br />Информационный сервис 18+.</p></div><nav aria-label="Навигация в подвале"><a href="#how">Как это работает</a><a href="#signals">Наблюдения</a><a href="/privacy">Конфиденциальность</a><a href="/terms">Условия использования</a></nav><p>© 2026 Mira</p></div></footer>
    </main>
  );
}
