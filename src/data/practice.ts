/** Практикумы на реальных файлах. Эталонные ответы — в practiceAnswers.json (генерирует scripts/build-practice.mjs). */
import ANSWERS from './practiceAnswers.json';

export interface PracticeQuestion {
  id: string;
  q: string;
  type: 'number' | 'text' | 'choice';
  unit?: string;
  tol?: number; // допустимая абсолютная погрешность
  options?: string[];
  hint: string;
}

export interface Lab {
  id: string;
  module: 'excel' | 'sql' | 'powerbi' | 'python' | 'stats' | 'present' | 'cases';
  title: string;
  week: number;
  level: 'Базовый' | 'Средний' | 'Продвинутый';
  minutes: number;
  tools: string;
  story: string; // бизнес-контекст
  files: { name: string; desc: string }[];
  steps: string[];
  questions: PracticeQuestion[];
  upload?: { kind: 'clean-sales' | 'deck' | 'pnl' | 'loan' | 'dag'; title: string; desc: string; accept: string };
}

const CITIES = ['Ташкент', 'Самарканд', 'Бухара', 'Андижан', 'Наманган', 'Фергана'];
const CATS = ['Электроника', 'Одежда', 'Дом', 'Красота', 'Продукты'];

export const LABS: Lab[] = [
  {
    id: 'excel-clean',
    module: 'excel',
    title: 'Очистка выгрузки продаж',
    week: 1,
    level: 'Базовый',
    minutes: 60,
    tools: 'Excel: TRIM, PROPER, VALUE, «Удалить дубликаты», Power Query',
    story: 'Отдел продаж прислал выгрузку за I квартал. В ней дубликаты, города записаны по-разному («  ташкент », «ТАШКЕНТ»), часть количеств и дат сохранены как текст. Руководитель просит чистые данные и выручку.',
    files: [{ name: 'sales_raw.xlsx', desc: 'Сырая выгрузка: 425 строк, лист «Продажи»' }],
    steps: [
      'Сохраните копию файла — исходник не меняйте.',
      'Удалите дубликаты (Данные → Удалить дубликаты по всем столбцам).',
      'Приведите города и категории к единому виду: `=PROPER(TRIM(C2))`, затем вставьте как значения.',
      'Превратите текстовые количества в числа (`=VALUE()` или «Текст по столбцам»).',
      'Превратите даты-текст «05.03.2026» в настоящие даты (Power Query с локалью «Русский» или `DATE`, `MID`).',
      'Добавьте столбец **revenue** = qty × price.',
      'Ответьте на вопросы и загрузите итоговый файл — платформа проверит каждый пункт.',
    ],
    questions: [
      { id: 'dups', q: 'Сколько строк были дубликатами?', type: 'number', hint: 'Строк до удаления минус строк после.' },
      { id: 'orders', q: 'Сколько уникальных заказов осталось?', type: 'number', hint: 'Количество строк после удаления дубликатов.' },
      { id: 'cities', q: 'Сколько разных городов после приведения названий к единому виду?', type: 'number', hint: '`=COUNTA(UNIQUE(...))` по очищенному столбцу.' },
      { id: 'revenue', q: 'Общая выручка (сумма revenue)', type: 'number', unit: 'сум', tol: 1, hint: '`=SUM(revenue)` — только после удаления дубликатов.' },
      { id: 'tashkent', q: 'Выручка Ташкента', type: 'number', unit: 'сум', tol: 1, hint: '`=SUMIFS(revenue; city; "Ташкент")`' },
      { id: 'aov', q: 'Средний чек заказа (выручка / число заказов), округлить до целого', type: 'number', unit: 'сум', tol: 1, hint: '`=ROUND(выручка / заказы; 0)`' },
    ],
    upload: { kind: 'clean-sales', title: 'Загрузите очищенный файл', desc: 'Первый лист: order_id, date, city, category, qty, price, revenue. Подойдёт .xlsx или .csv.', accept: '.xlsx,.csv' },
  },
  {
    id: 'excel-pnl',
    module: 'excel',
    title: 'P&L маркетплейса за полугодие',
    week: 2,
    level: 'Средний',
    minutes: 90,
    tools: 'Excel: XLOOKUP, SUMIFS, сводные таблицы, EOMONTH',
    story: 'CFO просит управленческий P&L за январь–июнь: GMV, выручку (комиссия зависит от категории), расходы и EBITDA по месяцам.',
    files: [{ name: 'marketplace_pnl.xlsx', desc: 'Листы: «Транзакции» (3 000 строк), «Комиссии», «Расходы»' }],
    steps: [
      'В «Транзакциях» добавьте столбцы **month** (`=MONTH(date)`) и **commission** (`=XLOOKUP(category; Комиссии[category]; Комиссии[commission])`).',
      'Добавьте **revenue** = gmv × commission.',
      'Соберите P&L на отдельном листе: строки — GMV, Выручка, Доставка, Маркетинг, Зарплаты, IT, EBITDA; столбцы — месяцы (SUMIFS по month).',
      'Посчитайте итоги за полугодие и долю каждой категории в выручке (сводная таблица).',
    ],
    questions: [
      { id: 'gmv_q1', q: 'GMV за I квартал (январь–март)', type: 'number', unit: 'сум', tol: 1, hint: '`=SUMIFS(gmv; month; "<=3")`' },
      { id: 'revenue', q: 'Выручка (комиссия) за полугодие, округлить до целого', type: 'number', unit: 'сум', tol: 1, hint: 'Сумма gmv × commission по всем строкам.' },
      { id: 'top_cat', q: 'Категория с наибольшей выручкой', type: 'choice', options: CATS, hint: 'Сводная: строки — category, значения — сумма revenue.' },
      { id: 'ebitda', q: 'EBITDA за полугодие (выручка − все расходы), округлить до целого', type: 'number', unit: 'сум', tol: 1, hint: 'Сложите все четыре статьи расходов за 6 месяцев.' },
      { id: 'mom_june', q: 'Рост выручки в июне к маю, % (1 знак)', type: 'number', unit: '%', tol: 0.05, hint: '(июнь / май − 1) × 100' },
      { id: 'share_el', q: 'Доля Электроники в выручке за полугодие, % (1 знак)', type: 'number', unit: '%', tol: 0.05, hint: 'Выручка Электроники / вся выручка × 100' },
    ],
    upload: { kind: 'pnl', title: 'Загрузите свою книгу Excel', desc: 'Проверим лист «Транзакции» (month, commission, revenue) и наличие отдельного листа P&L.', accept: '.xlsx' },
  },
  {
    id: 'excel-loan',
    module: 'excel',
    title: 'График платежей по кредиту',
    week: 4,
    level: 'Средний',
    minutes: 60,
    tools: 'Excel: PMT, IPMT, PPMT, EDATE, EFFECT',
    story: 'Клиент Uzum Bank берёт 18 000 000 сум на 18 месяцев под 28% годовых. Нужно построить график и сравнить аннуитет с дифференцированными платежами.',
    files: [{ name: 'loan_task.xlsx', desc: 'Лист «Параметры» и пустой шаблон «График (заполнить)»' }],
    steps: [
      'Ссылайтесь на параметры абсолютными ссылками ($B$2 …), не вбивайте числа в формулы.',
      'Даты платежей: `=EDATE(дата_выдачи; №)`.',
      'Аннуитет: платёж `=PMT(ставка/12; срок; -сумма)`, проценты = остаток × ставка/12, тело = платёж − проценты.',
      'Проверка: остаток после последнего платежа = 0.',
      'Рядом постройте дифференцированный график: тело = сумма / срок, проценты на остаток.',
    ],
    questions: [
      { id: 'pmt', q: 'Ежемесячный аннуитетный платёж (2 знака)', type: 'number', unit: 'сум', tol: 0.02, hint: '`=PMT(28%/12; 18; -18000000)`' },
      { id: 'int1', q: 'Проценты в первом платеже', type: 'number', unit: 'сум', tol: 0.02, hint: 'Сумма × 28% / 12' },
      { id: 'bal6', q: 'Остаток долга после 6-го платежа (2 знака)', type: 'number', unit: 'сум', tol: 0.05, hint: 'Столбец «Остаток» в 6-й строке графика.' },
      { id: 'over_ann', q: 'Переплата по аннуитету за весь срок (2 знака)', type: 'number', unit: 'сум', tol: 0.05, hint: 'Платёж × 18 − сумма кредита' },
      { id: 'over_diff', q: 'Переплата при дифференцированных платежах', type: 'number', unit: 'сум', tol: 0.05, hint: 'Сумма процентов дифференцированного графика.' },
      { id: 'eff', q: 'Эффективная годовая ставка, % (2 знака)', type: 'number', unit: '%', tol: 0.01, hint: '`=EFFECT(28%; 12)`' },
    ],
    upload: { kind: 'loan', title: 'Загрузите заполненный график', desc: 'Проверим лист «График»: платежи, проценты, тело долга, остаток после 6-го и последнего платежа, даты.', accept: '.xlsx' },
  },
  {
    id: 'excel-budget',
    module: 'excel',
    title: 'План-факт и факторный анализ',
    week: 4,
    level: 'Средний',
    minutes: 45,
    tools: 'Excel: формулы, waterfall-диаграмма',
    story: 'Закрытие октября: выручка ниже плана. Финансовый директор спрашивает, сколько потеряли из-за объёма (GMV), а сколько — из-за ставки комиссии.',
    files: [{ name: 'budget_vs_actual.xlsx', desc: 'План и факт GMV и take rate по 5 категориям' }],
    steps: [
      'Выручка = GMV × take rate (для плана и для факта).',
      'Эффект объёма по категории = (Факт GMV − План GMV) × План take rate.',
      'Эффект ставки = Факт GMV × (Факт take rate − План take rate).',
      'Проверьте: объём + ставка = общее отклонение.',
      'Постройте waterfall: план → эффект объёма → эффект ставки → факт.',
    ],
    questions: [
      { id: 'plan_rev', q: 'Плановая выручка, всего', type: 'number', unit: 'сум', tol: 1, hint: 'Σ План GMV × План take rate' },
      { id: 'fact_rev', q: 'Фактическая выручка, всего', type: 'number', unit: 'сум', tol: 1, hint: 'Σ Факт GMV × Факт take rate' },
      { id: 'variance', q: 'Отклонение факт − план', type: 'number', unit: 'сум', tol: 1, hint: 'Факт − План (может быть отрицательным).' },
      { id: 'volume', q: 'Эффект объёма, всего', type: 'number', unit: 'сум', tol: 1, hint: 'Σ (Vф − Vп) × Rп' },
      { id: 'rate', q: 'Эффект ставки, всего', type: 'number', unit: 'сум', tol: 1, hint: 'Σ Vф × (Rф − Rп)' },
      { id: 'worst', q: 'Категория с наибольшим отрицательным отклонением выручки', type: 'choice', options: CATS, hint: 'Отсортируйте отклонения по категориям по возрастанию.' },
    ],
  },
  {
    id: 'sql-local',
    module: 'sql',
    title: 'SQL на своём PostgreSQL',
    week: 8,
    level: 'Средний',
    minutes: 120,
    tools: 'PostgreSQL + DBeaver: импорт CSV, CTE, оконные функции',
    story: 'Настоящая работа начинается с загрузки данных в базу. Разверните базу маркетплейса у себя и ответьте на вопросы руководителя.',
    files: [
      { name: 'marketplace_schema.sql', desc: 'CREATE TABLE для 7 таблиц и инструкция по загрузке' },
      { name: 'customers.csv', desc: 'Клиенты' },
      { name: 'sellers.csv', desc: 'Продавцы' },
      { name: 'products.csv', desc: 'Товары' },
      { name: 'orders.csv', desc: 'Заказы' },
      { name: 'order_items.csv', desc: 'Позиции заказов' },
      { name: 'loans.csv', desc: 'Рассрочки' },
      { name: 'budget.csv', desc: 'План GMV 2026' },
    ],
    steps: [
      'Создайте базу `findata` в DBeaver.',
      'Выполните `marketplace_schema.sql`.',
      'Загрузите CSV в таблицы в том же порядке (сначала справочники, потом заказы): ПКМ по таблице → Импорт данных.',
      'Проверьте количество строк: `SELECT COUNT(*) FROM orders;`',
      'Напишите запросы к вопросам ниже и сохраните их в репозиторий `sql-practice`.',
    ],
    questions: [
      { id: 'gmv2026', q: 'GMV доставленных заказов за 2026 год', type: 'number', unit: 'сум', tol: 1, hint: "orders JOIN order_items, status = 'delivered', order_date >= '2026-01-01'" },
      { id: 'sam_repeat', q: 'Сколько покупателей из Самарканда сделали 2+ доставленных заказа?', type: 'number', hint: 'GROUP BY customer_id HAVING COUNT(*) >= 2' },
      { id: 'ret_mar', q: 'Retention M1 когорты марта 2026 (первый заказ в марте, любой заказ в апреле), % (1 знак)', type: 'number', unit: '%', tol: 0.05, hint: 'Когорта = месяц MIN(order_date) клиента.' },
      { id: 'par30', q: 'PAR30: доля суммы незакрытых рассрочек с DPD > 30, % (2 знака)', type: 'number', unit: '%', tol: 0.005, hint: "status <> 'closed'; SUM(amount) FILTER (WHERE dpd > 30) / SUM(amount)" },
      { id: 'best_month', q: 'Месяц 2026 с максимальным GMV доставленных заказов (формат ГГГГ-ММ)', type: 'text', hint: "TO_CHAR(DATE_TRUNC('month', order_date), 'YYYY-MM')" },
      { id: 'top_home', q: 'Продавец №1 по GMV доставленных заказов в категории «Дом» (seller_name)', type: 'text', hint: 'order_items → products → sellers, ORDER BY SUM(...) DESC LIMIT 1' },
    ],
  },
  {
    id: 'powerbi-sales',
    module: 'powerbi',
    title: 'Дашборд продаж в Power BI',
    week: 10,
    level: 'Продвинутый',
    minutes: 180,
    tools: 'Power BI Desktop: Power Query, звезда, календарь, DAX, time intelligence',
    story: 'Постройте модель продаж за 2025–2026 и отчёт для CFO. Ответы на вопросы — значения ваших мер DAX.',
    files: [
      { name: 'pbi_fact_sales.csv', desc: 'Факт продаж по дням (дата, товар, город, кол-во, выручка, себестоимость)' },
      { name: 'pbi_dim_product.csv', desc: 'Справочник товаров (40 товаров, 5 категорий)' },
      { name: 'pbi_budget_2026.csv', desc: 'План выручки 2026 по месяцам и категориям' },
    ],
    steps: [
      'Загрузите три CSV через Power Query, проверьте типы (date — Дата).',
      'Создайте таблицу календаря `DimDate = CALENDAR(DATE(2025;1;1); DATE(2026;12;31))` и отметьте её как таблицу дат.',
      'Связи: DimDate[Date] → fact[date], dim_product[product_id] → fact[product_id]; бюджет — через месяц (столбец Month в DimDate) и категорию.',
      'Меры: `Revenue`, `Cost`, `Margin %`, `Revenue LY` (SAMEPERIODLASTYEAR), `YoY %`, `Revenue YTD`, `Rolling 12M` (DATESINPERIOD), `Plan`, `Plan Var %`.',
      'Сверьте значения мер с ответами ниже.',
    ],
    questions: [
      { id: 'ytd', q: 'Выручка 2026 YTD (январь–ноябрь)', type: 'number', unit: 'сум', tol: 1, hint: 'TOTALYTD([Revenue]; DimDate[Date]) на 30.11.2026' },
      { id: 'yoy_nov', q: 'YoY выручки за ноябрь 2026 к ноябрю 2025, % (1 знак)', type: 'number', unit: '%', tol: 0.05, hint: 'DIVIDE([Revenue] − [Revenue LY]; [Revenue LY])' },
      { id: 'margin', q: 'Валовая маржа 2026, % (1 знак)', type: 'number', unit: '%', tol: 0.05, hint: '(Revenue − Cost) / Revenue' },
      { id: 'share_el', q: 'Доля Электроники в выручке 2026, % (1 знак)', type: 'number', unit: '%', tol: 0.05, hint: 'DIVIDE([Revenue]; CALCULATE([Revenue]; ALL(dim_product[category])))' },
      { id: 'plan_var', q: 'Отклонение факта от плана за 2026, % (1 знак)', type: 'number', unit: '%', tol: 0.05, hint: 'DIVIDE([Revenue] − [Plan]; [Plan])' },
      { id: 'r12', q: 'Rolling 12M выручка на ноябрь 2026 (дек 2025 – ноя 2026)', type: 'number', unit: 'сум', tol: 1, hint: 'CALCULATE([Revenue]; DATESINPERIOD(DimDate[Date]; MAX(DimDate[Date]); -12; MONTH))' },
    ],
  },
  {
    id: 'python-loans',
    module: 'python',
    title: 'Портфель рассрочек в pandas',
    week: 16,
    level: 'Продвинутый',
    minutes: 120,
    tools: 'Python: pandas, groupby, винтажи',
    story: 'Риск-менеджер Uzum Nasiya просит оценить качество портфеля: просрочку, каналы и худшие винтажи.',
    files: [{ name: 'loans_portfolio.csv', desc: '5 000 рассрочек: дата выдачи, канал, сумма, срок, ставка, доход, DPD' }],
    steps: [
      "Загрузите: `df = pd.read_csv('loans_portfolio.csv', parse_dates=['issue_date'])`.",
      'Посчитайте метрики портфеля по сумме и по количеству.',
      "Винтаж = `df.issue_date.dt.to_period('M')`; доля DPD > 30 по винтажам.",
      'Оформите ноутбук с выводами и сохраните в GitHub.',
    ],
    questions: [
      { id: 'npl', q: 'NPL ratio по сумме (DPD > 90), % (2 знака)', type: 'number', unit: '%', tol: 0.005, hint: 'df.loc[df.dpd > 90, "amount"].sum() / df.amount.sum() * 100' },
      { id: 'par30', q: 'Доля кредитов (по количеству) с DPD > 30, % (2 знака)', type: 'number', unit: '%', tol: 0.005, hint: '(df.dpd > 30).mean() * 100' },
      { id: 'worst_channel', q: 'Канал с наибольшей долей кредитов DPD > 90', type: 'choice', options: ['app', 'partner_store', 'web'], hint: "df.assign(bad=df.dpd > 90).groupby('channel').bad.mean()" },
      { id: 'worst_vintage', q: 'Худший винтаж января–августа 2026 по доле DPD > 30 (ГГГГ-ММ)', type: 'text', hint: 'Фильтр issue_date в 2026-01..2026-08, groupby по месяцу.' },
      { id: 'wrate', q: 'Средневзвешенная по сумме ставка кредитов с rate > 0, % (2 знака)', type: 'number', unit: '%', tol: 0.005, hint: '(amount × rate).sum() / amount.sum() × 100' },
      { id: 'median', q: 'Медианная сумма кредита', type: 'number', unit: 'сум', tol: 1, hint: 'df.amount.median()' },
    ],
  },
  {
    id: 'stats-ab',
    module: 'stats',
    title: 'Анализ A/B-теста чекаута',
    week: 15,
    level: 'Средний',
    minutes: 60,
    tools: 'Excel или Python: конверсии, z-тест, SRM',
    story: 'Продуктовая команда тестировала новый чекаут с показом платежа по рассрочке (группа B). Нужно решить, раскатывать ли его.',
    files: [{ name: 'ab_test.csv', desc: '20 000 пользователей: группа, конверсия, выручка' }],
    steps: [
      'Сначала проверьте сплит (SRM): хи-квадрат для размеров групп против 50/50.',
      'Посчитайте конверсию и ARPU по группам.',
      'z-тест для двух долей (объединённая доля), двусторонний p-value.',
      'Сформулируйте решение для бизнеса.',
    ],
    questions: [
      { id: 'conv_a', q: 'Конверсия группы A, % (2 знака)', type: 'number', unit: '%', tol: 0.005, hint: 'Среднее converted в группе A × 100' },
      { id: 'conv_b', q: 'Конверсия группы B, % (2 знака)', type: 'number', unit: '%', tol: 0.005, hint: 'Среднее converted в группе B × 100' },
      { id: 'pvalue', q: 'p-value z-теста для двух долей (4 знака)', type: 'number', tol: 0.0003, hint: 'z = (pB − pA) / √(p(1−p)(1/nA + 1/nB)); p = 2·(1 − Φ(|z|))' },
      { id: 'arpu_b', q: 'ARPU группы B (выручка / пользователи), округлить до целого', type: 'number', unit: 'сум', tol: 1, hint: 'Сумма revenue группы B / число пользователей B' },
      { id: 'srm', q: 'p-value SRM-проверки (хи-квадрат против 50/50), 3 знака', type: 'number', tol: 0.002, hint: 'χ² = Σ (n − N/2)² / (N/2), 1 степень свободы' },
      { id: 'decision', q: 'Решение', type: 'choice', options: ['Раскатывать B на всех', 'Не раскатывать: эффект не доказан', 'Не доверять тесту: сломан сплит'], hint: 'Сначала SRM, потом p-value.' },
    ],
  },
  {
    id: 'delivery-unit',
    module: 'cases',
    title: 'Юнит-экономика даркстора',
    week: 5,
    level: 'Средний',
    minutes: 120,
    tools: 'Excel (Power Query, сводные) или Python (pandas)',
    story: 'Даркстор быстрой доставки отработал октябрь: 8 тысяч заказов, но EBITDA отрицательная. Директор спрашивает, зарабатываем ли мы на заказе и сколько заказов нужно для безубыточности.',
    files: [
      { name: 'delivery_orders.csv', desc: 'Заказы за октябрь: зона, корзина, промо, время доставки, курьер, отмена' },
      { name: 'courier_shifts.csv', desc: 'Смены курьеров: часы, заказы, оплата' },
      { name: 'delivery_assumptions.csv', desc: 'Наценка, упаковка, эквайринг, аренда, персонал' },
    ],
    steps: [
      'Исключите отменённые заказы (cancelled = 1) из всех расчётов.',
      'Маржа товара на заказ = корзина × наценка − промо.',
      'Переменные затраты: упаковка + эквайринг (от оплаченной суммы: корзина − промо) + курьеры (сумма pay из смен / заказы).',
      'Contribution margin (CM) = маржа товара − переменные затраты; EBITDA = Σ CM − аренда − персонал.',
      'Точка безубыточности = постоянные расходы / CM на заказ (округлить вверх).',
    ],
    questions: [
      { id: 'orders', q: 'Сколько заказов без отмен?', type: 'number', hint: 'COUNTIFS(cancelled; 0)' },
      { id: 'aov', q: 'Средний чек (basket_value) заказов без отмен, до целого', type: 'number', unit: 'сум', tol: 1, hint: 'AVERAGEIFS / mean()' },
      { id: 'uph', q: 'UPH: заказы на один час смены курьеров (2 знака)', type: 'number', tol: 0.005, hint: 'Заказы без отмен / Σ hours в courier_shifts' },
      { id: 'courier_cpo', q: 'Стоимость курьера на заказ (Σ pay / заказы), до целого', type: 'number', unit: 'сум', tol: 1, hint: 'Σ pay из courier_shifts / заказы без отмен' },
      { id: 'cm_order', q: 'Contribution margin на заказ, до целого', type: 'number', unit: 'сум', tol: 1, hint: '(Σ маржа товара − Σ упаковка − Σ эквайринг − Σ курьеры) / заказы' },
      { id: 'late', q: 'Доля опозданий (delivery_min > 25), % (1 знак)', type: 'number', unit: '%', tol: 0.05, hint: 'Среди заказов без отмен' },
      { id: 'slow_zone', q: 'Зона с самым долгим средним временем доставки', type: 'choice', options: ['Юнусабад', 'Чиланзар', 'Мирзо-Улугбек', 'Яккасарай', 'Сергели'], hint: 'Среднее delivery_min по зонам' },
      { id: 'breakeven_orders', q: 'Заказов в месяц для безубыточности (округлить вверх)', type: 'number', tol: 1, hint: '(rent_month + staff_month) / CM на заказ' },
    ],
  },
  {
    id: 'collection',
    module: 'cases',
    title: 'Эффективность коллекшна',
    week: 16,
    level: 'Продвинутый',
    minutes: 90,
    tools: 'SQL или Python: агрегаты по корзинам, каналам, агентам',
    story: 'Отдел взыскания рассрочки (Collection) просит оценить, сколько денег возвращается по корзинам просрочки, какой канал выгоднее и кто из агентов работает лучше.',
    files: [{ name: 'collection_cases.csv', desc: '6 000 кейсов: корзина DPD, долг, канал, контакты и их стоимость, обещание оплатить, оплата, агент' }],
    steps: [
      'Recovery rate = Σ paid_amount / Σ debt_amount.',
      'Cure rate = доля кейсов, где оплачен весь долг (paid_amount ≥ debt_amount).',
      'Promise-to-pay kept = среди кейсов с promise_to_pay = 1 доля оплативших ≥ 99% долга.',
      'Эффективность канала = Σ paid / Σ contact_cost — сколько сум вернули на 1 сум затрат.',
      'Агенты: только канал call, recovery по агенту.',
    ],
    questions: [
      { id: 'recovery', q: 'Общий recovery rate, % (2 знака)', type: 'number', unit: '%', tol: 0.005, hint: 'Σ paid / Σ debt × 100' },
      { id: 'rec_1_30', q: 'Recovery rate корзины 1–30, % (2 знака)', type: 'number', unit: '%', tol: 0.005, hint: 'Фильтр bucket = 1-30' },
      { id: 'cure_90', q: 'Cure rate корзины 90+, % (2 знака)', type: 'number', unit: '%', tol: 0.005, hint: 'Доля paid_amount ≥ debt_amount' },
      { id: 'ptp_kept', q: 'Доля выполненных обещаний оплатить, % (2 знака)', type: 'number', unit: '%', tol: 0.005, hint: 'promise_to_pay = 1 и paid ≥ 0,99 × debt' },
      { id: 'best_channel_31_60', q: 'Какой канал даёт больше всего сум на 1 сум затрат в корзине 31–60?', type: 'choice', options: ['sms', 'call', 'visit', 'push'], hint: 'Σ paid / Σ contact_cost по каналам, bucket = 31-60' },
      { id: 'cost_per_sum', q: 'Стоимость взыскания: Σ contact_cost / Σ paid × 100 (3 знака)', type: 'number', tol: 0.0005, hint: 'Сколько тийин затрат на 1 сум взысканного' },
      { id: 'best_agent', q: 'Лучший агент по recovery на звонках (agent_id)', type: 'text', hint: 'channel = call, GROUP BY agent_id, Σ paid / Σ debt' },
    ],
  },
  {
    id: 'dcf',
    module: 'cases',
    title: 'DCF-оценка финтех-компании',
    week: 12,
    level: 'Продвинутый',
    minutes: 120,
    tools: 'Excel: финансовая модель, NPV, таблица чувствительности',
    story: 'Инвестиционный комитет рассматривает долю в быстрорастущем финтехе. Постройте DCF-модель и оцените стоимость компании и акции.',
    files: [{ name: 'dcf_task.xlsx', desc: 'Лист «Допущения» и шаблон «DCF (заполнить)» на 2027–2031' }],
    steps: [
      'Выручка_t = Выручка_t−1 × (1 + рост_t), год 0 — 2026.',
      'EBITDA = выручка × маржа; D&A и Capex — % выручки; EBIT = EBITDA − D&A.',
      'NOPAT = EBIT × (1 − налог); ΔNWC = NWC% × (Выручка_t − Выручка_t−1).',
      'FCFF = NOPAT + D&A − Capex − ΔNWC; PV = FCFF / (1 + WACC)^t, t = 1…5.',
      'TV = FCFF_2031 × (1 + g) / (WACC − g); EV = Σ PV + TV / (1 + WACC)^5; цена = (EV − чистый долг) / акции.',
    ],
    questions: [
      { id: 'rev2031', q: 'Выручка 2031, до целого', type: 'number', unit: 'сум', tol: 1, hint: 'Пять лет роста от выручки 2026' },
      { id: 'fcf2027', q: 'FCFF 2027, до целого (может быть отрицательным)', type: 'number', unit: 'сум', tol: 1, hint: 'Большой ΔNWC при росте 45% съедает поток' },
      { id: 'pv_fcf', q: 'Сумма приведённых FCFF 2027–2031', type: 'number', unit: 'сум', tol: 1, hint: 'Σ FCFF_t / 1,22^t' },
      { id: 'tv', q: 'Терминальная стоимость на 2031 год', type: 'number', unit: 'сум', tol: 1, hint: 'Формула Гордона' },
      { id: 'ev', q: 'Enterprise Value', type: 'number', unit: 'сум', tol: 1, hint: 'Σ PV FCFF + PV(TV)' },
      { id: 'tv_share', q: 'Доля PV терминальной стоимости в EV, % (1 знак)', type: 'number', unit: '%', tol: 0.05, hint: 'PV(TV) / EV' },
      { id: 'price', q: 'Цена одной акции, до целого', type: 'number', unit: 'сум', tol: 1, hint: '(EV − чистый долг) / количество акций' },
    ],
  },
  {
    id: 'clickhouse',
    module: 'sql',
    title: 'Те же данные в ClickHouse',
    week: 8,
    level: 'Средний',
    minutes: 60,
    tools: 'ClickHouse (clickhouse-local, Docker или ClickHouse Cloud trial): uniqExact, countIf, quantile',
    story: 'В Uzum Market аналитика работает на ClickHouse. Повторите запросы к базе маркетплейса на диалекте ClickHouse — синтаксис функций отличается от PostgreSQL.',
    files: [
      { name: 'orders.csv', desc: 'Заказы' },
      { name: 'order_items.csv', desc: 'Позиции заказов' },
      { name: 'products.csv', desc: 'Товары' },
    ],
    steps: [
      'Самый простой способ — clickhouse-local: CSV читаются прямо из файла, без загрузки в базу.',
      "Пример: `SELECT count() FROM file('orders.csv', CSVWithNames)`.",
      'Используйте функции ClickHouse: `uniqExact`, `countIf`, `sumIf`, `toStartOfMonth`, `quantileExact`.',
      'Сохраните запросы в репозиторий рядом с версиями для PostgreSQL — это хороший пример для собеседования.',
    ],
    questions: [
      { id: 'buyers2026', q: 'Уникальных покупателей с доставленными заказами в 2026 году', type: 'number', hint: "uniqExact(customer_id) WHERE status = 'delivered' AND order_date >= '2026-01-01'" },
      { id: 'cancel_pct', q: 'Доля отменённых заказов в 2026 году, % (2 знака)', type: 'number', unit: '%', tol: 0.005, hint: "round(countIf(status = 'cancelled') * 100 / count(), 2)" },
      { id: 'avg_items', q: 'Среднее количество штук товара в заказе (2 знака)', type: 'number', tol: 0.005, hint: 'Сначала sum(quantity) по order_id, потом avg' },
      { id: 'top_cat', q: 'Категория с наибольшим GMV доставленных заказов в 2026', type: 'choice', options: ['Электроника', 'Одежда', 'Дом', 'Красота', 'Продукты', 'Детские товары'], hint: 'JOIN order_items и products, sum(quantity * price)' },
      { id: 'p90_delivery', q: '90-й перцентиль срока доставки доставленных заказов, дней', type: 'number', tol: 0.5, hint: 'quantileExact(0.9)(delivery_days)' },
    ],
  },
  {
    id: 'airflow-dag',
    module: 'python',
    title: 'Airflow DAG: ежедневная загрузка курсов ЦБ',
    week: 16,
    level: 'Продвинутый',
    minutes: 90,
    tools: 'Python, Apache Airflow (локально через Docker или Astro CLI)',
    story: 'Плюс в вакансии Uzum Market — Airflow. Напишите DAG, который каждое утро забирает курсы валют ЦБ РУз, проверяет их и сохраняет в базу.',
    files: [],
    steps: [
      'Задачи: extract (API cbu.uz) → transform (валидация) → load (UPSERT в PostgreSQL) → report.',
      'Расписание `@daily` (или cron `0 9 * * *`), `start_date`, `catchup=False`, `retries` в default_args.',
      'Пароли и строки подключения — только через Airflow Connections/Variables, не в коде.',
      'Можно писать в стиле TaskFlow (`@dag`, `@task`) или классических операторов.',
      'Загрузите .py файл — платформа проверит структуру DAG (не запуская код).',
    ],
    questions: [],
    upload: { kind: 'dag', title: 'Загрузите файл DAG', desc: 'Файл .py с DAG. Проверяется структура: расписание, задачи, зависимости, источник, отсутствие секретов.', accept: '.py' },
  },
  {
    id: 'present-redo',
    module: 'present',
    title: 'Переделать плохую презентацию',
    week: 11,
    level: 'Средний',
    minutes: 120,
    tools: 'PowerPoint или Google Slides (скачать как .pptx)',
    story: 'Коллега подготовил отчёт по P&L маркетплейса для CFO — 9 слайдов текста, 4 шрифта, ни одного графика. Переделайте его по правилам аналитической презентации.',
    files: [
      { name: 'bad_deck.pptx', desc: 'Плохая презентация, которую нужно переделать' },
      { name: 'marketplace_pnl.xlsx', desc: 'Данные кейса (из практикума «P&L маркетплейса»)' },
      { name: 'template_analytics.pptx', desc: 'Эталонный пример правильной презентации — откройте после своей попытки' },
    ],
    steps: [
      'Пройдите уроки модуля «Презентации».',
      'Сформулируйте главный вывод одной фразой — это заголовок 2-го слайда «Итог: …».',
      'Каждый следующий слайд — один вывод в заголовке (action title с цифрой) и один график, который его доказывает.',
      'Один шрифт, 1 акцентный цвет, текст не мельче 12 pt, не больше 60 слов на слайде.',
      'Финальный слайд — рекомендации; детали — в приложение.',
      'Сохраните как .pptx и загрузите — платформа проверит 8 правил.',
    ],
    questions: [],
    upload: { kind: 'deck', title: 'Загрузите свою презентацию', desc: 'Файл .pptx (из PowerPoint или Google Slides → Файл → Скачать → PowerPoint).', accept: '.pptx' },
  },
];

type AnswerMap = Record<string, Record<string, unknown>>;
export const PRACTICE_ANSWERS = ANSWERS as AnswerMap;
export const PNL_EXPECT = (ANSWERS as AnswerMap)['excel-pnl']._check as { comm: Record<string, number>; revenue: number; rows: number };
export const LOAN_EXPECT = (ANSWERS as AnswerMap)['excel-loan']._check as { n: number; pmt: number; int1: number; bal6: number };
export const CLEAN_EXPECT = (ANSWERS as AnswerMap)['excel-clean']._check as { orders: number; revenue: number; tashkent: number; cities: string[]; categories: string[] };
export const LAB_CITIES = CITIES;

export const fileUrl = (name: string) => `${import.meta.env.BASE_URL}practice/${name}`;
