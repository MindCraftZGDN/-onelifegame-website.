# OneLife — сайт игры

Сайт тактической PvP игры **OneLife** (2–4 игрока, средневековое фэнтези): Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui-стиль компонентов. Страницы: лендинг, `/rules` (краткий обзор правил) и `/privacy` (политика конфиденциальности).

## Структура

```
app/
  layout.tsx            # метаданные (SEO/OG/Twitter), опциональная Яндекс.Метрика (env)
  page.tsx              # лендинг: hero, о игре, фракции, особенности, механики,
                        # компоненты, арт игры (по 2 иллюстрации на фракцию + 2 схемы поля), видео,
                        # FAQ (7), покупка, подписка с чекбоксом согласия + JSON-LD
  rules/page.tsx        # страница «Правила игры»: цель, отряды, карты, тайлы, артефакты;
                        # кнопка «Распечатать обзор» + print-стили (ч/б, без шапки)
  privacy/page.tsx      # политика конфиденциальности (что и зачем собираем)
  error.tsx             # граница ошибок с кнопкой «Попробовать снова»
  not-found.tsx         # страница 404
  robots.ts             # /robots.txt
  sitemap.ts            # /sitemap.xml (главная + /rules + /privacy)
  manifest.ts           # /manifest.webmanifest (PWA-манифест)
  icon.svg              # favicon
  globals.css           # Tailwind, плавный скролл
  api/factions/route.ts # GET /api/factions
  api/subscribe/route.ts# POST — валидация и сохранение подписчика;
                        # GET (только с ADMIN_API_KEY) — выгрузка списка
components/
  site-header.tsx       # шапка с навигацией (анкеры лендинга + /rules), burger-меню
  site-footer.tsx       # подвал
  FactionCard.tsx       # карточка фракции: арт + название + описание
  print-button.tsx       # кнопка window.print() для страницы правил
  ui/                   # button, card, input, accordion, tabs (shadcn-стиль)
lib/
  data.ts               # фракции (вкл. art-обложки), URL видеогайда (env NEXT_PUBLIC_VIDEO_EMBED_URL)
  subscribers.ts        # хранилище подписчиков: Upstash Redis (REST) → JSON-файл → память,
                        # дедупликация, атомарная запись, флаг backend
  site.ts               # публичный URL сайта (env NEXT_PUBLIC_SITE_URL)
  utils.ts              # cn()
public/                 # logo.svg, background.svg, gameplay.svg (карта поля),
                        # og.png; art/ — арты и схемы (БЕЗ git, см. npm run art)
scripts/
  smoke.mjs             # smoke-тесты прод-сборки (21 проверка)
  fetch_art.mjs         # загрузка исходников арта из GitHub user-attachments
  process_art.py        # нарезка арта в public/art/ (PIL, JPEG, max 1400px)
  art.manifest.json     # соответствие CDN-ссылок и локальных имён арта
  make_gameplay_svg.py  # генерация public/gameplay.svg (схема поля)
  make_og.py            # генерация public/og.png (PIL)
tests/
  subscribers.test.ts   # юнит-тесты хранилища (node --test, type stripping)
docs/
  design-references.md  # фото реального набора игры (из patch-ветки)
.github/
  workflows/ci.yml      # CI: install → test → build → smoke на push и PR
  workflows/assets.yml  # регенерация og.png/gameplay.svg из скриптов и коммит
.env.example            # образец переменных окружения с комментариями
vercel.json             # security-заголовки + buildCommand (арт перед сборкой)
```

## Запуск

```bash
npm install
npm run art      # подтянуть арты из CDN в public/art/ (нужен python3 + PIL)
npm run dev      # http://localhost:3000
npm run build    # production-сборка
npm start        # production-сервер
npm test         # юнит-тесты (Node 22+ / 24, type stripping)
npm run smoke    # smoke-тесты (сначала npm run build)
```

Требования: Node.js >= 23.6 (см. `engines` в package.json — юнит-тесты
используют встроенный type-stripping). Переменные окружения — см. `.env.example`.

## Подписка на новости

`POST /api/subscribe` валидирует email и сохраняет подписчика. На лендинге
форма подписки требует отметить чекбокс согласия и ссылается на `/privacy`.
Цепочка бэкендов (первый доступный):

1. **Upstash Redis** — если заданы `UPSTASH_REDIS_REST_URL` и
   `UPSTASH_REDIS_REST_TOKEN`; дедупликация через атомарный HSETNX;
2. **JSON-файл** — `.data/subscribers.json` (каталог в .gitignore),
   атомарная запись tmp+rename, сериализация параллельных запросов;
3. **Память процесса** — если ФС недоступна (serverless).

В ответе `backend` сообщает, какой бэкенд использован, `persisted:false`
означает, что данные живёт только в памяти. Выгрузка списка —
`GET /api/subscribe` с `Authorization: Bearer <ADMIN_API_KEY>`; без ключа — 401.

## Известные TODO

- [x] **Видеогайд**: URL плеера в env `NEXT_PUBLIC_VIDEO_EMBED_URL`; без него — заглушка. Осталось подставить реальный ID видео (11 символов).
- [x] **Подписка**: дедупликация + цепочка бэкендов (Redis/файл/память); для Vercel-прода — задать Upstash-переменные.
- [x] **SEO**: метаданные, og.png, robots, sitemap, JSON-LD (BoardGame + FAQPage), страница /rules.
- [x] **Графика**: арты фракций и схемы поля из patch-ветки интегрированы в галерею «Арт игры» (alt-тексты по VLM). Ассеты не в git — CI подтягивает их по `art.manifest.json` (см. шаг Fetch art assets). Осталось: `background.svg` — плейсхолдер; фото физического прототипа — всё ещё ждём от владельца.
- [ ] **Observability**: подключить Sentry с реальным DSN из env при необходимости.
- [x] **Мобильное меню**: burger-меню с aria-атрибутами.
- [x] **Доступность**: skip-link «Перейти к содержимому», `MotionConfig reducedMotion="user"` (framer-motion), aria-live для статусов формы, focus-visible в навигации.
- [x] **Конфиденциальность**: чекбокс согласия на подписке + страница `/privacy` (только факты: email, хранение, Метрика по env).
- [x] **PWA-манифест**: `app/manifest.ts` → `/manifest.webmanifest` (иконка logo.svg, тёмная тема).
- [x] **Деплой-заголовки**: `vercel.json` (nosniff, SAMEORIGIN, referrer-policy, permissions-policy).
- [x] **Печать правил**: /rules печатается в ч/б (шапка/подвал/CTA скрыты, break-inside у секций).
- [ ] **Контент**: фото реального физического набора и скриншоты живых партий (в patch-ветке — цифровой арт и схемы, не фото картона).

## CI

`.github/workflows/ci.yml` — на каждый push/PR: `npm install` → `npm test` → `npm run art` (подтянуть арты из CDN) → `npm run build` → `npm run smoke` на Node 24.

`.github/workflows/assets.yml` — после пуша в main перегенерирует `public/og.png` и `public/gameplay.svg` из скриптов (`scripts/make_og.py`, `scripts/make_gameplay_svg.py`) и коммитит их в репозиторий, если содержимое изменилось. Бинарники не хранятся в ветках разработки — они восстанавливаются из исходников.

## Принципы работы с репозиторием

На этапе бутстрапа изменения шли через ветку и Pull Request (правило ECOSYSTEM-AUDIT-HUB). По решению владельца репозитория правило отменено: рутинные изменения (контент, мелкие правки, отдельные фичи) публикуются прямыми коммитами в `main`, каждый пакет правок — одним коммитом. Ветки и PR остаются для крупных переработок, мерж выполняется без ручных подтверждений со стороны владельца.
