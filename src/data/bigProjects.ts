/** Большие проекты «с нуля до показа рекрутеру»: пошаговые задачи, контрольные ответы, макет результата и упаковка. */

export interface ProjectStep {
  id: string;
  title: string;
  task: string; // markdown
  output: string; // что должно получиться
  example?: string; // пример кода/формулы
  check?: { lab: string; q: string; question: string; unit?: string; tol?: number; type?: 'number' | 'text' };
}

export interface BigProject {
  id: string;
  emoji: string;
  title: string;
  role: string; // для какой вакансии
  weeks: string;
  level: string;
  stack: string[];
  pitch: string; // одна фраза для рекрутера
  business: string; // бизнес-контекст
  files: string[];
  stages: { title: string; steps: ProjectStep[] }[];
  mock: {
    title: string;
    kpis: [string, string, string][]; // подпись, значение, комментарий
    bars: { label: string; value: number }[];
    barsTitle: string;
    line: number[];
    lineTitle: string;
    table: string[][];
  };
  inspiration: { label: string; url: string }[];
  readme: string;
  post: string;
  questions: string[]; // что спросят на собеседовании
}

const pin = (q: string) => `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(q)}`;
const dribbble = (q: string) => `https://dribbble.com/search/${encodeURIComponent(q)}`;
const behance = (q: string) => `https://www.behance.net/search/projects?search=${encodeURIComponent(q)}`;
const pbiGallery = 'https://community.fabric.microsoft.com/t5/Data-Stories-Gallery/bd-p/DataStoriesGallery';

const SHOWCASE_STEPS = (repo: string): ProjectStep[] => [
  {
    id: 'readme',
    title: 'README, который читают за 30 секунд',
    task: 'Оформите README по шаблону ниже: бизнес-вопрос, 3 вывода с цифрами, скриншот дашборда в первом экране, стек, структура папок, «что бы я сделал дальше».',
    output: `Репозиторий \`${repo}\` с README и папками /data, /sql, /notebooks, /dashboard, /presentation`,
  },
  {
    id: 'video',
    title: 'Видео-демо на 2–3 минуты',
    task: 'Запишите экран (OBS, Loom или Xbox Game Bar — Win+Alt+R): 20 секунд — задача, 90 секунд — дашборд и 3 инсайта, 30 секунд — рекомендации. Загрузите на YouTube (по ссылке) и вставьте ссылку в README.',
    output: 'Ссылка на видео в README',
  },
  {
    id: 'post',
    title: 'Пост в LinkedIn и Telegram',
    task: 'Опубликуйте пост по шаблону: проблема → что сделал → 3 цифры → скриншот → ссылка на GitHub. Отметьте 2–3 аналитиков из целевых компаний, которые могут дать обратную связь (вежливо).',
    output: 'Пост опубликован, ссылка добавлена в «Портфолио» и на страницу «Мой путь»',
  },
];

export const BIG_PROJECTS: BigProject[] = [
  {
    id: 'bp-marketplace',
    emoji: '🛒',
    title: 'Маркетплейс: от сырых данных до отчёта CFO',
    role: 'Data Analyst / Financial Analyst (e-commerce, Uzum Market)',
    weeks: 'Недели 8–12 · 25–35 часов',
    level: 'Средний',
    stack: ['PostgreSQL', 'SQL', 'Python', 'Power BI', 'PowerPoint'],
    pitch: 'Построил end-to-end аналитику маркетплейса: SQL-витрины, когорты, P&L и дашборд CFO с рекомендациями на 18 млн сум в месяц.',
    business: 'Маркетплейс растёт, но CFO не понимает, какие категории и продавцы приносят деньги, где теряются клиенты и почему EBITDA отрицательная. Нужна единая картина и рекомендации.',
    files: ['marketplace_schema.sql', 'customers.csv', 'sellers.csv', 'products.csv', 'orders.csv', 'order_items.csv', 'budget.csv', 'marketplace_pnl.xlsx'],
    stages: [
      {
        title: '1. Данные',
        steps: [
          { id: 'load', title: 'Развернуть базу', task: 'Создайте базу в PostgreSQL, выполните `marketplace_schema.sql` и загрузите 7 CSV через DBeaver. Проверьте количество строк в каждой таблице.', output: 'База `findata` с 7 таблицами', example: 'SELECT COUNT(*) FROM orders;  -- около 10 тысяч' },
          { id: 'quality', title: 'Проверка качества данных', task: 'Напишите 5 проверок: дубли order_id, NULL в ключевых полях, заказы без позиций, отрицательные цены, даты вне диапазона. Зафиксируйте результат в `sql/00_quality.sql`.', output: 'Файл с проверками и комментариями «что нашёл»' },
          { id: 'mart', title: 'Витрина заказов', task: 'Создайте VIEW `mart_orders`: заказ + клиент + GMV заказа + число позиций + месяц. Дальше все запросы — только к витрине.', output: 'VIEW mart_orders', example: 'CREATE VIEW mart_orders AS\nSELECT o.*, c.city, c.channel,\n       DATE_TRUNC(\'month\', o.order_date)::date AS month,\n       SUM(i.quantity * i.price) AS gmv\nFROM orders o\nJOIN customers c USING (customer_id)\nJOIN order_items i USING (order_id)\nGROUP BY o.order_id, c.city, c.channel;' },
        ],
      },
      {
        title: '2. Анализ',
        steps: [
          { id: 'gmv', title: 'GMV и динамика', task: 'GMV доставленных заказов по месяцам, рост MoM, лучший месяц 2026.', output: '`sql/01_gmv.sql`', check: { lab: 'sql-local', q: 'gmv2026', question: 'GMV доставленных заказов за 2026 год', unit: 'сум', tol: 1 } },
          { id: 'cohorts', title: 'Когорты и удержание', task: 'Retention по когортам первого заказа (M0–M6) — тепловая карта. Какая когорта удерживается хуже и почему?', output: '`sql/02_cohorts.sql` + график', check: { lab: 'sql-local', q: 'ret_mar', question: 'Retention M1 когорты марта 2026, %', unit: '%', tol: 0.05 } },
          { id: 'sellers', title: 'Продавцы и категории', task: 'Топ-10 продавцов, доля топ-10 в GMV (концентрация), лучший продавец в каждой категории.', output: '`sql/03_sellers.sql`', check: { lab: 'sql-local', q: 'top_home', question: 'Продавец №1 по GMV в категории «Дом»', type: 'text' } },
          { id: 'pnl', title: 'P&L полугодия', task: 'Соберите P&L в Excel по кейсу `marketplace_pnl.xlsx` (выручка = GMV × комиссия, расходы, EBITDA).', output: 'Лист P&L', check: { lab: 'excel-pnl', q: 'ebitda', question: 'EBITDA за полугодие', unit: 'сум', tol: 1 } },
        ],
      },
      {
        title: '3. Дашборд',
        steps: [
          { id: 'model', title: 'Модель в Power BI', task: 'Подключитесь к PostgreSQL (или CSV), постройте звезду: FactOrders, FactItems, DimCustomer, DimProduct, DimSeller, DimDate.', output: 'Модель без связей «многие ко многим»' },
          { id: 'measures', title: '20 мер DAX', task: 'GMV, Orders, AOV, Buyers, Repeat %, Cancel %, YoY, MoM, YTD, доля категории, план-факт (budget).', output: 'Папка мер «_Measures»' },
          { id: 'dash', title: 'Дашборд CFO (3 страницы)', task: 'Executive summary (4 KPI + тренд), Категории и продавцы, Клиенты и когорты. Ориентируйтесь на макет ниже и примеры из подборок вдохновения.', output: '.pbix + скриншоты' },
        ],
      },
      {
        title: '4. Презентация',
        steps: [
          { id: 'deck', title: 'Отчёт CFO на 7 слайдов', task: 'Итог → 3 аргумента → рекомендации с эффектом → приложение. Прогоните через проверку .pptx в практикуме «Переделать плохую презентацию».', output: 'deck.pdf в репозитории' },
        ],
      },
      { title: '5. Упаковка и показ', steps: SHOWCASE_STEPS('marketplace-analytics') },
    ],
    mock: {
      title: 'Маркетплейс · Executive summary · 2026',
      kpis: [['GMV 2026', '20,7 млрд', 'доставленные заказы'], ['Покупатели', '3 006', 'в 2026 году'], ['AOV', '2,84 млн', 'средний чек'], ['Retention M1', '18%', 'когорта марта']],
      bars: [{ label: 'Электр.', value: 62 }, { label: 'Дом', value: 11 }, { label: 'Одежда', value: 10 }, { label: 'Детск.', value: 6 }, { label: 'Красота', value: 5 }],
      barsTitle: 'Доля GMV по категориям, %',
      line: [42, 48, 55, 51, 60, 66, 71, 69, 78, 84, 95],
      lineTitle: 'GMV по месяцам 2026',
      table: [['Продавец', 'GMV', 'Доля'], ['Магазин №24', '2,9 млрд', '8,1%'], ['Магазин №18', '2,4 млрд', '6,6%'], ['Магазин №32', '2,1 млрд', '5,9%']],
    },
    inspiration: [
      { label: 'Pinterest: e-commerce dashboard', url: pin('ecommerce sales dashboard power bi') },
      { label: 'Pinterest: executive KPI dashboard', url: pin('executive kpi dashboard design') },
      { label: 'Dribbble: sales analytics', url: dribbble('sales analytics dashboard') },
      { label: 'Галерея Power BI Data Stories', url: pbiGallery },
    ],
    readme: `# Маркетплейс: аналитика от сырых данных до отчёта CFO

**Вопрос бизнеса:** какие категории и продавцы приносят деньги, где теряются клиенты и как вывести EBITDA в плюс?

**Ключевые выводы**
1. ...% GMV даёт одна категория — риск концентрации.
2. Retention M1 когорты марта — ...%, ниже соседних из-за ...
3. EBITDA за полугодие ... млн сум: доставка растёт быстрее выручки.

**Рекомендации:** ... (эффект ≈ ... млн сум в месяц)

![Дашборд](dashboard/executive.png)

**Стек:** PostgreSQL · SQL (CTE, оконные функции) · Power BI (DAX) · Excel · PowerPoint
**Данные:** синтетический датасет маркетплейса (10 тыс. заказов), FinData Academy.
**Структура:** /sql — запросы, /dashboard — pbix и скриншоты, /presentation — отчёт CFO.`,
    post: `Собрал аналитику маркетплейса от сырых CSV до отчёта для CFO 📊

Задача: понять, какие категории и продавцы приносят деньги и почему EBITDA отрицательная.

Что сделал:
• SQL-витрины и 5 проверок качества данных в PostgreSQL
• Когортный анализ удержания
• Дашборд в Power BI (20 мер DAX)
• Отчёт CFO на 7 слайдов

3 главных вывода: ...

Код и дашборд: [ссылка на GitHub]
Буду рад обратной связи от аналитиков e-commerce!`,
    questions: ['Как вы проверяли качество данных?', 'Почему retention когорты марта ниже?', 'Как считаете вклад категории в EBITDA?', 'Что бы вы сделали, будь у вас ещё неделя?'],
  },
  {
    id: 'bp-risk',
    emoji: '💳',
    title: 'BNPL-риск: скоринг, винтажи и эффективность коллекшна',
    role: 'Risk / Collection Data Analyst (Uzum Nasiya, Uzum Bank)',
    weeks: 'Недели 14–17 · 30–40 часов',
    level: 'Продвинутый',
    stack: ['Python', 'pandas', 'scikit-learn', 'SQL', 'Power BI'],
    pitch: 'Проанализировал портфель рассрочки на 5 000 кредитов: нашёл худший винтаж и канал, построил скоринг и выбрал порог по прибыли, оценил эффективность каналов коллекшна.',
    business: 'Рассрочка растёт, но просрочка весенних выдач выше. Руководитель риска спрашивает: что сломалось, как ужесточить одобрение без потери выручки и куда тратить бюджет взыскания.',
    files: ['loans_portfolio.csv', 'collection_cases.csv'],
    stages: [
      {
        title: '1. Портфель',
        steps: [
          { id: 'eda', title: 'Знакомство с портфелем', task: 'Загрузите `loans_portfolio.csv`, распределения суммы, срока, ставки; доли каналов; DPD-корзины.', output: '`01_eda.ipynb`', example: "df = pd.read_csv('loans_portfolio.csv', parse_dates=['issue_date'])\ndf['bucket'] = pd.cut(df.dpd, [-1, 0, 30, 60, 90, 10_000], labels=['0', '1-30', '31-60', '61-90', '90+'])" },
          { id: 'npl', title: 'NPL и PAR30', task: 'Посчитайте NPL по сумме и PAR30 по количеству. Сравните каналы.', output: 'Таблица метрик', check: { lab: 'python-loans', q: 'npl', question: 'NPL ratio по сумме, %', unit: '%', tol: 0.005 } },
          { id: 'vintage', title: 'Винтажи', task: 'Винтажная таблица: месяц выдачи × доля DPD > 30. Найдите худший винтаж и объясните гипотезой (канал, сумма, нагрузка на доход).', output: 'Тепловая карта винтажей', check: { lab: 'python-loans', q: 'worst_vintage', question: 'Худший винтаж янв–авг 2026 (ГГГГ-ММ)', type: 'text' } },
        ],
      },
      {
        title: '2. Скоринг',
        steps: [
          { id: 'features', title: 'Признаки', task: 'Целевая переменная: DPD > 90. Признаки: amount, term, rate, income, нагрузка = amount/term/income, канал (one-hot). Разделите train/test 70/30 со stratify.', output: '`02_features.ipynb`' },
          { id: 'model', title: 'Логистическая регрессия', task: 'Обучите модель, посчитайте ROC-AUC и Gini на тесте, нарисуйте ROC-кривую.', output: 'Gini ≥ 0,3 — хорошо для синтетики', example: "from sklearn.linear_model import LogisticRegression\nfrom sklearn.metrics import roc_auc_score\nm = LogisticRegression(max_iter=1000).fit(X_tr, y_tr)\nauc = roc_auc_score(y_te, m.predict_proba(X_te)[:, 1])\nprint('Gini', 2 * auc - 1)" },
          { id: 'cutoff', title: 'Порог по прибыли', task: 'Для порогов PD от 2% до 30%: одобрено, ожидаемая маржа (ставка × сумма × (1 − PD)), ожидаемые потери (PD × LGD 60% × сумма). Выберите порог с максимальной прибылью.', output: 'График прибыли от порога' },
        ],
      },
      {
        title: '3. Коллекшн',
        steps: [
          { id: 'recovery', title: 'Recovery по корзинам', task: 'Загрузите `collection_cases.csv`: recovery rate = оплачено / долг по корзинам DPD и месяцам.', output: '`03_collection.ipynb`', check: { lab: 'collection', q: 'recovery', question: 'Общий recovery rate, %', unit: '%', tol: 0.005 } },
          { id: 'channels', title: 'Каналы и стоимость', task: 'Для корзины 31–60: сколько сум взыскано на 1 сум затрат по каждому каналу (SMS, звонок, визит). Какой канал выгоднее?', output: 'Рекомендация по каналам', check: { lab: 'collection', q: 'best_channel_31_60', question: 'Самый эффективный канал для корзины 31–60', type: 'text' } },
          { id: 'ptp', title: 'Обещания оплатить', task: 'Доля выполненных promise-to-pay, лучший агент по recovery (звонки).', output: 'Рейтинг агентов', check: { lab: 'collection', q: 'best_agent', question: 'Лучший агент по recovery на звонках', type: 'text' } },
        ],
      },
      {
        title: '4. Дашборд риска',
        steps: [{ id: 'dash', title: 'Power BI: риск и коллекшн', task: 'Страницы: Портфель (NPL, PAR30, корзины), Винтажи (матрица с условным форматом), Коллекшн (recovery по каналам и корзинам).', output: '.pbix + скриншоты' }],
      },
      { title: '5. Упаковка и показ', steps: SHOWCASE_STEPS('bnpl-risk-analytics') },
    ],
    mock: {
      title: 'Риск рассрочки · портфель и коллекшн',
      kpis: [['Портфель', '5 000', 'кредитов'], ['NPL', '5,7%', 'по сумме'], ['PAR30', '9,4%', 'по количеству'], ['Recovery', '52%', 'коллекшн']],
      bars: [{ label: 'app', value: 4 }, { label: 'partner', value: 6 }, { label: 'web', value: 11 }],
      barsTitle: 'Доля DPD > 90 по каналам, %',
      line: [7, 8, 7, 9, 13, 14, 12, 9, 8],
      lineTitle: 'Доля DPD > 30 по винтажам 2026',
      table: [['Корзина', 'Recovery', 'Лучший канал'], ['1–30', '62%', 'SMS'], ['31–60', '45%', 'SMS'], ['90+', '18%', 'визит']],
    },
    inspiration: [
      { label: 'Pinterest: credit risk dashboard', url: pin('credit risk dashboard') },
      { label: 'Pinterest: loan portfolio dashboard', url: pin('loan portfolio dashboard power bi') },
      { label: 'Behance: fintech analytics', url: behance('fintech analytics dashboard') },
      { label: 'Галерея Power BI Data Stories', url: pbiGallery },
    ],
    readme: `# BNPL-риск: скоринг, винтажи и коллекшн

**Вопрос бизнеса:** почему выросла просрочка весенних выдач, как ужесточить одобрение без потери прибыли и куда направить бюджет взыскания?

**Ключевые выводы**
1. Худший винтаж — ...: доля DPD > 30 на ... п.п. выше среднего, основной вклад — канал ...
2. Скоринг (логистическая регрессия): Gini ...; порог PD ...% даёт +...% прибыли портфеля.
3. Для корзины 31–60 SMS взыскивают ... сум на 1 сум затрат — в ... раз выгоднее звонков.

![Дашборд](dashboard/risk.png)

**Стек:** Python (pandas, scikit-learn) · SQL · Power BI
**Данные:** синтетический портфель 5 000 рассрочек и 6 000 кейсов взыскания (FinData Academy).`,
    post: `Разобрал портфель рассрочки как риск-аналитик 💳

• Винтажный анализ: нашёл, какие выдачи «испортили» портфель
• Скоринг на логистической регрессии и выбор порога по прибыли, а не по Gini
• Эффективность коллекшна: какой канал взыскивает больше на 1 сум затрат

Главный инсайт: ...
GitHub: [ссылка]`,
    questions: ['Почему выбирали порог по прибыли, а не по Gini?', 'Что такое винтаж и чем он лучше NPL?', 'Как бы вы проверили модель через 3 месяца?', 'Как распределили бы бюджет коллекшна?'],
  },
  {
    id: 'bp-delivery',
    emoji: '🛵',
    title: 'Юнит-экономика быстрой доставки (dark store)',
    role: 'Financial / Operations Analyst (Uzum Tezkor, q-commerce)',
    weeks: 'Недели 4–6 и 13–14 · 20–25 часов',
    level: 'Средний',
    stack: ['Excel', 'Python', 'Power BI'],
    pitch: 'Посчитал юнит-экономику даркстора на 8 200 заказах: contribution margin на заказ, стоимость курьера, точку безубыточности и сценарии выхода в плюс.',
    business: 'Даркстор работает месяц: заказов много, но EBITDA отрицательная. Директор спрашивает: зарабатываем ли мы на заказе, где теряем деньги и сколько заказов нужно для безубыточности.',
    files: ['delivery_orders.csv', 'courier_shifts.csv', 'delivery_assumptions.csv'],
    stages: [
      {
        title: '1. Данные',
        steps: [
          { id: 'load', title: 'Загрузка и очистка', task: 'Загрузите три файла в Excel (Power Query) или pandas. Исключите отменённые заказы, приведите ts к дате и часу.', output: 'Чистые таблицы заказов и смен', check: { lab: 'delivery-unit', q: 'orders', question: 'Сколько заказов без отмен?', tol: 0.5 } },
          { id: 'ops', title: 'Операционные метрики', task: 'Средний чек, заказы по часам и зонам, среднее время доставки по зонам, доля опозданий (> 25 мин), UPH курьеров (заказы / час смены).', output: 'Лист «Операции»', check: { lab: 'delivery-unit', q: 'uph', question: 'UPH: заказы на час смены курьера (2 знака)', tol: 0.005 } },
        ],
      },
      {
        title: '2. Юнит-экономика',
        steps: [
          { id: 'unit', title: 'Contribution margin на заказ', task: 'Маржа товара (корзина × наценка − промо) − упаковка − эквайринг − стоимость курьера на заказ.', output: 'Водопад юнит-экономики заказа', example: 'CM на заказ = (Корзина × 22% − Промо) − 3 500 − (Корзина − Промо) × 1,2% − Курьер/заказ', check: { lab: 'delivery-unit', q: 'cm_order', question: 'Contribution margin на заказ, сум', unit: 'сум', tol: 1 } },
          { id: 'breakeven', title: 'Точка безубыточности', task: 'Постоянные расходы / CM на заказ. Сколько заказов в месяц нужно, во сколько раз больше текущего?', output: 'Расчёт и график', check: { lab: 'delivery-unit', q: 'breakeven_orders', question: 'Заказов в месяц для безубыточности', tol: 1 } },
          { id: 'scenarios', title: 'Сценарии', task: 'Таблица чувствительности: CM на заказ при разном среднем чеке (±20%) и UPH (1,5 → 2,5). Какие 2 рычага сильнее всего?', output: 'Таблица данных и выводы' },
        ],
      },
      {
        title: '3. Дашборд',
        steps: [{ id: 'dash', title: 'Операционно-финансовый дашборд', task: 'KPI (заказы, AOV, CM/заказ, % опозданий), тепловая карта заказов «день недели × час», водопад юнит-экономики, зоны на карте или в таблице.', output: '.pbix или Excel-дашборд' }],
      },
      { title: '4. Упаковка и показ', steps: SHOWCASE_STEPS('dark-store-unit-economics') },
    ],
    mock: {
      title: 'Даркстор · октябрь 2026',
      kpis: [['Заказы', '8 203', 'без отмен'], ['AOV', '165 тыс', 'средний чек'], ['CM / заказ', '4,4 тыс', 'после курьера'], ['Опоздания', '7%', '> 25 минут']],
      bars: [{ label: 'Сергели', value: 24 }, { label: 'Чиланзар', value: 18 }, { label: 'М-Улугбек', value: 15 }, { label: 'Юнусабад', value: 14 }, { label: 'Яккасарай', value: 13 }],
      barsTitle: 'Среднее время доставки по зонам, мин',
      line: [3, 4, 5, 7, 7, 6, 5, 6, 8, 10, 11, 10, 8, 5],
      lineTitle: 'Заказы по часам (09–22)',
      table: [['Статья', 'На заказ', 'Доля'], ['Маржа товара', '33,9 тыс', '100%'], ['Курьер', '−22,0 тыс', '−65%'], ['Упаковка и эквайринг', '−5,5 тыс', '−16%']],
    },
    inspiration: [
      { label: 'Pinterest: delivery operations dashboard', url: pin('delivery operations dashboard') },
      { label: 'Pinterest: unit economics waterfall', url: pin('unit economics waterfall chart') },
      { label: 'Dribbble: logistics dashboard', url: dribbble('logistics dashboard') },
    ],
    readme: `# Юнит-экономика быстрой доставки

**Вопрос:** зарабатывает ли даркстор на заказе и сколько заказов нужно для безубыточности?

**Выводы**
1. CM на заказ ... сум: курьер съедает ...% маржи товара.
2. Безубыточность при ... заказах в месяц — в ... раз больше текущего.
3. Рост UPH с ... до 2,0 и чека на 10% дают +... сум на заказ.

![Дашборд](dashboard/delivery.png)

**Стек:** Excel (Power Query, таблицы данных) · Python (pandas) · Power BI
**Данные:** синтетические 8 тыс. заказов даркстора и смены 40 курьеров (FinData Academy).`,
    post: `Посчитал юнит-экономику даркстора 🛵

Каждый заказ приносит ... сум маржи после курьера, а для безубыточности нужно ... заказов в месяц.
Главный рычаг — производительность курьеров (UPH), а не средний чек.

Водопад юнит-экономики и дашборд — на GitHub: [ссылка]`,
    questions: ['Что входит в переменные затраты на заказ?', 'Почему UPH важнее среднего чека?', 'Как бы вы проверили гипотезу A/B-тестом?', 'Как учли промо?'],
  },
  {
    id: 'bp-macro',
    emoji: '🇺🇿',
    title: 'Макро-радар Узбекистана: автоматический пайплайн данных',
    role: 'Data Analyst / Analytics Engineer (банки, финтех)',
    weeks: 'Недели 16–18 · 20–30 часов',
    level: 'Продвинутый',
    stack: ['Python', 'API', 'Airflow', 'PostgreSQL', 'Streamlit / Power BI'],
    pitch: 'Построил ежедневный пайплайн курсов ЦБ РУз в PostgreSQL на Airflow и публичный дашборд волатильности сума с автообновлением.',
    business: 'Казначейству и финансовому директору нужна ежедневная сводка: курс сума к USD, EUR, RUB, волатильность и влияние на импортные закупки. Сейчас это делают вручную.',
    files: [],
    stages: [
      {
        title: '1. Источник',
        steps: [
          { id: 'api', title: 'API ЦБ РУз', task: 'Изучите JSON `https://cbu.uz/ru/arkhiv-kursov-valyut/json/` и архив по дате `.../json/all/ГГГГ-ММ-ДД/`. Напишите функцию загрузки курсов за дату.', output: '`etl/fetch.py`', example: "import requests, pandas as pd\n\ndef fetch(date: str) -> pd.DataFrame:\n    url = f'https://cbu.uz/ru/arkhiv-kursov-valyut/json/all/{date}/'\n    data = requests.get(url, timeout=30).json()\n    df = pd.DataFrame(data)[['Ccy', 'Rate', 'Diff', 'Date']]\n    df['Rate'] = df['Rate'].astype(float)\n    return df" },
          { id: 'history', title: 'История за год', task: 'Загрузите курсы за последние 365 дней (с паузой между запросами), сохраните в PostgreSQL таблицу `fx_rates(date, ccy, rate)` с первичным ключом (date, ccy).', output: 'Таблица с ~365 × 3 строк' },
        ],
      },
      {
        title: '2. Пайплайн',
        steps: [
          { id: 'dag', title: 'DAG в Airflow', task: 'DAG `fx_daily`: extract (API) → transform (валидация, пропуски) → load (UPSERT в PostgreSQL) → report (CSV/Excel). Расписание ежедневно, retries, catchup=False. Загрузите .py файл — платформа проверит 8 правил в практикуме «Airflow DAG».', output: '`dags/fx_daily.py`' },
          { id: 'tests', title: 'Проверки данных', task: 'В transform: курс > 0, нет дублей (date, ccy), изменение за день < 10% — иначе задача падает с понятной ошибкой.', output: 'Функция validate()' },
        ],
      },
      {
        title: '3. Аналитика',
        steps: [
          { id: 'vol', title: 'Волатильность', task: 'Дневная доходность, 30-дневная скользящая волатильность (std × √252), максимальное дневное движение. Сравните USD, EUR, RUB.', output: '`notebooks/volatility.ipynb`', example: "df['ret'] = df.groupby('ccy').rate.pct_change()\ndf['vol30'] = df.groupby('ccy').ret.transform(lambda s: s.rolling(30).std() * 252 ** 0.5)" },
          { id: 'impact', title: 'Влияние на закупки', task: 'Сценарий: импорт на 1 млн USD в месяц. Сколько сум переплатили бы при закупке по максимальному курсу месяца против среднего?', output: 'Таблица по месяцам' },
        ],
      },
      {
        title: '4. Дашборд',
        steps: [{ id: 'app', title: 'Публичный дашборд', task: 'Streamlit-приложение (бесплатно на Streamlit Community Cloud) или Power BI Publish to web — только на открытых данных! KPI курса, график за год, волатильность, калькулятор импорта.', output: 'Публичная ссылка' }],
      },
      { title: '5. Упаковка и показ', steps: SHOWCASE_STEPS('uz-macro-radar') },
    ],
    mock: {
      title: 'Макро-радар · курс сума',
      kpis: [['USD', '12 850', 'сум'], ['За 30 дней', '+0,8%', 'к USD'], ['Волатильность', '4,1%', 'годовая'], ['Обновлено', 'сегодня', 'Airflow 09:00']],
      bars: [{ label: 'USD', value: 4.1 }, { label: 'EUR', value: 7.3 }, { label: 'RUB', value: 12.6 }],
      barsTitle: 'Годовая волатильность, %',
      line: [50, 51, 52, 52, 54, 55, 55, 57, 58, 58, 60, 61],
      lineTitle: 'Курс USD/UZS за год (индекс)',
      table: [['Валюта', 'Курс', 'Δ день'], ['USD', '12 850', '+0,04%'], ['EUR', '14 020', '−0,11%'], ['RUB', '142', '+0,30%']],
    },
    inspiration: [
      { label: 'Pinterest: currency dashboard', url: pin('currency exchange rate dashboard') },
      { label: 'Pinterest: streamlit dashboard', url: pin('streamlit dashboard design') },
      { label: 'Dribbble: finance dashboard', url: dribbble('finance dashboard') },
      { label: 'Streamlit Gallery', url: 'https://streamlit.io/gallery' },
    ],
    readme: `# Макро-радар Узбекистана

Ежедневный пайплайн курсов ЦБ РУз: API → Airflow → PostgreSQL → дашборд.

**Что умеет:** обновляется каждый день в 09:00, проверяет данные, считает волатильность и стоимость импорта в сумах.

![Архитектура](docs/architecture.png)
![Дашборд](docs/dashboard.png)

**Стек:** Python · Airflow · PostgreSQL · Streamlit
**Данные:** открытый API Центрального банка Республики Узбекистан.
**Живая версия:** [ссылка]`,
    post: `Сделал автоматический «макро-радар» для Узбекистана 🇺🇿

Каждое утро Airflow забирает курсы ЦБ РУз, проверяет их и обновляет дашборд.
Внутри: волатильность сума к USD/EUR/RUB и калькулятор стоимости импорта.

Живой дашборд и код: [ссылки]`,
    questions: ['Что будет, если API ЦБ не ответит?', 'Как избежать дублей при повторном запуске?', 'Почему catchup=False?', 'Как бы вы масштабировали на 50 источников?'],
  },
  {
    id: 'bp-valuation',
    emoji: '📈',
    title: 'Оценка финтех-компании (DCF) и инвест-меморандум',
    role: 'FP&A / Financial Analyst / Investment Analyst',
    weeks: 'Недели 4 и 12 · 15–20 часов',
    level: 'Средний',
    stack: ['Excel', 'Финмоделирование', 'PowerPoint'],
    pitch: 'Построил DCF-модель финтех-компании с анализом чувствительности (WACC × g) и инвест-меморандум на 6 слайдов.',
    business: 'Инвестиционный комитет рассматривает долю в быстрорастущем финтехе. Нужна оценка стоимости, ключевые допущения и риски — на одной странице и в модели, которую можно проверить.',
    files: ['dcf_task.xlsx'],
    stages: [
      {
        title: '1. Модель',
        steps: [
          { id: 'rev', title: 'Прогноз выручки и EBITDA', task: 'На листе «DCF (заполнить)» прогноз на 2027–2031 по допущениям. Все формулы ссылаются на лист допущений.', output: 'Выручка и EBITDA по годам', check: { lab: 'dcf', q: 'rev2031', question: 'Выручка 2031, сум', unit: 'сум', tol: 1 } },
          { id: 'fcf', title: 'Свободный денежный поток (FCFF)', task: 'NOPAT = (EBITDA − D&A) × (1 − налог); FCFF = NOPAT + D&A − Capex − ΔNWC.', output: 'Строка FCFF', check: { lab: 'dcf', q: 'fcf2027', question: 'FCFF 2027, сум (может быть отрицательным)', unit: 'сум', tol: 1 } },
          { id: 'ev', title: 'Стоимость компании', task: 'PV FCFF, терминальная стоимость по Гордону, EV, стоимость акционерного капитала и цена акции.', output: 'Блок оценки', example: 'TV = FCFF_2031 × (1 + g) / (WACC − g)\nEV = Σ PV(FCFF) + TV / (1 + WACC)^5', check: { lab: 'dcf', q: 'ev', question: 'Enterprise Value, сум', unit: 'сум', tol: 1 } },
        ],
      },
      {
        title: '2. Анализ',
        steps: [
          { id: 'sens', title: 'Чувствительность WACC × g', task: 'Двумерная таблица данных: WACC 18–26%, g 4–8%. Отметьте условным форматированием зону, где цена выше текущей.', output: 'Таблица 5 × 5' },
          { id: 'tvshare', title: 'Проверка здравого смысла', task: 'Какая доля EV приходится на терминальную стоимость? Если > 75% — обсудите риск в меморандуме.', output: 'Комментарий', check: { lab: 'dcf', q: 'tv_share', question: 'Доля терминальной стоимости в EV, %', unit: '%', tol: 0.05 } },
        ],
      },
      {
        title: '3. Меморандум',
        steps: [{ id: 'memo', title: 'Инвест-меморандум на 6 слайдов', task: 'Итог (рекомендация и диапазон цены) → бизнес → допущения → оценка → чувствительность → риски. Пройдите автопроверку .pptx.', output: 'memo.pdf' }],
      },
      { title: '4. Упаковка и показ', steps: SHOWCASE_STEPS('fintech-dcf-valuation') },
    ],
    mock: {
      title: 'Оценка · DCF · базовый сценарий',
      kpis: [['EV', '564 млрд', 'сум'], ['Цена акции', '384 тыс', 'сум'], ['WACC', '22%', 'g = 6%'], ['Доля TV', '73%', 'в EV']],
      bars: [{ label: '2027', value: -11 }, { label: '2028', value: 28 }, { label: '2029', value: 74 }, { label: '2030', value: 120 }, { label: '2031', value: 163 }],
      barsTitle: 'FCFF по годам, млрд сум',
      line: [609, 840, 1092, 1332, 1533],
      lineTitle: 'Выручка 2027–2031, млрд сум',
      table: [['WACC \\ g', '5%', '6%', '7%'], ['20%', '…', '…', '…'], ['22%', '…', '384 тыс', '…'], ['24%', '…', '…', '…']],
    },
    inspiration: [
      { label: 'Pinterest: financial model excel design', url: pin('financial model excel design') },
      { label: 'Pinterest: investment memo slides', url: pin('investment memo presentation slides') },
      { label: 'Behance: financial report design', url: behance('financial report design') },
    ],
    readme: `# Оценка финтех-компании методом DCF

**Рекомендация:** ... — справедливая цена ...–... тыс. сум за акцию (базовый сценарий ...).

**Ключевые допущения:** рост выручки 45% → 15%, EBITDA margin 8% → 21%, WACC 22%, g 6%.
**Чувствительность:** при WACC 24% цена падает на ...%.

![Модель](docs/model.png)

**Файлы:** /model — Excel-модель, /memo — инвест-меморандум (PDF).`,
    post: `Оценил быстрорастущий финтех методом DCF 📈

• Прогноз FCFF на 5 лет и терминальная стоимость
• Таблица чувствительности WACC × g
• Инвест-меморандум на 6 слайдов

Главный риск: 73% стоимости — в терминальной стоимости, поэтому ...
Модель: [ссылка]`,
    questions: ['Почему WACC 22%?', 'Чем FCFF отличается от FCFE?', 'Что делать, если доля TV > 75%?', 'Как бы вы оценили компанию мультипликаторами?'],
  },
];
