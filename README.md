# FinData Academy — путь Finance Data Analyst за 20 недель

Личная обучающая платформа для пути с нуля до **Finance / Data Analyst** (цель — Uzum Holding и похожие компании: финтех, банки, маркетплейсы Узбекистана).
Работает полностью в браузере и бесплатно хостится на GitHub Pages.

Мастер-план обучения — в [PLAN.md](PLAN.md).

## Что внутри

| Раздел | Что умеет |
|---|---|
| 🏠 Дашборд | текущая неделя, задачи, карта навыков, часы, серия дней |
| 🗺️ Роадмап | 21 неделя (0–20): теория, практика, результат недели, ресурсы, заметки |
| 📚 Уроки | 29 уроков: Excel, финансы и FP&A, статистика, SQL, Power BI/DAX, Python, карьера |
| 🗄️ SQL-песочница | настоящий PostgreSQL в браузере (PGlite) на базе маркетплейса с рассрочкой; 32 задачи с автопроверкой |
| 📗 Excel-тренажёр | 26 задач на формулы (движок HyperFormula) + калькуляторы: кредит, «рассрочка 0%», NPV/IRR, юнит-экономика, A/B-тест |
| 🐍 Python-песочница | Python + pandas в браузере (Pyodide), 14 задач с автопроверкой |
| ✅ Тесты | 7 тестов, 56 вопросов с объяснениями |
| 🧠 Справочник и карточки | 150+ формул, функций и метрик; интервальное повторение; экспорт в Anki |
| 🏅 Сертификаты | трекер бесплатных и платных сертификатов (PL-300, Google DA, HackerRank…) |
| 💼 Портфолио | 8 проектов с чек-листами |
| 📣 Бренд | KPI LinkedIn/Telegram/GitHub, банк идей постов, шаблоны сообщений |
| 🎯 Поиск работы | канбан откликов и банк вопросов собеседований |
| 📓 Дневник | учёт часов, тепловая карта активности |

Прогресс хранится в `localStorage` браузера. В «Настройках» есть экспорт и импорт JSON — делай бэкап регулярно.

## Запуск локально

Нужен Node.js 22+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # сборка в dist/
npm run check:content   # проверить, что все эталонные решения SQL и Excel работают
```

## Публикация на GitHub Pages

1. Создай репозиторий на GitHub (например, `findata-academy`) и запушь код в ветку `main`.
2. В репозитории: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` соберёт и опубликует сайт при каждом пуше.
4. Сайт будет доступен по адресу `https://<username>.github.io/<repo>/`.

Роутинг через `#` и `base: './'` — сайт работает из любой подпапки без настройки.

## Как дополнять контент

- **Урок** — новый файл `src/data/lessons/<id>.md` с шапкой:
  ```
  ---
  module: sql            # excel | finance | stats | sql | powerbi | python | career
  title: Название урока
  minutes: 30
  order: 45              # порядок внутри модуля
  ---
  ```
- **Неделя роадмапа** — `src/data/roadmap.ts`
- **SQL-задачи и учебная база** — `src/data/sqlTasks.ts`
- **Excel-задачи** — `src/data/excelTasks.ts`
- **Python-задачи** — `src/data/pyTasks.ts`
- **Тесты** — `src/data/quizzes.ts`
- **Справочник** — `src/data/reference.ts`
- **Сертификаты, проекты, шаблоны** — `src/data/career.ts`

## Стек

Vite · React · TypeScript · Tailwind CSS · PGlite (PostgreSQL WASM) · Pyodide · HyperFormula · react-markdown

Данные в SQL- и Python-песочницах синтетические и не относятся к реальным компаниям.
