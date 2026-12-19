# Nadia Cryptos — Risk Calculator

Калькулятор позиции, риска и потенциальной прибыли для прохождения проп-челленджа.
React 18 + Vite 5.

## Запуск локально

```bash
npm install
npm run dev
```

Откройте адрес, который покажет Vite (обычно http://localhost:5173).

## Сборка

```bash
npm run build     # готовый сайт в папке dist
npm run preview   # локальный просмотр сборки
```

## Публикация на Vercel

1. Загрузите проект на GitHub.
2. На vercel.com нажмите **Add New → Project** и выберите репозиторий.
3. Vercel сам определит Vite (Build: `npm run build`, Output: `dist`). Нажмите **Deploy**.

## Допущения расчёта

Линейный USDT-контракт. Комиссии, проскальзывание и funding не учитываются.
