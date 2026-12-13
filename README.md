# OneLife — сайт игры

Сайт тактической PvP игры **OneLife** (2–4 игрока, средневековое фэнтези): лендинг на Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui-стиль компонентов.

## Что изменилось по сравнению с прошлым состоянием репозитория

Раньше весь код лендинга хранился внутри `README.md` — проект нельзя было собрать и задеплоить: в репозитории не было `package.json`, `app/`, `components/`, публичных ассетов. Теперь README содержит документацию, а код перенесён в рабочую структуру Next.js.

## Структура

```
app/
  layout.tsx            # корневой layout, метаданные (ru), viewport, favicon
  page.tsx              # лендинг: hero, о игре, фракции, особенности, механики,
                        # компоненты, концепт-арт, видео, FAQ, покупка, подписка
  icon.svg              # favicon (App Router)
  globals.css           # Tailwind
  api/factions/route.ts # GET /api/factions — список фракций (JSON)
  api/subscribe/route.ts# POST /api/subscribe — валидация email подписчика
components/
  FactionCard.tsx       # карточка фракции
  ui/                   # button, card, input, accordion, tabs (shadcn-стиль)
lib/
  data.ts               # данные фракций, URL видеогайда
  utils.ts              # cn()
public/                 # logo.svg, background.svg, gameplay.svg, concept-art-*.svg
docs/
  design-references.md  # ссылки на фото реального набора игры (из patch-ветки)
```

## Запуск

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production-сборка
npm start        # production-сервер
```

Требования: Node.js >= 18.17.

## Известные TODO

- [ ] **Видеогайд**: URL в `lib/data.ts` (`VIDEO_EMBED_URL`) перенесён из старого кода как есть и, вероятно, содержит некорректный ID видео — заменить на актуальный.
- [ ] **Подписка**: `/api/subscribe` валидирует email, но не сохраняет его. Нужна интеграция с CRM/БД/рассылкой (на Vercel serverless запись в ФС недоступна).
- [ ] **Графика**: `public/*.svg` — тематические заглушки; заменить на реальные фото/арт набора (ссылки на фото собраны в `docs/design-references.md`).
- [ ] **Observability**: в patch-ветке был Sentry с placeholder-DSN (`your-sentry-dsn`) — это падало бы в рантайме, поэтому убрано. Подключить Sentry с реальным DSN из env-переменной при необходимости.
- [ ] **Мобильное меню**: навигация на мобильных скрыта (`hidden md:flex`), добавить burger-меню.

## Принципы работы с репозиторием

Изменения — только через отдельную ветку и Pull Request (правило ECOSYSTEM-AUDIT-HUB). Прямые коммиты в `main` не делать.
