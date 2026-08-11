# Mira

Mira — веб-приложение на Next.js для отслеживания цикла и самочувствия.

## Локальный запуск

Требования: Node.js 24 и npm.

```bash
git clone https://github.com/iskanderakhunov1993/new-mira.git
cd new-mira
npm install
cp .env.example .env.local
npm run dev
```

Приложение откроется по адресу [http://localhost:3000](http://localhost:3000).

## Supabase и база данных

Mira использует Supabase Auth для входа, Supabase PostgreSQL для постоянного хранения и Prisma для серверных запросов. Браузер не обращается к таблицам здоровья напрямую.

1. Создайте проект в Supabase.
2. В SQL Editor создайте отдельного пользователя Prisma по [официальной инструкции Supabase](https://supabase.com/docs/guides/database/prisma).
3. Скопируйте `.env.example` в `apps/web/.env.local` и заполните:
   - `NEXT_PUBLIC_SUPABASE_URL`;
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`;
   - `SUPABASE_SERVICE_ROLE_KEY`;
   - `DATABASE_URL` — transaction pooler, порт `6543`;
   - `DIRECT_URL` — session pooler, порт `5432`.
4. Никогда не добавляйте `.env.local` и service role key в Git.
5. Примените миграцию:

```bash
npm run db:deploy
```

6. В Supabase Auth добавьте разрешённые redirect URL:

```text
http://localhost:3000/auth/callback
https://mira-cycle.vercel.app/auth/callback
```

Для Vercel добавьте те же пять переменных в Settings → Environment Variables. Миграции запускаются отдельно перед production-деплоем.

Основные команды:

```bash
npm run dev      # локальная разработка
npm run lint     # проверка кода
npm run build    # production-сборка
```

## Продуктовая документация

- [Карта проекта для разработки](docs/PROJECT_MAP.md) — источник истины, архитектура, маршруты, данные, авторизация, команды и release checklist.
- [Блок «Полезное сегодня»](docs/specs/TODAY_CARDS.md) — логика четырёх карточек, условия показа, переходы, safety-ограничения и локальный preview-режим.
- [Спецификация расчётов](docs/specs/CALCULATION_SPEC.md) — правила расчёта цикла и прогнозов.
- [Правила безопасности](docs/specs/SAFETY_RULES.md) — сценарии боли, задержки и обильных месячных.
- [QA-матрица](docs/specs/QA_MATRIX.md) и [production checklist](docs/specs/PRODUCTION_CHECKLIST.md) — проверка основных flows перед релизом.

## Простой Git-flow

В проекте используется одна постоянная ветка:

- `main` — проверенная production-версия, автоматически публикуемая через Vercel.

Для отдельной задачи создаётся одна временная ветка:

- `feature/короткое-название` — новая возможность;
- `fix/короткое-название` — исправление ошибки;
- `docs/короткое-название` — только документация.
- `refactor/короткое-название` — улучшение кода без изменения поведения;
- `chore/короткое-название` — зависимости, инструменты и обслуживание.

После слияния временную ветку нужно удалить. Не создавайте дополнительные постоянные ветки и ветки с номерами версий.

### 1. Начало работы

Всегда начинайте с актуальной `main`:

```bash
git switch main
git pull origin main
git switch -c feature/profile-settings
```

Для исправления:

```bash
git switch main
git pull origin main
git switch -c fix/login-error
```

Названия пишем латиницей, маленькими буквами, слова разделяем дефисом.

### 2. Сохранение изменений

```bash
git status
git add <изменённые-файлы>
git commit -m "feat: add profile settings"
git push -u origin feature/profile-settings
```

Префиксы коммитов:

- `feat:` — новая возможность;
- `fix:` — исправление;
- `docs:` — документация;
- `refactor:` — улучшение кода без изменения поведения;
- `test:` — тесты;
- `chore:` — техническое обслуживание.

Сообщения пишем в формате `тип: короткое описание` на английском, например:

```text
feat: add cycle summary to today
fix: prevent duplicate period entries
docs: clarify release workflow
```

Один коммит должен содержать одно логическое изменение. Название ветки и номер версии в сообщение коммита добавлять не нужно.

Не добавляйте в Git `.env.local`, пароли, токены и ключи API.

### 3. Pull Request в `main`

На GitHub создайте Pull Request:

```text
feature/* или fix/* → main
```

Перед слиянием обязательно:

```bash
npm run lint
npm run build
```

Дождитесь успешных проверок GitHub Actions и Preview Deployment от Vercel, затем выполните merge и удалите временную ветку.

### 4. Production-деплой

После проверки и слияния Pull Request в `main` Vercel автоматически публикует новую production-версию:

[https://mira-cycle.vercel.app](https://mira-cycle.vercel.app)

Не коммитьте напрямую в `main` и не делайте production-деплой из временной ветки.

### 5. Срочное исправление production

```bash
git switch main
git pull origin main
git switch -c fix/short-description
```

Дальше создайте Pull Request `fix/* → main`. После проверок и слияния исправление автоматически попадёт в production.

## Версии и релизы

Mira использует [семантическое версионирование](https://semver.org/lang/ru/):

- `PATCH`, например `v1.3.1` — совместимое исправление;
- `MINOR`, например `v1.4.0` — новая совместимая возможность;
- `MAJOR`, например `v2.0.0` — несовместимое изменение продукта или API.

Текущая версия хранится в `apps/web/package.json`. Production-релиз отмечается Git-тегом только в полном формате `vMAJOR.MINOR.PATCH`.

Простой выпуск версии:

1. Слить проверенные изменения в `main`.
2. Обновить версию в `apps/web/package.json` и `package-lock.json`.
3. Создать и отправить тег, например `v1.4.0`.
4. Кратко описать пользовательские изменения в GitHub Release.

Не создавайте ветки `v1.4`, `release-1.4` и похожие. Версии — это теги, работа ведётся во временных `feature/*` и `fix/*`.

## Схема процесса

```text
feature/* ─┐
           ├─ Pull Request → CI + Preview → main → Vercel Production
fix/* ─────┘
```

## Правила, чтобы не запутаться

1. Одна задача — одна временная ветка.
2. Новая работа всегда начинается от свежей `main`.
3. В `main` изменения попадают только через Pull Request.
4. `main` должна собираться и проходить lint.
5. `main` всегда соответствует текущему production.
6. После слияния временная ветка удаляется.
7. Основная локальная копия проекта: `/Users/iskander/Documents/мира`.
