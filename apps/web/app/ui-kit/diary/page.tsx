import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Droplet, Minus, NotebookPen, Pill, Plus, Scale, Thermometer } from "lucide-react";
import { symptomGroups, SymptomIcon } from "@/lib/symptom-catalog";

export const metadata: Metadata = {
  title: "Дневник и симптомы · Mira UI Kit",
  description: "Каталог быстрых отметок, симптомов, тестов и health-контролов Mira.",
};

const quickFeelings = ["Чувствительная грудь", "Усталость", "Перепады настроения", "Вздутие"];

const controlRows = [
  { title: "Вес", hint: "Укажите свой вес", action: "Показать динамику", icon: Scale, tone: "slate" },
  { title: "Базальная температура", hint: "После пробуждения, до подъёма", action: "Показать динамику", icon: Thermometer, tone: "purple" },
  { title: "Заметки", hint: "Что ещё важно запомнить об этом дне?", action: "Добавить заметку", icon: NotebookPen, tone: "green" },
] as const;

export default function UiKitDiaryPage() {
  return <main className="mira-ui-kit uik-diary-page">
    <header className="uik-topbar"><Link href="/ui-kit"><ArrowLeft />UI Kit</Link><span>Дневник · компоненты</span></header>

    <section className="uik-diary-hero">
      <span>Каталог ежедневных отметок</span>
      <h1>Дневник<br /><em>Mira</em></h1>
      <p>Реальные компоненты дневника в одном месте: быстрые состояния, категории, тесты, лекарства и измерения.</p>
      <nav aria-label="Разделы каталога"><a href="#quick">Быстрые</a><a href="#categories">Категории</a><a href="#health-controls">Контролы</a></nav>
    </section>

    <section className="uik-diary-section" id="quick">
      <header><div><small>01 · Быстрый ввод</small><h2>Как вы себя чувствуете?</h2></div><p>Частые состояния показываются первыми. Иконка всегда сопровождается текстом.</p></header>
      <div className="uik-quick-feelings">{quickFeelings.map((label) => <button type="button" aria-pressed="false" key={label}><i><SymptomIcon label={label} /></i><span>{label}</span></button>)}</div>
    </section>

    <section className="uik-diary-section" id="categories">
      <header><div><small>02 · Multi-select chips</small><h2>Категории дневника</h2></div><p>Цвет помогает ориентироваться в группе, но не обозначает тяжесть состояния.</p></header>
      <div className="uik-diary-catalog">{symptomGroups.map((group) => {
        const GroupIcon = group.icon;
        return <article className={`tone-${group.uiTone}`} key={group.id}>
          <header><span><GroupIcon /></span><div><h3>{group.title}</h3><p>{group.description}</p></div><small>{group.options.length}</small></header>
          <div className="uik-diary-chips">{group.options.map((label) => <button type="button" aria-pressed="false" key={label}><i><SymptomIcon label={label} /></i><span>{label}</span></button>)}</div>
        </article>;
      })}</div>
    </section>

    <section className="uik-diary-section" id="health-controls">
      <header><div><small>03 · Health controls</small><h2>Показатели и действия</h2></div><p>Отдельные контролы для значений, которые нельзя сводить к обычному chip.</p></header>
      <div className="uik-health-control-grid">
        <article className="uik-water-control"><header><span><Droplet /></span><h3>Вода</h3><div><button type="button" aria-label="Уменьшить воду"><Minus /></button><strong>0 / 2,25 л</strong><button type="button" aria-label="Добавить воду"><Plus /></button></div></header><footer>Настройки и напоминания <ChevronRight /></footer></article>
        <article className="uik-medication-control"><header><span><Pill /></span><div><h3>Другие лекарства</h3><p>Фиксируется только фактический приём</p></div></header><button type="button"><Plus />Добавить препарат</button><footer>Настроить напоминания <ChevronRight /></footer></article>
        {controlRows.map(({ title, hint, action, icon: Icon, tone }) => <article className={`uik-measure-control tone-${tone}`} key={title}><header><span><Icon /></span><h3>{title}</h3><button type="button" aria-label={`Добавить: ${title}`}><Plus /></button></header><p>{hint}</p><footer>{action}<ChevronRight /></footer></article>)}
      </div>
    </section>

    <aside className="uik-diary-safety"><strong>Правило приватности</strong><p>Интимные отметки остаются отдельной категорией и не включаются в отчёт врачу автоматически.</p></aside>
  </main>;
}
