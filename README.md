# Соль Русского Севера — демо редизайна

React + TypeScript + SCSS-модули, сборка Vite. Все данные — моки (`src/data/mock.ts`).

## Запуск

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # сборка в dist/
npm run preview   # посмотреть сборку локально
```

## Публикация на GitHub Pages

1. Залейте репозиторий на GitHub (ветка `main`).
2. Settings → Pages → Source: **GitHub Actions**.
3. Каждый пуш в `main` собирает и публикует сайт (`.github/workflows/deploy.yml`).

`base: './'` в `vite.config.ts` — пути относительные, сайт работает под любым именем репозитория.

## Структура

```
src/
  data/mock.ts                 — товары, тексты, контакты (моки)
  components/
    SaltStory/                 — scroll-анимация «Как рождается соль»
      geometry.ts              — координаты сцены из макета + тайминг (десктоп/мобайл)
      math.ts                  — easing, генерация крупинок
      SaltStory.tsx            — сцена: экскаватор → поток соли → баночка → название бренда
    sections/                  — Header, Hero, Catalog, Steps, About, Know, Consult, Social, Partners, Newsletter, Footer
    ui/                        — Button, Eyebrow, Reveal
  styles/_tokens.scss          — цвета, шрифты, брейкпоинты, миксины
```

## Анимация «Как рождается соль»

Привязана к скроллу: фронт падающей соли держится на ~62% высоты окна.
Экскаватор зачерпывает соль из горы, отъезжает (гора уезжает влево — «панорама»),
высыпает соль; соль падает по центру, слева и справа проявляются строки истории,
баночка наполняется, крышка защёлкивается, буквы названия бренда поднимаются.
Тайминг правится в `geometry.ts` → поле `t`. При `prefers-reduced-motion` показывается
статичная композиция как в макете.
