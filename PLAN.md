# 🎯 Finance Data Analyst за 20 недель — мастер-план

> Цель: за 4–5 месяцев с нуля дойти до уровня **Junior+ Finance / Data Analyst**, собрать портфолио и личный бренд так, чтобы рекрутеры **Uzum Holding** (Uzum Market, Uzum Bank, Uzum Nasiya, Uzum Tezkor) и похожих компаний (банки и финтех Узбекистана, маркетплейсы, телеком) писали первыми.
>
> Этот документ — «скелет» будущей платформы: каждый модуль ниже станет разделом веб-приложения с теорией, практикой, тренажёрами и трекером прогресса.

---

## Содержание

1. [Целевая роль: что реально требуют в Uzum](#1-целевая-роль-что-реально-требуют-в-uzum)
2. [Формат обучения и нагрузка](#2-формат-обучения-и-нагрузка)
3. [Карта навыков](#3-карта-навыков)
4. [Неделя 0 — подготовка](#4-неделя-0--подготовка-34-дня)
5. [Месяц 1 — Excel, финансы, статистика](#5-месяц-1--excel-для-аналитика--основы-финансов--статистика)
6. [Месяц 2 — SQL (PostgreSQL, Oracle, ClickHouse)](#6-месяц-2--sql-postgresql--oracle--clickhouse)
7. [Месяц 3 — Power BI и финансовая аналитика](#7-месяц-3--power-bi--финансовая-аналитика)
8. [Месяц 4 — Python и прикладная статистика](#8-месяц-4--python-для-анализа-данных--статистика)
9. [Месяц 5 — портфолио, сертификаты, поиск работы](#9-месяц-5--capstone-сертификаты-трудоустройство)
10. [Сертификаты: бесплатные и платные](#10-сертификаты-бесплатные-и-платные)
11. [Портфолио-проекты](#11-портфолио-проекты)
12. [Личный бренд: чтобы компания вышла на тебя сама](#12-личный-бренд-чтобы-компания-вышла-на-тебя-сама)
13. [Подготовка к собеседованиям](#13-подготовка-к-собеседованиям)
14. [Справочник формул и метрик](#14-справочник-формул-и-метрик-для-заучивания)
15. [Библиотека ресурсов](#15-библиотека-ресурсов)
16. [KPI прогресса и чек-листы](#16-kpi-прогресса-и-контрольные-точки)
17. [Архитектура будущей платформы](#17-архитектура-будущей-платформы-web-app-на-github-pages)

---

## 1. Целевая роль: что реально требуют в Uzum

Ниже требования из вакансий Uzum и похожих позиций, найденных в декабре 2026 года (hh.ru, Habr Career, агрегаторы):

| Вакансия (Uzum) | Что требуют |
|---|---|
| Data Analyst, Uzum Market | SQL, Python (pandas, numpy), Apache Airflow; ClickHouse и PostgreSQL как плюс |
| Data Analyst (Collection), Uzum | SQL (PostgreSQL, MS SQL Server, ClickHouse), Python, Power BI / Looker Studio / Qlik / Tableau, Excel |
| BI Analyst, Uzum Nasiya | BI-инструменты, SQL, метрики рассрочки и кредитов |
| Финансовый бизнес-партнёр, Uzum | на собеседовании проверяют **сложные SQL-запросы для финансовой отчётности** |
| Аналитик данных, Uzum (общий стек) | SQL, Python, pandas, Superset, Power BI, статистика (нужно понимать математическую основу выводов) |

**Вывод: приоритет навыков для Uzum**

1. **SQL** — главный навык. Без него не пройти ни одно собеседование. Диалекты: PostgreSQL, затем ClickHouse и MS SQL.
2. **Excel / Google Sheets** — финансовые модели, сценарии, P&L, бюджет.
3. **Power BI** (+ знакомство с **Superset** и **Looker Studio**).
4. **Python** — pandas, numpy, визуализация, A/B-тесты, автоматизация.
5. **Статистика** — проверка гипотез, A/B-тесты, доверительные интервалы.
6. **Финансы и бизнес-метрики** — P&L, юнит-экономика, LTV/CAC, GMV, когорты, кредитные метрики (DPD, NPL, винтажи).
7. **Oracle** — меньше нужен в Uzum, но важен для **банков Узбекистана** (НБУ, Asakabank и др.), где много Oracle и PL/SQL. Учим как диалект SQL, сертификат Oracle по желанию.
8. Плюсом: **Airflow / ETL**, Git, английский B1–B2.

> Требования меняются. Раз в месяц открывай [hh.uz](https://hh.uz), [hh.ru](https://hh.ru) и [Habr Career](https://career.habr.com) по запросу «Uzum аналитик» и отмечай в трекере навыки, которые повторяются.

---

## 2. Формат обучения и нагрузка

### Два трека

| Трек | Длительность | Нагрузка | Для кого |
|---|---|---|---|
| **Стандартный** | 20 недель (~5 мес.) | 20–25 ч/нед | работаешь или учишься параллельно |
| **Интенсив** | 16 недель (~4 мес.) | 35–40 ч/нед | учёба — основное занятие |

В интенсиве недели 13–14 (основы Python) сжимаются в одну, а недели 17–18 идут параллельно с 19–20.

### Типовой день (стандартный трек, ~3,5 ч в будни)

| Блок | Время | Что делаем |
|---|---|---|
| 🔁 Повторение | 15 мин | карточки Anki: формулы, функции, SQL-синтаксис, метрики |
| 📖 Теория | 45 мин | урок, видео или глава курса |
| 🛠 Практика | 90 мин | задачи, тренажёр, проект |
| 💼 Финансы и бизнес | 30 мин | статья, лекция или разбор отчётности |
| 📣 Бренд | 20 мин | пост, комментарии, нетворкинг, коммит в GitHub |

**Выходные (5–6 ч в день):** проект недели, итоговый тест модуля, пост с итогами недели.

### Правило 30/50/20
- **30%** теория
- **50%** практика (задачи и проекты)
- **20%** личный бренд и нетворкинг

### Инструменты для учёбы
- **Anki** ([apps.ankiweb.net](https://apps.ankiweb.net)) — интервальное повторение формул и синтаксиса.
- **Notion или Obsidian** — конспекты (позже — платформа).
- **GitHub** — каждый день хотя бы один коммит: решения задач, конспекты, проекты.
- **Трекер времени** (Toggl или просто таблица) — честный учёт часов.

---

## 3. Карта навыков

Уровни: 0 — нет, 1 — знаю, что это, 2 — делаю с подсказками, 3 — делаю сам, 4 — объясняю другим.

| Навык | Старт | Цель через 5 мес. | Где проверить |
|---|---|---|---|
| Excel (формулы, сводные, Power Query) | 0–1 | 4 | MOS Expert, тестовые задания |
| Финансовое моделирование в Excel | 0 | 3 | проект FP&A-модели |
| SQL (PostgreSQL) | 0 | 4 | HackerRank Advanced, LeetCode SQL 50 |
| SQL: оконные функции | 0 | 4 | DataLemur Medium/Hard |
| Oracle SQL и PL/SQL | 0 | 2–3 | Oracle Dev Gym, 1Z0-071 (по желанию) |
| ClickHouse | 0 | 2 | ClickHouse Playground |
| Power BI (Power Query, моделирование, DAX) | 0 | 3–4 | PL-300 |
| Superset / Looker Studio | 0 | 2 | один дашборд |
| Python (pandas, numpy) | 0 | 3 | Kaggle, freeCodeCamp |
| Визуализация в Python | 0 | 3 | проекты |
| Статистика и A/B-тесты | 0 | 3 | проект A/B-теста |
| Бухучёт и 3 формы отчётности | 0 | 3 | Wharton, разбор отчётности |
| Юнит-экономика и метрики e-com/финтеха | 0 | 4 | кейсы на собеседовании |
| Кредитный риск (DPD, NPL, винтажи) | 0 | 3 | проект по рассрочке |
| Git и GitHub | 0 | 3 | репозитории |
| Airflow / ETL (основы) | 0 | 1–2 | мини-пайплайн |
| Сторителлинг и презентация выводов | 0–1 | 3 | кейс-стади и посты |
| Английский (финансовая лексика) | ? | B1–B2 | чтение отчётности |

---

## 4. Неделя 0 — подготовка (3–4 дня)

### Установить
- [ ] **Microsoft Excel** (Microsoft 365: нужны XLOOKUP, LET, LAMBDA и динамические массивы) + **Google Sheets**
- [ ] **Power BI Desktop** — бесплатно, только Windows ([скачать](https://www.microsoft.com/power-platform/products/power-bi/desktop))
- [ ] **PostgreSQL** ([postgresql.org/download](https://www.postgresql.org/download/)) + **DBeaver** ([dbeaver.io](https://dbeaver.io))
- [ ] **Python** через [Anaconda](https://www.anaconda.com/download) или [uv](https://docs.astral.sh/uv/) + **VS Code** ([code.visualstudio.com](https://code.visualstudio.com)) с расширениями Python и Jupyter
- [ ] **Git** ([git-scm.com](https://git-scm.com)) + аккаунт **GitHub**
- [ ] **Anki**

### Создать и настроить
- [ ] Аккаунт **LinkedIn** (подробнее — в разделе 12)
- [ ] Аккаунты: **Coursera, Kaggle, HackerRank, LeetCode, DataLemur, Stepik, Microsoft Learn**
- [ ] Репозиторий `learning-journal` на GitHub: ежедневный лог «что изучил»
- [ ] Подать заявки на **Financial Aid в Coursera** для Google Data Analytics и Microsoft Power BI Data Analyst. Рассмотрение занимает ~2 недели, поэтому подаём сразу. Это делает сертификаты фактически бесплатными.

### Входная диагностика
- [ ] Пройти 10 задач на [SQLBolt](https://sqlbolt.com) без подготовки — зафиксировать уровень
- [ ] Записать, что уже умеешь в Excel
- [ ] Оценить английский (например, [EF SET](https://www.efset.org), бесплатно)

---

## 5. Месяц 1 — Excel для аналитика + основы финансов + статистика

**Цель месяца:** уверенный Excel уровня аналитика, понимание P&L и трёх форм отчётности, базовая описательная статистика, первая финансовая модель.

### Неделя 1 — Excel: фундамент и очистка данных

**Теория**
- Умные таблицы (Ctrl+T), структурированные ссылки
- Типы ссылок: относительные, абсолютные (`$A$1`), смешанные
- Логика: `IF`, `IFS`, `AND`, `OR`, `IFERROR`, `SWITCH`
- Условная агрегация: `SUMIFS`, `COUNTIFS`, `AVERAGEIFS`, `MAXIFS`, `MINIFS`
- Текст: `TRIM`, `CLEAN`, `LEFT`/`RIGHT`/`MID`, `TEXTSPLIT`, `TEXTJOIN`, `SUBSTITUTE`, `PROPER`, `TEXT`
- Даты: `TODAY`, `EOMONTH`, `EDATE`, `DATEDIF`, `NETWORKDAYS`, `WEEKDAY`, `YEAR`/`MONTH`
- Сортировка, фильтры, удаление дубликатов, «Текст по столбцам», Flash Fill
- Условное форматирование, проверка данных (выпадающие списки)
- Горячие клавиши аналитика: Ctrl+стрелки, Ctrl+Shift+L, Alt+=, F4, Ctrl+1

**Ресурсы**
- 🎓 Coursera: [Excel Skills for Business: Essentials (Macquarie)](https://www.coursera.org/specializations/excel), курс 1
- 📺 YouTube: [Leila Gharani](https://www.youtube.com/@LeilaGharani), [Kenji Explains](https://www.youtube.com/@KenjiExplains)
- 📺 На русском: [Планета Excel — приёмы](https://www.planetaexcel.ru/techniques/) (Николай Павлов), [поиск по YouTube](https://www.youtube.com/results?search_query=%D0%BF%D0%BB%D0%B0%D0%BD%D0%B5%D1%82%D0%B0+excel+%D0%BF%D0%B0%D0%B2%D0%BB%D0%BE%D0%B2)
- 📺 Глубоко и бесплатно: [ExcelIsFun](https://www.youtube.com/@excelisfun)

**Финансы (30 мин в день)**
- Что такое выручка, себестоимость, валовая прибыль, OPEX, EBITDA, чистая прибыль
- 🎓 [Introduction to Financial Accounting (Wharton)](https://www.coursera.org/learn/wharton-accounting), неделя 1
- 📺 [Accounting Stuff](https://www.youtube.com/@AccountingStuff)

**Практика**
- Очистить «грязный» датасет продаж: пробелы, дубли, разные форматы дат, ошибки. Датасеты: [Maven Analytics Data Playground](https://mavenanalytics.io/data-playground)
- 30 задач на `SUMIFS`/`COUNTIFS` (тренажёр на платформе)

**Результат недели:** файл `week01_cleaning.xlsx` + README на GitHub + первый пост в LinkedIn: «Начинаю путь в финансовую аналитику».

### Неделя 2 — поиск значений, динамические массивы, сводные таблицы

**Теория**
- `VLOOKUP`: почему он устарел; `INDEX` + `MATCH`; **`XLOOKUP`** (основной)
- Динамические массивы: `FILTER`, `UNIQUE`, `SORT`, `SORTBY`, `SEQUENCE`, `CHOOSECOLS`, `TAKE`, `DROP`, `VSTACK`/`HSTACK`
- `LET` и `LAMBDA` — свои функции без VBA
- **Сводные таблицы:** группировка дат, вычисляемые поля, % от итога, срезы (slicers), временные шкалы
- Сводные диаграммы; простой интерактивный дашборд на срезах
- Правила визуализации: какой график для какой задачи, «меньше шума»

**Ресурсы**
- 🎓 Coursera: Excel Skills for Business, курсы 2–3
- 📺 [Leila Gharani: XLOOKUP, FILTER, дашборды](https://www.youtube.com/results?search_query=leila+gharani+xlookup+filter+dashboard)
- 📺 [Kenji: Excel Pivot Tables](https://www.youtube.com/results?search_query=kenji+explains+pivot+table)

**Финансы**
- Три формы отчётности: **P&L, баланс, Cash Flow** и связи между ними
- Wharton Accounting, недели 2–3

**Практика**
- Дашборд продаж маркетплейса на сводных таблицах и срезах (выручка по категориям и месяцам, топ-10 продавцов, средний чек)

**Результат недели:** `week02_dashboard.xlsx` + скриншот в LinkedIn.

### Неделя 3 — Power Query, модель данных, What-If

**Теория**
- **Power Query:** импорт из CSV, папки и веба; разделение и слияние столбцов; unpivot; merge и append запросов; типы данных; параметры; обновление одной кнопкой
- **Power Pivot и модель данных:** связи между таблицами, меры на DAX в Excel (основа для Power BI)
- **What-If:** подбор параметра (Goal Seek), таблицы данных (Data Tables) для чувствительности, диспетчер сценариев, **Solver**
- Надстройка Analysis ToolPak: описательная статистика, гистограмма, корреляция, регрессия

**Ресурсы**
- 📺 [Power Query для начинающих](https://www.youtube.com/results?search_query=power+query+excel+tutorial+for+beginners)
- 📖 [Microsoft: документация Power Query](https://learn.microsoft.com/power-query/)
- 🎓 [Excel Skills for Data Analytics and Visualization (Macquarie)](https://www.coursera.org/specializations/excel-data-analytics-visualization)

**Статистика (старт)**
- Среднее, медиана, мода; дисперсия, стандартное отклонение; квартили, IQR, выбросы; распределения
- 🎓 Stepik: [Основы статистики (Анатолий Карпов)](https://stepik.org/course/76), модуль 1 — бесплатно, на русском
- 📺 [StatQuest](https://www.youtube.com/@statquest): плейлист Statistics Fundamentals
- 📖 Книга: «Статистика и котики» (В. Савельев) — лёгкий старт

**Практика**
- Собрать отчёт из 12 месячных CSV через Power Query «из папки». Добавляешь новый файл — отчёт обновляется сам.

### Неделя 4 — финансовые функции и первая финансовая модель

**Теория: финансовая математика**
- Временная стоимость денег: простой и сложный процент, дисконтирование
- `PV`, `FV`, `PMT`, `IPMT`, `PPMT`, `RATE`, `NPER`, `EFFECT`, `NOMINAL`
- `NPV` и **`XNPV`**, `IRR` и **`XIRR`**, `MIRR`
- **Аннуитетный и дифференцированный** график погашения (нужно для кредитов, рассрочки и Uzum Nasiya)
- Эффективная ставка по рассрочке «0%» с комиссией — классический вопрос на собеседовании в финтехе

**Теория: FP&A**
- Бюджет, прогноз (forecast), rolling forecast
- **План-факт анализ (Budget vs Actual)**, отклонения (variance) в суммах и %
- Драйверная модель: выручка = трафик × конверсия × средний чек
- Анализ чувствительности (таблицы данных), сценарии base / bull / bear

**Ресурсы**
- 🎓 [Business and Financial Modeling (Wharton)](https://www.coursera.org/specializations/wharton-business-financial-modeling)
- 🎓 [Corporate Finance Institute — бесплатные курсы](https://corporatefinanceinstitute.com) (раздел Free Courses: Excel Crash Course, Accounting Fundamentals)
- 📺 [Khan Academy: финансы](https://www.khanacademy.org/economics-finance-domain/core-finance)
- 📺 [Кредитный калькулятор в Excel](https://www.youtube.com/results?search_query=%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D0%BA+%D0%BF%D0%BB%D0%B0%D1%82%D0%B5%D0%B6%D0%B5%D0%B9+%D0%B0%D0%BD%D0%BD%D1%83%D0%B8%D1%82%D0%B5%D1%82+excel)

**🏗 Проект 1: FP&A-модель финтех-сервиса рассрочки** (подробности — в разделе 11)

**🧪 Итоговый тест месяца 1:** 40 вопросов по Excel и финансам + практическое тестовое задание за 2 часа (на платформе).

**Сертификаты месяца:** завершить Coursera Excel Skills for Business (Essentials), начать Google Data Analytics (курсы 1–2 совпадают по темам).

---

## 6. Месяц 2 — SQL (PostgreSQL → Oracle → ClickHouse)

**Цель месяца:** решать задачи уровня Medium на собеседованиях, свободно писать оконные функции, когорты и воронки. Минимум **150 решённых задач**.

### Неделя 5 — основы SQL

**Теория**
- Что такое реляционная БД: таблицы, строки, первичные и внешние ключи, нормализация (1NF–3NF на интуитивном уровне)
- `SELECT`, `FROM`, `WHERE`, `ORDER BY`, `LIMIT`, `DISTINCT`
- Операторы: `IN`, `BETWEEN`, `LIKE`/`ILIKE`, `IS NULL`
- Агрегаты: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`; `GROUP BY`, `HAVING`
- `CASE WHEN`, `COALESCE`, `NULLIF`, `CAST` и `::`
- **Порядок выполнения запроса:** FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT

**Ресурсы**
- 🛠 [SQLBolt](https://sqlbolt.com) — все уроки
- 🎓 Stepik: [Интерактивный тренажёр по SQL](https://stepik.org/course/63054) — бесплатно, на русском, лучший старт
- 📺 [Alex The Analyst — SQL Basics](https://www.youtube.com/@AlexTheAnalyst)
- 📺 [Luke Barousse — SQL for Data Analytics](https://www.youtube.com/@LukeBarousse) (полный бесплатный курс)
- 🎓 Coursera: [Learn SQL Basics for Data Science (UC Davis)](https://www.coursera.org/specializations/learn-sql-basics-data-science)

**Практика**
- Загрузить датасет маркетплейса [Olist (Kaggle)](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce) в PostgreSQL. Бизнес-модель Olist похожа на Uzum Market: продавцы, заказы, оплаты, доставка, отзывы.
- 🕵 [SQL Murder Mystery](https://mystery.knightlab.com) — для удовольствия
- 40 задач уровня Easy: [HackerRank SQL](https://www.hackerrank.com/domains/sql), [sql-ex.ru](https://sql-ex.ru)

### Неделя 6 — JOIN, подзапросы, CTE

**Теория**
- `INNER`, `LEFT`, `RIGHT`, `FULL`, `CROSS JOIN`, self join; **ловушки JOIN** (размножение строк, потеря строк из-за фильтра по правой таблице в WHERE)
- Подзапросы в `WHERE`, `FROM`, `SELECT`; коррелированные подзапросы; `EXISTS`
- **CTE** (`WITH`) — главный инструмент читаемости
- `UNION` и `UNION ALL`, `INTERSECT`, `EXCEPT`
- Даты в PostgreSQL: `DATE_TRUNC`, `EXTRACT`, `INTERVAL`, `generate_series`
- Строки: `CONCAT`, `SPLIT_PART`, `REGEXP_REPLACE`

**Ресурсы**
- 🛠 [Mode SQL Tutorial](https://mode.com/sql-tutorial) — Intermediate и Advanced
- 🛠 [PostgreSQL Exercises](https://pgexercises.com)
- 🛠 [Select Star SQL](https://selectstarsql.com)
- 📖 [PostgreSQL Tutorial](https://www.postgresqltutorial.com)

**Практика**
- [LeetCode Top SQL 50](https://leetcode.com/studyplan/top-sql-50/) — первые 25 задач
- 15 бизнес-вопросов к Olist (выручка по месяцам, доля отмен, средний срок доставки по штатам, топ-категории)

### Неделя 7 — оконные функции и аналитические паттерны ⭐ (главная неделя месяца)

**Теория**
- `OVER (PARTITION BY … ORDER BY …)`
- Ранжирование: `ROW_NUMBER`, `RANK`, `DENSE_RANK`, `NTILE`
- Смещение: `LAG`, `LEAD`, `FIRST_VALUE`, `LAST_VALUE`
- Агрегаты в окне: накопительные итоги, скользящее среднее (`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`)
- `FILTER (WHERE …)` в агрегатах (PostgreSQL)

**Паттерны, которые спрашивают на собеседованиях**
1. Рост MoM и YoY в %
2. Топ-N в каждой группе (топ-3 товара в каждой категории)
3. Накопительная выручка (running total), доля от итога
4. **Когортный анализ удержания** (retention по месяцу первой покупки)
5. **Воронка конверсии** (просмотр → корзина → заказ → оплата)
6. Дедупликация (последняя запись по клиенту)
7. Gaps and islands (серии подряд идущих дней)
8. DAU/MAU, stickiness
9. Медиана и перцентили: `PERCENTILE_CONT`
10. **Винтажный анализ просрочки** (для кредитов и рассрочки)

**Ресурсы**
- 🛠 [DataLemur](https://datalemur.com) — задачи из реальных собеседований + бесплатный SQL-туториал
- 🛠 [StrataScratch](https://www.stratascratch.com)
- 📺 [Window Functions — разборы](https://www.youtube.com/results?search_query=sql+window+functions+for+data+analysts)
- 📺 На русском: [оконные функции SQL](https://www.youtube.com/results?search_query=%D0%BE%D0%BA%D0%BE%D0%BD%D0%BD%D1%8B%D0%B5+%D1%84%D1%83%D0%BD%D0%BA%D1%86%D0%B8%D0%B8+sql+%D0%B0%D0%BD%D0%B0%D0%BB%D0%B8%D1%82%D0%B8%D0%BA)

**Практика**
- LeetCode SQL 50 — до конца
- DataLemur: все Easy и 15 Medium
- Написать все 10 паттернов на данных Olist и сохранить в репозиторий `sql-patterns`

### Неделя 8 — Oracle, ClickHouse, производительность

**Oracle (для банков)**
- Отличия синтаксиса: `DUAL`, `ROWNUM` и `FETCH FIRST n ROWS ONLY`, `NVL`, `NVL2`, `DECODE`, `TO_DATE`, `TO_CHAR`, `TRUNC(date)`, `ADD_MONTHS`, `MONTHS_BETWEEN`, `LISTAGG`
- Иерархические запросы `CONNECT BY` (план счетов, оргструктура)
- `MERGE`, последовательности (sequences)
- **PL/SQL — основы:** анонимные блоки, переменные, `IF`, циклы, курсоры, процедуры и функции, обработка исключений
- 🛠 [FreeSQL от Oracle](https://freesql.com) или [Oracle Live SQL](https://livesql.oracle.com) — Oracle в браузере без установки
- 🎓 [Oracle Dev Gym](https://devgym.oracle.com) — бесплатные классы «Databases for Developers: Foundations» и «SQL Analytics»
- 🎓 [Oracle MyLearn](https://mylearn.oracle.com) — подготовка к 1Z0-071

**ClickHouse (для Uzum Market и Collection)**
- Колоночная СУБД, движок MergeTree, почему она быстрая на аналитике
- Функции: `toStartOfMonth`, `uniq`/`uniqExact`, `countIf`/`sumIf`, `argMax`, массивы и `arrayJoin`, `quantile`
- 🛠 [ClickHouse Playground](https://play.clickhouse.com) — бесплатная песочница с реальными данными
- 📖 [Документация ClickHouse](https://clickhouse.com/docs)

**MS SQL (T-SQL) — коротко:** `TOP`, `ISNULL`, `DATEADD`/`DATEDIFF`, `GETDATE`

**Производительность и не только SELECT**
- Индексы: зачем нужны и когда не помогают; `EXPLAIN` / `EXPLAIN ANALYZE`
- Представления (views) и материализованные представления
- DDL и DML: `CREATE`, `ALTER`, `INSERT`, `UPDATE`, `DELETE`; транзакции, `COMMIT`/`ROLLBACK`
- Хранилище данных: факты и измерения, схема «звезда», SCD — мост к Power BI

**🏗 Проект 2: SQL-анализ маркетплейса** (раздел 11)

**Сертификаты месяца**
- ✅ [HackerRank SQL](https://www.hackerrank.com/skills-verification) — Basic, Intermediate, Advanced (бесплатно)
- ✅ [Kaggle Learn](https://www.kaggle.com/learn): Intro to SQL + Advanced SQL (бесплатно)
- ⏳ По желанию: начать подготовку к Oracle 1Z0-071 (для банков)

**🧪 Итоговый тест месяца 2:** 15 SQL-задач за 2 часа на платформе (в браузерной песочнице).

---

## 7. Месяц 3 — Power BI + финансовая аналитика

**Цель месяца:** строить финансовые дашборды уровня production и сдать **PL-300**.

### Неделя 9 — Power BI: данные и модель

**Теория**
- Интерфейс: Report / Data / Model view; Power BI Desktop и Power BI Service
- **Power Query в Power BI:** подключение к Excel, CSV, PostgreSQL и папке; шаги трансформации; язык M (основы); параметры; качество данных (column profiling)
- **Моделирование:** схема «звезда», таблицы фактов и измерений, связи (1:*, *:*), направление фильтрации, **таблица календаря**
- Импорт, DirectQuery, Composite — когда что использовать

**Ресурсы**
- 🎓 Microsoft Learn: [путь подготовки к PL-300 (study guide)](https://learn.microsoft.com/credentials/certifications/resources/study-guides/pl-300) — бесплатно и официально
- 🎓 Coursera: [Microsoft Power BI Data Analyst Professional Certificate](https://www.coursera.org/professional-certificates/microsoft-power-bi-data-analyst)
- 📺 [Guy in a Cube](https://www.youtube.com/@GuyInACube)
- 📺 [Alex The Analyst — Power BI](https://www.youtube.com/results?search_query=alex+the+analyst+power+bi+full+course)
- 📺 [How to Power BI](https://www.youtube.com/@HowtoPowerBI) — дизайн отчётов
- 📺 На русском: [Power BI с нуля](https://www.youtube.com/results?search_query=power+bi+%D1%81+%D0%BD%D1%83%D0%BB%D1%8F+%D0%BF%D0%BE%D0%BB%D0%BD%D1%8B%D0%B9+%D0%BA%D1%83%D1%80%D1%81)

**Практика:** модель «звезда» для данных Olist в Power BI.

### Неделя 10 — DAX ⭐

**Теория**
- Меры и вычисляемые столбцы: когда что
- **Контекст строки и контекст фильтра** — главное понятие DAX
- **`CALCULATE`** и модификаторы: `ALL`, `ALLEXCEPT`, `REMOVEFILTERS`, `KEEPFILTERS`, `FILTER`
- Итераторы: `SUMX`, `AVERAGEX`, `RANKX`
- Переменные `VAR … RETURN`
- **Time intelligence:** `TOTALYTD`, `SAMEPERIODLASTYEAR`, `DATEADD`, `DATESINPERIOD`, `PARALLELPERIOD` → YoY, MoM, YTD, скользящие 12 месяцев
- `DIVIDE`, `SWITCH(TRUE())`, `SELECTEDVALUE`, `USERELATIONSHIP`
- Calculation groups и field parameters — обзор

**Ресурсы**
- 📖 [DAX Guide](https://dax.guide) — справочник всех функций
- 🎓 [SQLBI — Introducing DAX (бесплатный видеокурс)](https://www.sqlbi.com/p/introducing-dax-video-course/)
- 📺 [SQLBI на YouTube](https://www.youtube.com/@SQLBI)
- 📖 Книга: «The Definitive Guide to DAX» (Russo & Ferrari) — справочник на будущее

**Практика:** 30 мер для финансового отчёта (выручка, GMV, маржа, YoY, YTD, план-факт, доля категории, ранг продавца).

### Неделя 11 — визуализация, сторителлинг, Power BI Service

**Теория**
- Принципы дизайна дашбордов: иерархия, сетка, цвет только для смысла, KPI-карточки, «Z-паттерн» чтения
- Drill-down и drill-through, закладки (bookmarks), кастомные подсказки (tooltips), кнопки навигации
- Условное форматирование, waterfall для P&L (мост от плана к факту)
- **RLS** (безопасность на уровне строк)
- Power BI Service: публикация, рабочие области, приложения, обновление по расписанию, шлюзы
- Performance Analyzer, оптимизация модели
- **Superset и Looker Studio** — обзор на 1 день (тот же дашборд в другом инструменте):
  - [Apache Superset](https://superset.apache.org)
  - [Looker Studio](https://lookerstudio.google.com)

**🏗 Проект 3: финансовый дашборд маркетплейса в Power BI** (раздел 11)

**Практика для бренда:** месячные челленджи по Power BI (Onyx Data DataDNA, Maven Analytics Challenges, Workout Wednesday) — публикуй работы в LinkedIn.

### Неделя 12 — финансовая и бизнес-аналитика в глубину + экзамен PL-300

**Бизнес-метрики e-commerce (Uzum Market)**
- GMV, выручка (take rate / комиссия), AOV (средний чек), число заказов, конверсия, retention, частота покупок
- Метрики продавцов, доля возвратов и отмен, SLA доставки
- **Юнит-экономика:** CAC, LTV, LTV/CAC, payback period, contribution margin на заказ

**Метрики финтеха и кредитования (Uzum Bank, Uzum Nasiya)**
- Approval rate, средний чек рассрочки, портфель (outstanding)
- **DPD** (days past due), корзины просрочки 0 / 1–30 / 31–60 / 61–90 / 90+
- **NPL**, cost of risk, roll rate (переходы между корзинами)
- **Винтажный анализ** (vintage curves)
- PD / LGD / EAD, Expected Loss = PD × LGD × EAD (основы МСФО 9)
- NIM, процентный и комиссионный доход, стоимость фондирования

**FP&A-цикл:** бюджетирование → ежемесячное закрытие → план-факт → объяснение отклонений → обновление прогноза

**Контекст Узбекистана**
- Ставка ЦБ РУз, инфляция, курс сума (UZS), НДС
- Открытые данные: [ЦБ РУз — API курсов валют (JSON)](https://cbu.uz/ru/arkhiv-kursov-valyut/json/), [stat.uz](https://stat.uz), [data.egov.uz](https://data.egov.uz)
- Финансовая отчётность компаний — читать публичные отчёты банков Узбекистана по МСФО (разделы «Финансовая отчётность» на их сайтах)

**Ресурсы**
- 📖 [a16z — 16 Startup Metrics](https://a16z.com/16-startup-metrics/)
- 📖 [GoPractice](https://gopractice.ru) — статьи по продуктовой аналитике и юнит-экономике (на русском)
- 🎓 [Corporate Finance Essentials (IESE)](https://www.coursera.org/learn/corporate-finance-essentials)
- 🎓 [Financial Markets (Yale, Роберт Шиллер)](https://www.coursera.org/learn/financial-markets-global)
- 📺 [Aswath Damodaran — оценка компаний](https://pages.stern.nyu.edu/~adamodar/)
- 📺 [The Plain Bagel](https://www.youtube.com/@ThePlainBagel) — финансы простым языком

**🎓 Экзамен PL-300** в конце недели 12 или в начале недели 13
- Подготовка: Microsoft Learn + бесплатная Practice Assessment на странице сертификата
- Страница: [Power BI Data Analyst Associate](https://learn.microsoft.com/en-us/credentials/certifications/power-bi-data-analyst-associate/)
- Цена зависит от страны (в США ~$165), смотри цену для Узбекистана на странице экзамена. Следи за акциями Microsoft (Cloud Skills Challenge и Learn-события иногда дают ваучеры со скидкой 50–100%).

---

## 8. Месяц 4 — Python для анализа данных + статистика

**Цель месяца:** анализировать данные в Jupyter от загрузки до выводов, проводить A/B-тесты, автоматизировать отчёты.

### Неделя 13 — основы Python

**Теория**
- Переменные, типы (int, float, str, bool), списки, словари, кортежи, множества
- Условия, циклы, list comprehension
- Функции, аргументы, `lambda`
- Модули и пакеты, `pip`, виртуальные окружения
- Работа с файлами, обработка ошибок (`try`/`except`)
- Jupyter Notebook и VS Code

**Ресурсы**
- 🎓 Stepik: [Поколение Python: курс для начинающих](https://stepik.org/course/58852) — бесплатно, на русском, очень много практики
- 🎓 Coursera: [Python for Everybody (Michigan)](https://www.coursera.org/specializations/python)
- 🎓 [Kaggle Learn — Python](https://www.kaggle.com/learn/python) (+ бесплатный сертификат)
- 📺 [freeCodeCamp — Python for Beginners](https://www.youtube.com/@freecodecamp)

### Неделя 14 — pandas, numpy, визуализация ⭐

**Теория**
- **numpy:** массивы, векторизация, броадкастинг
- **pandas:** `Series` и `DataFrame`; `read_csv`, `read_excel`, `read_sql`; `loc`/`iloc`; фильтрация; `groupby` + `agg`; `merge`/`join`/`concat`; `pivot_table`, `melt`; пропуски (`isna`, `fillna`, `dropna`); типы и `to_datetime`; `apply`; временные ряды (`resample`, `rolling`, `shift`, `pct_change`)
- **Визуализация:** matplotlib (основа), seaborn (статистика), plotly (интерактив)
- Подключение к PostgreSQL: SQLAlchemy + pandas

**Ресурсы**
- 📖 [Python for Data Analysis, 3rd ed. (Wes McKinney) — бесплатно онлайн](https://wesmckinney.com/book/)
- 📖 [10 minutes to pandas](https://pandas.pydata.org/docs/user_guide/10min.html)
- 🎓 [Kaggle Learn — Pandas](https://www.kaggle.com/learn/pandas), [Data Visualization](https://www.kaggle.com/learn/data-visualization)
- 📺 [Corey Schafer — Pandas Tutorials](https://www.youtube.com/@coreyms)
- 📺 [Keith Galli — Complete Pandas Tutorial](https://www.youtube.com/@KeithGalli)
- 📺 [Rob Mulla — Exploratory Data Analysis](https://www.youtube.com/@robmulla)
- 📺 На русском: [pandas с нуля](https://www.youtube.com/results?search_query=pandas+%D1%81+%D0%BD%D1%83%D0%BB%D1%8F+%D0%B0%D0%BD%D0%B0%D0%BB%D0%B8%D0%B7+%D0%B4%D0%B0%D0%BD%D0%BD%D1%8B%D1%85)

**Практика:** повторить SQL-анализ Olist в pandas: те же 15 вопросов, теперь в Python.

### Неделя 15 — статистика и A/B-тесты ⭐

**Теория**
- Генеральная совокупность и выборка, центральная предельная теорема
- Нормальное, биномиальное, пуассоновское распределения
- **Доверительные интервалы**
- **Проверка гипотез:** H0 и H1, p-value, уровень значимости, ошибки I и II рода, мощность
- Тесты: t-тест (Стьюдента, Уэлча), z-тест для долей, хи-квадрат, Манна–Уитни
- **Bootstrap**
- **A/B-тест от начала до конца:** метрика, MDE, размер выборки, длительность, SRM-проверка, подглядывание (peeking), интерпретация
- Корреляция и причинность; линейная регрессия (statsmodels), интерпретация коэффициентов

**Ресурсы**
- 🎓 Stepik: [Основы статистики](https://stepik.org/course/76) — до конца; [Основы статистики, часть 2](https://stepik.org/course/524)
- 🎓 Coursera: [Statistics with Python (Michigan)](https://www.coursera.org/specializations/statistics-with-python)
- 🎓 [A/B Testing by Google (Udacity) — бесплатно](https://www.udacity.com/course/ab-testing--ud257)
- 📺 [StatQuest](https://www.youtube.com/@statquest): p-values, t-tests, linear regression
- 📚 [Khan Academy — Statistics & Probability](https://www.khanacademy.org/math/statistics-probability)

**🏗 Проект 6: A/B-тест нового чекаута** (раздел 11)

### Неделя 16 — финансы и автоматизация в Python

**Теория**
- `numpy-financial`: `npv`, `irr`, `pmt` — сравни с Excel ([numpy-financial](https://numpy.org/numpy-financial/))
- Графики платежей и портфель рассрочек в pandas
- **Прогнозирование временных рядов:** скользящие средние, сезонность, экспоненциальное сглаживание, ARIMA (statsmodels) — уровень «понимаю и применяю»
- **Скоринг (основы ML):** логистическая регрессия в scikit-learn, train/test, ROC-AUC, Gini — язык кредитного риска
- **Автоматизация:** выгрузка из API (курсы ЦБ РУз), запись в Excel (`openpyxl`, `xlsxwriter`), отчёт по расписанию (Планировщик задач Windows / cron)
- **Streamlit** — веб-дашборд на Python за вечер ([streamlit.io](https://streamlit.io))
- **Airflow — обзор:** DAG, задачи, расписание (плюс для вакансии Uzum Market)

**🏗 Проект 4: кредитный риск рассрочки** и **🏗 Проект 5: макро- и валютный дашборд Узбекистана** (раздел 11)

**Сертификаты месяца**
- ✅ Kaggle Learn: Python, Pandas, Data Visualization, Intro to Machine Learning
- ✅ [freeCodeCamp — Data Analysis with Python](https://www.freecodecamp.org/learn/data-analysis-with-python/) (бесплатно, 5 проектов)

---

## 9. Месяц 5 — capstone, сертификаты, трудоустройство

### Неделя 17 — 🏆 Capstone: «Экосистема Uzum в миниатюре»
End-to-end проект на синтетических данных (генерируешь сам в Python): маркетплейс + рассрочка + доставка.
**SQL** (хранилище в PostgreSQL) → **Python** (ETL, генерация, A/B, прогноз) → **Power BI** (дашборды для CFO и для риска) → **кейс-стади** (статья и презентация). Подробно — в разделе 11, проект 7.

### Неделя 18 — завершение сертификатов и резюме
- Завершить Google Data Analytics (если в процессе)
- По желанию: MOS Excel Expert или Oracle 1Z0-071 (если цель — банки)
- **Резюме** на 1 страницу (на русском и английском):
  - Заголовок: *Finance Data Analyst | SQL · Power BI · Python · Excel*
  - Блок «Проекты» вместо опыта: метрика + инструмент + результат («Построил когортный анализ 100k заказов в PostgreSQL; выявил падение retention на 3-м месяце у категории X…»)
  - Ссылки: GitHub, LinkedIn, портфолио (наша платформа), Kaggle
- Обновить профили hh.uz, LinkedIn, Habr Career

### Неделя 19 — подготовка к собеседованиям
Подробно — в разделе 13. Ежедневно: 5 SQL-задач на время, 1 бизнес-кейс, 1 вопрос по финансам, 2 поведенческих ответа по STAR.

### Неделя 20 — активный поиск
- 10–15 откликов в неделю (Uzum в приоритете, плюс банки и финтех Узбекистана, маркетплейсы, телеком, международная удалёнка)
- 5 персональных сообщений аналитикам и рекрутерам Uzum в неделю (шаблоны — в разделе 12)
- Посещение митапов (IT Park, сообщества Uzum Tech, GDG Tashkent и др.)
- CRM откликов в платформе: компания → контакт → этап → дата → следующий шаг

---

## 10. Сертификаты: бесплатные и платные

### 🟢 Бесплатные — берём все

| # | Сертификат | Платформа | Время | Когда | Ценность |
|---|---|---|---|---|---|
| 1 | SQL (Basic, Intermediate, Advanced) | [HackerRank](https://www.hackerrank.com/skills-verification) | по 1–1,5 ч | нед. 6–8 | ⭐⭐⭐ быстрые проверяемые бейджи для LinkedIn |
| 2 | Intro to SQL, Advanced SQL | [Kaggle Learn](https://www.kaggle.com/learn) | 8 ч | нед. 8 | ⭐⭐ |
| 3 | Python, Pandas, Data Viz, Intro to ML | Kaggle Learn | 20 ч | нед. 13–16 | ⭐⭐ |
| 4 | Data Analysis with Python | [freeCodeCamp](https://www.freecodecamp.org/learn/data-analysis-with-python/) | 30–40 ч | нед. 14–16 | ⭐⭐ 5 проектов в GitHub |
| 5 | Microsoft Applied Skills (по Power BI/Fabric, если доступен) | [Microsoft Learn](https://learn.microsoft.com/en-us/credentials/applied-skills/) | 4–8 ч | нед. 11 | ⭐⭐ официальный бейдж Microsoft |
| 6 | Курсы CFI (Excel, Accounting, Corporate Finance Fundamentals) | [CFI](https://corporatefinanceinstitute.com) | 10–15 ч | нед. 1–4 | ⭐ сертификаты о прохождении |
| 7 | Stepik: SQL, Статистика, Python | [Stepik](https://stepik.org) | — | весь курс | ⭐ для русскоязычных работодателей |
| 8 | Курсы Coursera с **Financial Aid** | Coursera | — | весь курс | ⭐⭐⭐ полноценные сертификаты бесплатно (см. ниже) |

### 🟡 Coursera — бесплатно через Financial Aid (или ~$49 в месяц)

| Сертификат | Ссылка | Время | Приоритет |
|---|---|---|---|
| **Google Data Analytics** | [coursera.org/…/google-data-analytics](https://www.coursera.org/professional-certificates/google-data-analytics) | ~150 ч, можно быстрее, т.к. часть тем уже пройдена | ⭐⭐⭐ самый узнаваемый «входной» сертификат |
| **Microsoft Power BI Data Analyst** | [coursera.org/…/microsoft-power-bi-data-analyst](https://www.coursera.org/professional-certificates/microsoft-power-bi-data-analyst) | ~120 ч | ⭐⭐⭐ подготовка к PL-300 |
| IBM Data Analyst | [coursera.org/…/ibm-data-analyst](https://www.coursera.org/professional-certificates/ibm-data-analyst) | ~140 ч | ⭐ альтернатива Google, если не нужен второй |
| Excel Skills for Business | [coursera.org/specializations/excel](https://www.coursera.org/specializations/excel) | ~100 ч | ⭐⭐ |
| Business & Financial Modeling (Wharton) | [ссылка](https://www.coursera.org/specializations/wharton-business-financial-modeling) | ~60 ч | ⭐⭐ бренд Wharton в резюме |
| Google Advanced Data Analytics | [ссылка](https://www.coursera.org/professional-certificates/google-advanced-data-analytics) | ~180 ч | ⭐ после трудоустройства |

> **Financial Aid:** на странице курса — ссылка «Financial aid available». Нужно написать короткое эссе о целях (2 абзаца). Одобряют за ~2 недели, по одной заявке на курс. Подавай заранее, в неделю 0.

### 🔴 Платные — ключевые

| Сертификат | Цена (ориентир, проверь актуальную) | Когда | Нужен ли |
|---|---|---|---|
| **Microsoft PL-300: Power BI Data Analyst Associate** | ~$165 в США, в Узбекистане может быть дешевле (цена по стране) | нед. 12–13 | ✅ **обязательно.** Самый ценный сертификат для BI и финансовой аналитики, есть в вакансиях |
| Microsoft Office Specialist: Excel Expert (MO-211) | ~$100–150 через [Certiport](https://certiport.pearsonvue.com) или авторизованные центры в Ташкенте | нед. 18 | 🟡 желательно для финансовых ролей |
| Oracle Database SQL Certified Associate (1Z0-071) | ~$245 | нед. 18+ | 🟡 только если цель — банки на Oracle |
| CFI FMVA или BIDA | подписка ~$500 в год | после трудоустройства | 🟡 сильный финансовый бренд, но дорого |
| Tableau Certified Data Analyst | ~$250 | — | ⚪ не нужен: в Uzum Power BI и Superset |

### 🎓 Долгосрочные (после трудоустройства, 1–3 года)
- **ACCA** (модули FA, MA, FR) и **ACCA DipIFR** (есть на русском) — очень ценятся в финансовом секторе Узбекистана
- **CFA Level I** — для инвестиционной и корпоративной аналитики
- **Microsoft DP-600 (Fabric Analytics Engineer)** — следующий шаг после PL-300

### Итоговый набор к концу 5-го месяца
✅ PL-300 · ✅ Google Data Analytics · ✅ HackerRank SQL Advanced · ✅ Kaggle (SQL + Python + Pandas) · ✅ freeCodeCamp Data Analysis · 🟡 MOS Excel Expert / Oracle 1Z0-071

---

## 11. Портфолио-проекты

Каждый проект — отдельный репозиторий: **README** (бизнес-вопрос → данные → метод → выводы → рекомендации), код, скриншоты дашборда, ссылка на интерактивную версию.

> ⚠️ Не используй реальные внутренние данные компаний и не выдавай синтетические данные за данные Uzum. Пиши честно: «синтетические данные, моделирующие бизнес, похожий на BNPL-сервис». Работодатели ценят это больше.

### Проект 1 — FP&A-модель сервиса рассрочки (Excel) · неделя 4
- Драйверы: число клиентов, средний чек, срок, ставка/комиссия магазина, доля дефолтов, стоимость фондирования
- Листы: Assumptions → Revenue → Credit losses → P&L → Cash Flow → Dashboard
- Сценарии base / bull / bear, таблица чувствительности (ставка × дефолтность)
- График платежей (аннуитет), эффективная ставка «0%-рассрочки»
- **Навыки:** финансовые функции, моделирование, What-If

### Проект 2 — SQL-анализ маркетплейса (PostgreSQL, данные Olist) · неделя 8
- 20+ бизнес-вопросов: GMV, AOV, когорты удержания, воронка, топ продавцов, влияние скорости доставки на рейтинг, RFM-сегментация
- Файл `analysis.sql` с комментариями + `insights.md` с выводами
- **Навыки:** CTE, оконные функции, когорты

### Проект 3 — финансовый дашборд маркетплейса (Power BI) · неделя 11
- Страницы: Executive Summary (KPI), P&L и waterfall, план-факт, продавцы, география, когорты
- Меры DAX: YoY, YTD, rolling 12M, доля, план-факт
- Опубликовать (Publish to web или видео-демо) + `.pbix` в GitHub
- **Навыки:** моделирование, DAX, дизайн

### Проект 4 — кредитный риск рассрочки (Python + SQL) · неделя 16
- Данные: [Home Credit Default Risk (Kaggle)](https://www.kaggle.com/c/home-credit-default-risk) или Lending Club
- Винтажи, roll rates, корзины DPD, approval rate
- Скоринг: логистическая регрессия, ROC-AUC, Gini, выбор порога отсечения по экономике (прибыль против потерь)
- **Навыки:** pandas, sklearn, кредитные метрики — сильный проект для Uzum Nasiya и Uzum Bank

### Проект 5 — макро- и валютный дашборд Узбекистана (Python + Power BI или Streamlit) · неделя 16
- Автозагрузка курсов из [API ЦБ РУз](https://cbu.uz/ru/arkhiv-kursov-valyut/json/), инфляции и данных stat.uz
- Обновление по расписанию, визуализация динамики сума, волатильность
- **Навыки:** API, автоматизация, ETL. Локальная тема привлекает внимание узбекистанских рекрутеров.

### Проект 6 — A/B-тест чекаута (Python) · неделя 15
- Синтетические или Kaggle-данные A/B-теста
- Дизайн (MDE, размер выборки) → проверка SRM → t-тест и bootstrap → бизнес-рекомендация
- **Навыки:** статистика, сторителлинг

### Проект 7 — 🏆 Capstone «Экосистема в миниатюре» · неделя 17
- Генератор синтетических данных (Python, Faker): клиенты, заказы, продавцы, рассрочки, платежи, курьеры
- Хранилище в PostgreSQL (схема «звезда»), SQL-витрины
- Power BI: дашборд CFO (P&L по бизнесам экосистемы) + дашборд риска
- Отчёт-кейс: 3 инсайта и 3 рекомендации, как для совета директоров
- Статья в LinkedIn или Habr + видео-обзор на 3 минуты

### Проект 8 — сама обучающая платформа
Репозиторий с платформой — тоже портфолио: показывает системность, умение доводить дело до конца и (по желанию) базовую фронтенд-грамотность.

---

## 12. Личный бренд: чтобы компания вышла на тебя сама

Рекрутеры в Узбекистане ищут кандидатов в **LinkedIn, Telegram и hh.uz**. Задача — быть заметным во всех трёх местах.

### LinkedIn (главный канал)
- **Фото:** деловое, светлый фон. **Обложка:** твой дашборд + «Finance Data Analyst».
- **Headline:** `Finance Data Analyst | SQL · Power BI · Python · Excel | Fintech & E-commerce analytics`
- **About:** 3 абзаца — кто ты, что умеешь (с цифрами из проектов), что ищешь. Ключевые слова для поиска: SQL, Power BI, DAX, Python, pandas, FP&A, financial modeling, unit economics, credit risk.
- **Featured:** 3 лучших проекта + платформа.
- **Licenses & certifications:** все сертификаты по мере получения.
- **Open to Work:** режим «только для рекрутеров».
- **Контакты:** до 500+ за 5 месяцев. Приоритет — аналитики, руководители аналитики и рекрутеры Uzum, банков и финтеха Узбекистана.

**Контент-план (2–3 поста в неделю, обучение в открытую)**

| Тип поста | Пример | Частота |
|---|---|---|
| Итоги недели | «Неделя 7: разобрался в оконных функциях. Вот 3 паттерна, которые спрашивают на собеседованиях» | 1 раз в неделю |
| Мини-туториал | «XNPV против NPV: почему в финмодели нужна именно XNPV» (карусель из 5 слайдов) | 1 раз в неделю |
| Проект | скриншот дашборда + 3 инсайта + ссылка на GitHub | 1 раз в 2 недели |
| Разбор бизнеса | «Как могла бы выглядеть юнит-экономика BNPL в Узбекистане: модель на открытых допущениях» | 1 раз в 2 недели |
| Сертификат | «Сдал PL-300: как готовился за 4 недели» | по факту |

**Правило 5 комментариев:** каждый день по 5 содержательных комментариев под постами аналитиков и руководителей из целевых компаний. Это даёт больше охвата, чем собственные посты.

### Telegram (критически важен в Узбекистане)
- Свой канал «Путь в Data/Finance Analytics» на русском или узбекском: короткие заметки, полезные функции, итоги недель. Даже 300–500 подписчиков — сильный сигнал.
- Вступить в профильные чаты: аналитика, data science, IT-вакансии Узбекистана (поиск в Telegram: «data analytics uzbekistan», «вакансии аналитик ташкент», «IT jobs Uzbekistan»). Помогать с ответами — так тебя запоминают.
- Подписаться на карьерные каналы Uzum и других целевых компаний.

### GitHub
- Профиль-README: кто ты, стек (бейджи), ссылки на проекты, статистика.
- 6 закреплённых репозиториев: проекты 2–7.
- Зелёный график активности: коммит каждый день.

### Kaggle, Power BI-сообщество, статьи
- 3–5 публичных ноутбуков на Kaggle (EDA по датасетам, связанным с финансами)
- Ежемесячные Power BI-челленджи — победы и публикации заметны
- 2–3 статьи на Habr, vc.ru или Medium: «Когортный анализ в SQL за 15 минут», «Как я считаю эффективную ставку рассрочки»

### Офлайн
- Митапы и мероприятия IT Park ([it-park.uz](https://it-park.uz)), события Uzum Tech, GDG Tashkent, дата-митапы. Цель: 1–2 мероприятия в месяц, после каждого — 3 новых контакта в LinkedIn с персональным сообщением.

### Шаблоны сообщений

**Аналитику из Uzum (не рекрутеру — просим совет, не работу):**
> Здравствуйте, [Имя]! Я изучаю финансовую аналитику и собрал проект по кредитному риску рассрочки (винтажи и скоринг): [ссылка]. Вы работаете в аналитике Uzum. Могу ли задать 2 вопроса: какие навыки вы считаете ключевыми для джуна в вашей команде и что бы вы улучшили в моём проекте? Буду благодарен за 10 минут вашего времени.

**Рекрутеру:**
> Здравствуйте, [Имя]! Я Finance/Data Analyst (SQL, Power BI — сертификат PL-300, Python). Вижу, что Uzum растёт в финтехе. Мне особенно интересны [Uzum Nasiya / Uzum Bank]. Портфолио: [ссылка] (дашборд CFO, анализ кредитного риска, финмодель). Если появятся junior-позиции в аналитике, буду рад пообщаться.

### KPI бренда за 5 месяцев
- 500+ контактов в LinkedIn, 40+ постов, 2+ поста с охватом более 5 000
- 300+ подписчиков в Telegram-канале
- 7 репозиториев с README, 150+ коммитов
- 10+ входящих сообщений от рекрутеров или аналитиков — главный показатель

---

## 13. Подготовка к собеседованиям

### Типичный процесс найма аналитика в СНГ
1. Скрининг с рекрутером (15–30 мин)
2. **Тестовое задание** (SQL + Excel или Python, 1–3 дня) — очень распространено
3. Техническое интервью: live SQL + вопросы по статистике и метрикам
4. Кейс-интервью: продуктовый или финансовый кейс
5. Финал с руководителем и поведенческие вопросы

### SQL на собеседовании (тренировать на время)
- 100 задач на DataLemur и LeetCode уровня Medium
- 10 паттернов из недели 7 — писать без подсказок за 10 минут каждый
- Вслух проговаривать ход решения

### Вопросы по статистике (примеры)
- Что такое p-value простыми словами?
- Чем отличаются ошибки I и II рода?
- Как определить размер выборки для A/B-теста?
- Почему нельзя смотреть результаты A/B каждый день и останавливать тест при значимости?
- Среднее или медиана для чека — что выбрать и почему?

### Вопросы по финансам
- Как связаны три формы отчётности? Что случится с балансом и Cash Flow, если амортизация вырастет на 10?
- EBITDA против чистой прибыли
- Как посчитать LTV? Что такое payback period?
- Что такое NPL и cost of risk? Как читать винтажную кривую?
- Рассрочка 0% на 12 месяцев: на чём зарабатывает компания? (комиссия магазина, MDR, штрафы, кросс-продажи)
- NPV против IRR: когда они противоречат друг другу?

### Бизнес-кейсы (фреймворк: уточнить → декомпозировать → гипотезы → данные → вывод)
- «GMV Uzum Market упал на 15% за неделю. Твои действия?»
- «Approval rate в рассрочке вырос, а через 3 месяца выросла просрочка. Что анализировать?»
- «Как оценить эффект от бесплатной доставки?»
- «Посчитай юнит-экономику одного заказа в доставке»
- «Какие 5 метрик ты бы вынес на дашборд CFO маркетплейса?»

### Поведенческие вопросы (STAR)
Подготовить 6 историй: сложная задача, ошибка и выводы, конфликт или разногласие, самостоятельное обучение (твой 5-месячный путь — сильная история), работа с дедлайном, инициатива.

### Ресурсы
- 📖 «Ace the Data Science Interview» (Nick Singh, автор DataLemur)
- 🛠 [DataLemur](https://datalemur.com) — вопросы по SQL, статистике и продукту
- 📺 [Mock interviews для аналитиков](https://www.youtube.com/results?search_query=data+analyst+mock+interview+sql)
- 📺 На русском: [собеседование аналитика данных](https://www.youtube.com/results?search_query=%D1%81%D0%BE%D0%B1%D0%B5%D1%81%D0%B5%D0%B4%D0%BE%D0%B2%D0%B0%D0%BD%D0%B8%D0%B5+%D0%B0%D0%BD%D0%B0%D0%BB%D0%B8%D1%82%D0%B8%D0%BA%D0%B0+%D0%B4%D0%B0%D0%BD%D0%BD%D1%8B%D1%85+sql)
- 🤝 Пробные собеседования с друзьями или в Telegram-сообществах (обмен: ты собеседуешь — тебя собеседуют)

---

## 14. Справочник формул и метрик (для заучивания)

> На платформе это станет интерактивным справочником + карточками Anki + тренажёром.

### Excel — топ-60 функций аналитика
| Категория | Функции |
|---|---|
| Логика | `IF`, `IFS`, `AND`, `OR`, `NOT`, `IFERROR`, `IFNA`, `SWITCH`, `XOR` |
| Условная агрегация | `SUMIFS`, `COUNTIFS`, `AVERAGEIFS`, `MAXIFS`, `MINIFS`, `SUMPRODUCT`, `SUBTOTAL`, `AGGREGATE` |
| Поиск | `XLOOKUP`, `XMATCH`, `INDEX`, `MATCH`, `VLOOKUP`, `HLOOKUP`, `OFFSET`, `INDIRECT`, `CHOOSE` |
| Динамические массивы | `FILTER`, `UNIQUE`, `SORT`, `SORTBY`, `SEQUENCE`, `TAKE`, `DROP`, `CHOOSECOLS`, `VSTACK`, `HSTACK`, `TOCOL` |
| LET/LAMBDA | `LET`, `LAMBDA`, `MAP`, `REDUCE`, `SCAN`, `BYROW`, `BYCOL` |
| Текст | `TEXT`, `TEXTJOIN`, `TEXTSPLIT`, `TEXTBEFORE`, `TEXTAFTER`, `TRIM`, `CLEAN`, `SUBSTITUTE`, `LEFT`, `RIGHT`, `MID`, `LEN`, `FIND`, `SEARCH`, `VALUE` |
| Дата | `TODAY`, `EOMONTH`, `EDATE`, `DATEDIF`, `NETWORKDAYS`, `WORKDAY`, `WEEKDAY`, `WEEKNUM`, `YEARFRAC` |
| Финансы | `PV`, `FV`, `PMT`, `IPMT`, `PPMT`, `RATE`, `NPER`, `NPV`, `XNPV`, `IRR`, `XIRR`, `MIRR`, `EFFECT`, `NOMINAL`, `SLN`, `DB` |
| Статистика | `AVERAGE`, `MEDIAN`, `MODE`, `STDEV.S`, `VAR.S`, `PERCENTILE.INC`, `QUARTILE.INC`, `CORREL`, `FORECAST.LINEAR`, `FORECAST.ETS`, `TREND`, `RANK.EQ` |

### Финансовые формулы
- **Сложный процент:** FV = PV × (1 + r)ⁿ
- **Дисконтирование:** PV = FV / (1 + r)ⁿ
- **NPV** = Σ CFₜ / (1 + r)ᵗ − I₀
- **Аннуитетный платёж:** PMT = P × r / (1 − (1 + r)⁻ⁿ)
- **Эффективная годовая ставка:** EAR = (1 + i/m)ᵐ − 1
- **Валовая маржа** = (Выручка − Себестоимость) / Выручка
- **EBITDA** = Операционная прибыль + Амортизация
- **ROE** = Чистая прибыль / Собственный капитал; **ROA** = Чистая прибыль / Активы
- **Current ratio** = Оборотные активы / Краткосрочные обязательства
- **Debt/EBITDA**, **Interest coverage** = EBIT / Проценты
- **Expected Loss** = PD × LGD × EAD
- **NIM** = (Процентные доходы − Процентные расходы) / Средние доходные активы

### Метрики e-commerce и продукта
- **GMV** = Σ стоимости заказов; **Выручка маркетплейса** = GMV × take rate (+ услуги)
- **AOV** = GMV / Число заказов
- **Конверсия** = Заказы / Сессии (или пользователи)
- **Retention Nдня/месяца** = активные в периоде N из когорты / размер когорты
- **Churn** = 1 − Retention
- **ARPU** = Выручка / Пользователи
- **LTV** ≈ ARPU × Валовая маржа × Время жизни (или ARPU × маржа / churn)
- **CAC** = Маркетинговые расходы / Новые клиенты; **LTV/CAC > 3** — здоровая экономика
- **Payback** = CAC / (ARPU × маржа) в месяцах
- **Contribution margin на заказ** = Выручка с заказа − переменные затраты (доставка, платёж, упаковка, маркетинг)
- **DAU/MAU** — stickiness

### Кредитные метрики
- **DPD-корзины:** Current, 1–30, 31–60, 61–90, 90+
- **NPL ratio** = Кредиты 90+ / Весь портфель
- **Cost of Risk** = Резервы за период / Средний портфель
- **Roll rate** = Доля перешедших из корзины N в N+1
- **Vintage** = Просрочка когорты выдач по месяцам жизни (MOB)
- **Approval rate** = Одобренные / Заявки
- **Gini** = 2 × AUC − 1

---

## 15. Библиотека ресурсов

### YouTube-каналы
| Канал | Тема | Язык |
|---|---|---|
| [Alex The Analyst](https://www.youtube.com/@AlexTheAnalyst) | SQL, Excel, Power BI, Python, карьера | EN |
| [Luke Barousse](https://www.youtube.com/@LukeBarousse) | полные бесплатные курсы SQL, Excel, Python для аналитиков | EN |
| [Leila Gharani](https://www.youtube.com/@LeilaGharani) | Excel и Power BI | EN |
| [Kenji Explains](https://www.youtube.com/@KenjiExplains) | Excel, финансы | EN |
| [ExcelIsFun](https://www.youtube.com/@excelisfun) | Excel и Power BI очень подробно | EN |
| [Guy in a Cube](https://www.youtube.com/@GuyInACube) | Power BI | EN |
| [SQLBI](https://www.youtube.com/@SQLBI) | DAX (лучшие в мире) | EN |
| [How to Power BI](https://www.youtube.com/@HowtoPowerBI) | дизайн отчётов Power BI | EN |
| [StatQuest](https://www.youtube.com/@statquest) | статистика и ML | EN |
| [Corey Schafer](https://www.youtube.com/@coreyms) | Python, pandas | EN |
| [Keith Galli](https://www.youtube.com/@KeithGalli) | pandas, проекты | EN |
| [Rob Mulla](https://www.youtube.com/@robmulla) | EDA, pandas | EN |
| [freeCodeCamp](https://www.youtube.com/@freecodecamp) | полные курсы | EN |
| [Accounting Stuff](https://www.youtube.com/@AccountingStuff) | бухучёт | EN |
| [The Plain Bagel](https://www.youtube.com/@ThePlainBagel) | финансы | EN |
| [Планета Excel](https://www.planetaexcel.ru) | Excel | RU |
| Selfedu (Сергей Балакирев) — [поиск](https://www.youtube.com/results?search_query=selfedu+pandas) | Python, pandas | RU |

### Практика
[SQLBolt](https://sqlbolt.com) · [Stepik SQL](https://stepik.org/course/63054) · [sql-ex.ru](https://sql-ex.ru) · [pgexercises](https://pgexercises.com) · [LeetCode SQL 50](https://leetcode.com/studyplan/top-sql-50/) · [DataLemur](https://datalemur.com) · [StrataScratch](https://www.stratascratch.com) · [HackerRank](https://www.hackerrank.com/domains/sql) · [FreeSQL (Oracle)](https://freesql.com) · [ClickHouse Playground](https://play.clickhouse.com) · [Kaggle](https://www.kaggle.com/learn)

### Датасеты
- [Olist Brazilian E-Commerce](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce) — маркетплейс
- [Home Credit Default Risk](https://www.kaggle.com/c/home-credit-default-risk) — кредитный риск
- [Maven Analytics Data Playground](https://mavenanalytics.io/data-playground) — бизнес-датасеты
- [ЦБ РУз — курсы валют JSON](https://cbu.uz/ru/arkhiv-kursov-valyut/json/), [stat.uz](https://stat.uz), [data.egov.uz](https://data.egov.uz) — Узбекистан
- [Kaggle Datasets](https://www.kaggle.com/datasets) — поиск: «sales», «bank», «loan», «e-commerce», «A/B test»

### Книги
| Книга | Зачем |
|---|---|
| «Статистика и котики» (В. Савельев) | лёгкий вход в статистику |
| «Python for Data Analysis» (W. McKinney) — [бесплатно](https://wesmckinney.com/book/) | pandas из первых рук |
| «Storytelling with Data» (C. N. Knaflic) | визуализация и подача выводов |
| «The Definitive Guide to DAX» (Russo, Ferrari) | справочник DAX |
| «Financial Intelligence» (Berman, Knight) | финансы для не-финансистов |
| «Lean Analytics» (Croll, Yoskovitz) | метрики бизнеса |
| «Ace the Data Science Interview» (N. Singh) | собеседования |

### Офлайн- и онлайн-школы (если нужна структура и ментор, платно)
- Узбекистан: школы IT Park, Najot Ta'lim, PDP Academy и др. — проверь программы «Data Analytics»
- Онлайн на русском: Karpov.Courses (симуляторы SQL и аналитика), Яндекс Практикум («Аналитик данных», первая часть бесплатно)

> Этот план покрывает программу таких курсов бесплатными ресурсами. Платная школа даёт дисциплину, ментора и сеть контактов — решай по бюджету.

---

## 16. KPI прогресса и контрольные точки

### Контрольные точки (Go / No-Go)
| Конец недели | Должен уметь | Проверка |
|---|---|---|
| 4 | построить финмодель с графиком платежей и сценариями | Проект 1 + тест месяца 1 ≥ 80% |
| 8 | решать SQL Medium за 15 минут, писать когорты | HackerRank SQL Advanced ✅ |
| 12 | собрать финансовый дашборд Power BI с DAX | PL-300 ✅ |
| 16 | анализ и A/B-тест в pandas | Проекты 4–6 ✅ |
| 20 | пройти собеседование | 2+ приглашения на интервью |

### Количественные цели
| Метрика | Цель |
|---|---|
| Часов обучения | 400–500 |
| SQL-задач решено | 250+ |
| Excel-упражнений | 150+ |
| Мер DAX написано | 60+ |
| Python-ноутбуков | 15+ |
| Проектов в портфолио | 7 |
| Сертификатов | 6+ (из них PL-300 обязательно) |
| Карточек Anki | 400+ |
| Постов LinkedIn | 40+ |
| Откликов на вакансии | 40+ |

### Если отстаёшь от графика
1. Не бросай неделю: сократи теорию до минимума и оставь практику.
2. Порядок урезания: Oracle PL/SQL → ClickHouse → Superset → ML-скоринг → прогнозирование. **Нельзя урезать:** SQL, Excel, Power BI, базовые финансы и бренд.
3. Интенсив сдвигается на стандартный трек — это нормально.

---

## 17. Архитектура будущей платформы (web app на GitHub Pages)

Платформа — это этот план, превращённый в интерактивное приложение. Работает бесплатно на GitHub Pages, без сервера и баз данных: всё выполняется в браузере.

### Разделы приложения
| Раздел | Что внутри |
|---|---|
| 🏠 **Дашборд** | текущая неделя, задачи на сегодня, прогресс по навыкам (радар), стрик дней, часы, обратный отсчёт до PL-300 |
| 🗺 **Роадмап** | 20 недель → дни → уроки; чек-боксы; переключатель «Стандарт / Интенсив» |
| 📚 **Модули** | Excel · Финансы · Статистика · SQL · Oracle · ClickHouse · Power BI · Python · Бизнес-метрики · Карьера: теория (Markdown), видео, ссылки, конспект |
| 🧪 **SQL-песочница** | настоящий SQL в браузере (DuckDB-WASM или PGlite — PostgreSQL в браузере) на данных маркетплейса; задачи с автопроверкой результата |
| 🐍 **Python-песочница** | Python + pandas в браузере (Pyodide); задачи с автопроверкой |
| 📊 **Тренажёр Excel-формул** | вводишь формулу — движок считает её на мини-таблице (HyperFormula) и проверяет ответ; финансовые калькуляторы (NPV, IRR, PMT, график платежей) |
| 🧠 **Справочник и карточки** | все формулы и метрики из раздела 14; режим карточек с интервальным повторением; экспорт в Anki |
| ✅ **Тесты** | квизы по модулям, итоговые экзамены месяцев, тренажёр PL-300 |
| 🏅 **Сертификаты** | трекер: статус, дедлайн, цена, ссылка, Financial Aid |
| 💼 **Портфолио** | 8 проектов: шаблоны README, чек-листы, статус |
| 📣 **Бренд** | контент-план, банк идей для постов, шаблоны сообщений, KPI бренда |
| 🎯 **Поиск работы** | CRM откликов (канбан), банк вопросов для собеседований, STAR-истории |
| 📓 **Дневник** | ежедневный лог «что изучил», часы, настроение; экспорт |

### Технологии (предложение)
- **Vite + React + TypeScript** — быстрое статическое SPA; **Tailwind CSS** — стили
- Контент — **Markdown/MDX-файлы** в репозитории: уроки легко дописывать без программирования
- **DuckDB-WASM** или **PGlite** — SQL в браузере; **Pyodide** — Python в браузере; **HyperFormula** — Excel-формулы
- **Прогресс** — localStorage + экспорт и импорт JSON (бэкап); позже по желанию синхронизация через GitHub Gist
- **PWA** — работает офлайн и ставится на телефон
- **GitHub Actions → GitHub Pages** — автодеплой при каждом коммите
- Язык интерфейса — русский (позже можно добавить узбекский и английский)

### Порядок разработки
1. Каркас: роутинг, навигация, дашборд, роадмап с чек-боксами, сохранение прогресса, деплой на Pages
2. Контент: модули и уроки месяца 1 (Excel и финансы) + справочник формул
3. SQL-песочница + задачи месяца 2
4. Тренажёр Excel-формул + финансовые калькуляторы
5. Power BI (теория, DAX-справочник, квизы PL-300)
6. Python-песочница + задачи месяца 4
7. Трекеры: сертификаты, портфолио, бренд, CRM откликов, дневник
8. Карточки с интервальным повторением, PWA, полировка

---

*План составлен 1 декабря 2026 г. Требования вакансий и цены сертификатов меняются — сверяй раз в месяц.*
