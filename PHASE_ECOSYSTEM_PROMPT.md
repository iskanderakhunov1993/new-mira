# ПРОМПТ: Реализация экосистемы женского здоровья Mira — 6 категорий жизненного цикла

## Контекст проекта
Проект: Mira — веб-приложение на Next.js для отслеживания цикла и самочувствия.
Стек: Next.js 15 (App Router), TypeScript, Tailwind CSS, Prisma ORM, Supabase (PostgreSQL + Auth), shadcn/ui.
Репозиторий: https://github.com/iskanderakhunov1993/new-mira
Текущее состояние: приложение трекает цикл, самочувствие, имеет блок "Полезное сегодня", расчёты прогнозов, правила безопасности.

## Задача
Превратить текущий однофазный трекер цикла в экосистему с 6 категориями жизненного цикла. 
Реализовать: онбординг с определением категории, переключение категорий, отдельные дашборды под каждую категорию, отдельные логи и метрики.

## 1. БАЗА ДАННЫХ (Prisma schema)

### 1.1 Добавить enum и поля в User
```prisma
enum UserPhase {
  FIRST_CYCLES      // 13-18 лет, первые циклы, до сексуальной активности
  ACTIVE_CYCLE      // 18-35, регулярный цикл + секс + контрацепция
  PRE_PREGNANCY     // планирование беременности
  PREGNANCY         // беременность + послеродовое восстановление
  PERIMENOPAUSE     // перименопауза 40-51
  POST_MENOPAUSE    // менопауза и постменопауза 51+
}

model User {
  id              String    @id @default(uuid())
  email           String    @unique
  name            String?
  birthDate       DateTime?
  phase           UserPhase @default(ACTIVE_CYCLE)
  phaseSince      DateTime? // когда перешла в текущую фазу
  phaseHistory    PhaseHistory[]
  onboardingDone  Boolean   @default(false)
  onboardingData  Json?     // ответы на вопросы онбординга
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  // существующие связи сохранить
  cycleLogs       CycleLog[]
  symptomLogs     SymptomLog[]
  // ... остальные существующие связи
}
```

### 1.2 Добавить таблицу истории переходов
```prisma
model PhaseHistory {
  id        String    @id @default(uuid())
  userId    String
  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  fromPhase UserPhase
  toPhase   UserPhase
  reason    String?   // причина перехода
  createdAt DateTime  @default(now())
}
```

### 1.3 Добавить специфичные таблицы под категории

**Для PRE_PREGNANCY:**
```prisma
model FertilityLog {
  id              String   @id @default(uuid())
  userId          String
  date            DateTime
  basalTemp       Float?   // базальная температура
  lhTestResult    String?  // положительный/отрицательный/слабый
  cervicalMucus   String?  // сухая/липкая/эластичная/водянистая
  vitaminsTaken   String[] // какие витамины приняты
  folateMg        Int?     // фолиевая кислота, мкг
  partnerLog      Boolean? // лог партнёра
  notes           String?
  createdAt       DateTime @default(now())
}
```

**Для PREGNANCY:**
```prisma
model PregnancyLog {
  id              String   @id @default(uuid())
  userId          String
  date            DateTime
  week            Int      // неделя беременности
  trimester       Int      // 1, 2, 3
  weight          Float?
  bloodPressure   String?  // "120/80"
  fetalMovements  Int?     // количество шевелений
  hemoglobin      Float?
  moodScore       Int?     // 1-10
  sleepHours      Float?
  symptoms        String[]
  vitamins        String[]
  doctorVisit     Boolean  @default(false)
  notes           String?
  createdAt       DateTime @default(now())
}

model PregnancyProfile {
  id              String   @id @default(uuid())
  userId          String   @unique
  dueDate         DateTime?
  conceptionDate  DateTime?
  pregnancyNumber Int      @default(1)
  deliveryType    String?  // планируемый способ родов
  createdAt       DateTime @default(now())
}
```

**Для PERIMENOPAUSE / POST_MENOPAUSE:**
```prisma
model MenopauseLog {
  id                String   @id @default(uuid())
  userId            String
  date              DateTime
  hotFlashesCount   Int?     // количество приливов
  hotFlashIntensity Int?     // 1-10
  nightSweats       Boolean?
  sleepQuality      Int?     // 1-10
  vaginalDryness    Int?     // 1-10
  moodSwings        Boolean?
  libido            Int?     // 1-10
  hrtTaken          Boolean?
  hrtType           String?  // тип HRT
  weight            Float?
  boneDensity       Float?   // если есть данные
  notes             String?
  createdAt         DateTime @default(now())
}
```

**Для FIRST_CYCLES (образовательный прогресс):**
```prisma
model EducationProgress {
  id          String   @id @default(uuid())
  userId      String
  topicId     String   // идентификатор темы
  topicName   String
  completed   Boolean  @default(false)
  completedAt DateTime?
  createdAt   DateTime @default(now())
}
```

### 1.4 Создать и применить миграцию
- Сгенерировать миграцию: `npx prisma migrate dev --name add_user_phases`
- Обновить типы Prisma: `npx prisma generate`

---

## 2. ОНБОРДИНГ (новый flow)

### 2.1 Маршрут
- `/onboarding` — защищённый роут, доступен только если `onboardingDone = false`
- После завершения онбординга редирект на `/dashboard`
- Если `onboardingDone = true` — редирект с `/onboarding` на `/dashboard`

### 2.2 Структура визарда (6 шагов)
Шаг 1: Возраст (date picker или input)
Шаг 2: Цель (radio group):
  - Просто трекать цикл
  - Планирую беременность
  - Уже беременна
  - Меня беспокоит ПМС / боль
  - Мне 40+ и цикл изменился
  - Мне 50+ / менопауза
  - Я подросток, только начала

Шаг 3: Статус цикла (radio):
  - Регулярный (±3 дня)
  - Нерегулярный
  - Первый год
  - Нет цикла (беременность / менопауза)

Шаг 4: Контрацепция / сексуальная активность (checkbox):
  - Не активна
  - Презерватив
  - Гормональная
  - ВМС
  - Календарный метод
  - Не использую

Шаг 5: Топ-3 симптома (multi-select chips):
  - Боль при менструации
  - ПМС / раздражительность
  - Нерегулярность
  - Обильные выделения
  - Пропуски цикла
  - Приливы жара
  - Сухость
  - Проблемы со сном
  - Другое

Шаг 6: Подтверждение категории
- Показать определённую категорию с описанием
- Кнопка "Всё верно" → сохранить в БД, редирект на дашборд
- Кнопка "Изменить" → вернуться к шагу 1

### 2.3 Алгоритм определения категории (server action)
```typescript
function determinePhase(data: OnboardingData): UserPhase {
  if (data.age >= 13 && data.age <= 18 && data.goal === 'teen') 
    return 'FIRST_CYCLES';
  if (data.pregnant) 
    return 'PREGNANCY';
  if (data.planningPregnancy) 
    return 'PRE_PREGNANCY';
  if (data.age >= 51 || (data.age >= 45 && data.noCycle && data.goal === 'menopause')) 
    return 'POST_MENOPAUSE';
  if (data.age >= 40 && data.irregular && data.hotFlashes) 
    return 'PERIMENOPAUSE';
  return 'ACTIVE_CYCLE';
}
```

---

## 3. ДАШБОРДЫ ПОД КАТЕГОРИИ

### 3.1 Общий шаблон дашборда
Все 6 категорий используют единый layout:
```
┌─────────────────────────────────────┐
│  Header: категория + переключатель  │
│  (dropdown или segmented control)   │
├─────────────────────────────────────┤
│  Карточка "Сегодня"                 │
│  — день цикла / неделя беременности │
│  — что логировать                   │
│  — прогноз / инсайт                 │
├─────────────────────────────────────┤
│  Быстрый лог (3-5 кнопок-чипсов)    │
├─────────────────────────────────────┤
│  График / календарь / таймлайн      │
├─────────────────────────────────────┤
│  "Полезное сегодня" (2-4 карточки)  │
├─────────────────────────────────────┤
│  Bottom nav:                        │
│  Дневник | Метрики | Знания | Профиль│
└─────────────────────────────────────┘
```

### 3.2 Отличия по категориям

**FIRST_CYCLES:**
- Календарь: упрощённый, без овуляции
- Быстрый лог: боль, настроение, сон, активность
- Полезное сегодня: образовательные карточки ("День 3: что нормально", "Гигиена", "Когда к врачу")
- Нет трекинга овуляции, нет секса
- Раздел "Школа периода" — 10 тем, прогресс-бар

**ACTIVE_CYCLE:**
- Текущий функционал Mira (сохранить как есть)
- Добавить: трекинг овуляции, контрацепции, сексуальный дневник
- Полезное сегодня: фертильное окно, ПМС-прогноз, совет по контрацепции

**PRE_PREGNANCY:**
- Календарь: фертильное окно + овуляция (яркое выделение)
- Быстрый лог: температура, тест на овуляцию, витамины, половой акт
- Полезное сегодня: чек-лист подготовки, напоминание о фолиевой кислоте, совет по анализам
- График: кривая базальной температуры + LH

**PREGNANCY:**
- Календарь → триместровый трекер (неделя + день)
- Быстрый лог: вес, шевеления, АД, сон, симптомы
- Полезное сегодня: развитие плода по неделям, чек-лист анализов, подготовка к родам
- Раздел "Подготовка к родам" — чек-листы
- После родов: автопереход в "Послеродовое восстановление" (sub-phase внутри PREGNANCY)

**PERIMENOPAUSE:**
- Календарь: нерегулярный, без прогноза овуляции
- Быстрый лог: приливы (время + интенсивность), сон, настроение, вес
- Полезное сегодня: совет по сну, кальций, HRT-информация
- График: частота приливов по неделям

**POST_MENOPAUSE:**
- Нет календаря цикла
- Дашборд: метрики здоровья (вес, АД, сон, настроение)
- Быстрый лог: приём препаратов, витамины, активность, симптомы
- Полезное сегодня: кости, сердце, когнитивка, интимное здоровье
- Раздел "Консультации" — напоминания о визитах к врачу

---

## 4. API / SERVER ACTIONS

### 4.1 Онбординг
```typescript
// app/actions/onboarding.ts
export async function completeOnboarding(data: OnboardingData): Promise<{ phase: UserPhase }>
export async function getOnboardingStatus(): Promise<{ done: boolean; phase?: UserPhase }>
```

### 4.2 Переключение категории
```typescript
// app/actions/phase.ts
export async function switchPhase(newPhase: UserPhase, reason?: string): Promise<void>
// — сохраняет в PhaseHistory, обновляет User.phase
// — доступно из настроек профиля
```

### 4.3 Логи под категории
```typescript
// app/actions/logs.ts
export async function createCycleLog(data: CycleLogData) // для ACTIVE_CYCLE, FIRST_CYCLES
export async function createFertilityLog(data: FertilityLogData) // для PRE_PREGNANCY
export async function createPregnancyLog(data: PregnancyLogData) // для PREGNANCY
export async function createMenopauseLog(data: MenopauseLogData) // для PERIMENOPAUSE, POST_MENOPAUSE
```

### 4.4 Дашборд
```typescript
// app/actions/dashboard.ts
export async function getDashboardData(): Promise<DashboardData>
// — возвращает разные данные в зависимости от user.phase
// — unified response type с discriminated union
```

---

## 5. КОМПОНЕНТЫ (React + TypeScript)

### 5.1 Переключатель категории
```tsx
// components/phase/PhaseSwitcher.tsx
// Dropdown или Drawer с 6 категориями
// Показывает текущую + позволяет переключиться
// При переключении: подтверждающий диалог + reason input
```

### 5.2 Условный рендеринг дашборда
```tsx
// app/dashboard/page.tsx
export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user.onboardingDone) redirect('/onboarding');
  
  return (
    <DashboardLayout phase={user.phase}>
      <PhaseDashboard phase={user.phase} />
    </DashboardLayout>
  );
}

// components/dashboard/PhaseDashboard.tsx
function PhaseDashboard({ phase }: { phase: UserPhase }) {
  switch (phase) {
    case 'FIRST_CYCLES': return <FirstCyclesDashboard />;
    case 'ACTIVE_CYCLE': return <ActiveCycleDashboard />;
    case 'PRE_PREGNANCY': return <PrePregnancyDashboard />;
    case 'PREGNANCY': return <PregnancyDashboard />;
    case 'PERIMENOPAUSE': return <PerimenopauseDashboard />;
    case 'POST_MENOPAUSE': return <PostMenopauseDashboard />;
  }
}
```

### 5.3 Онбординг-визард
```tsx
// app/onboarding/page.tsx + components/onboarding/OnboardingWizard.tsx
// — useReducer для состояния шагов
// — Progress indicator (6 шагов)
// — Валидация на каждом шаге
// — Анимация переходов (Framer Motion или CSS transitions)
```

---

## 6. БЕЗОПАСНОСТЬ И EDGE CASES

### 6.1 Правила безопасности по категориям
- **FIRST_CYCLES:** пропуск 3+ месяцев = норма (первые 2 года), но алерт "Если боль сильная — к врачу"
- **ACTIVE_CYCLE:** пропуск 3+ месяцев = алерт "Запишитесь к гинекологу"
- **PREGNANCY:** кровотечение, головная боль, отёки = красный алерт "Срочно к врачу"
- **PERIMENOPAUSE:** пропуски норма, но обильное кровотечение = алерт
- **POST_MENOPAUSE:** любое кровотечение = красный алерт "Срочно к врачу"

### 6.2 Автопереходы
- Из PRE_PREGNANCY в PREGNANCY: положительный тест / ввод даты зачатия → предложить переключение
- Из PREGNANCY в ACTIVE_CYCLE: 6 месяцев после родов + восстановление цикла → предложить переключение
- Из ACTIVE_CYCLE в PERIMENOPAUSE: возраст 40+ + 3 нерегулярных цикла подряд → мягкое предложение

### 6.3 Middleware
- Защита роутов: `/onboarding` доступен только если не пройден, `/dashboard` только если пройден
- Проверка phase в layout — если phase изменилась на сервере, обновить клиент

---

## 7. ТЕСТИРОВАНИЕ

### 7.1 Unit-тесты
- Алгоритм определения категории (все комбинации возраста + цели + симптомов)
- Валидация данных онбординга

### 7.2 E2E-тесты (Playwright)
- Полный flow онбординга для каждой из 6 категорий
- Переключение категории из настроек
- Создание логов в каждой категории

---

## 8. ПОРЯДОК РЕАЛИЗАЦИИ (приоритеты)

**Этап 1 (MVP):**
1. Добавить `UserPhase` enum и поля в Prisma
2. Создать онбординг-визард (6 шагов)
3. Сделать условный рендеринг: 6 заглушек-дашбордов с разными заголовками
4. Переключатель категории в настройках

**Этап 2:**
5. Реализовать полноценный дашборд ACTIVE_CYCLE (текущий функционал)
6. Реализовать дашборд FIRST_CYCLES (упрощённый + образование)
7. Реализовать дашборд PRE_PREGNANCY (фертильность + витамины)

**Этап 3:**
8. Реализовать дашборд PREGNANCY (триместры + шевеления)
9. Реализовать дашборды PERIMENOPAUSE и POST_MENOPAUSE
10. Добавить специфичные таблицы (FertilityLog, PregnancyLog, MenopauseLog)

**Этап 4:**
11. Полезное сегодня под каждую категорию
12. База знаний (статьи) с фильтрацией по категории
13. Алерты безопасности под каждую категорию

---

## 9. ТРЕБОВАНИЯ К КОДУ

- TypeScript: строгая типизация, нет `any`
- Prisma: все запросы через серверные экшены, нет прямого доступа из браузера
- Next.js: App Router, Server Components по умолчанию, Client Components только для интерактива
- Tailwind: используем существующую дизайн-систему проекта
- UI: shadcn/ui компоненты (Button, Card, Dialog, Select, Tabs, Progress)
- Формы: React Hook Form + Zod валидация
- Состояние: React Context для глобального состояния фазы, Server Actions для данных

---

## 10. ПРИМЕЧАНИЯ

- НЕ удалять существующий функционал трекинга цикла — он станет дашбордом ACTIVE_CYCLE
- Сохранить текущие URL: `/calendar`, `/symptoms`, `/settings` — добавить новые: `/onboarding`, `/dashboard`
- Все существующие данные пользователей (cycleLogs, symptomLogs) должны остаться валидными
- Миграция должна быть обратно совместимой: существующие пользователи получают phase = ACTIVE_CYCLE, onboardingDone = true
