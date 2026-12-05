/** Учебная база (синтетические данные) и задачи SQL-песочницы. Данные генерируются детерминированно (setseed). */

export const SEED_SQL = `
SELECT setseed(0.42);

CREATE TABLE customers (
  customer_id int PRIMARY KEY,
  city text NOT NULL,
  signup_date date NOT NULL,
  channel text NOT NULL
);
INSERT INTO customers
SELECT g,
  (ARRAY['Ташкент','Ташкент','Ташкент','Самарканд','Бухара','Андижан','Наманган','Фергана','Нукус','Карши'])[1 + floor(random() * 10)::int],
  date '2025-01-01' + floor(sqrt(random()) * 690)::int,
  (ARRAY['organic','organic','ads','ads','referral','partner'])[1 + floor(random() * 6)::int]
FROM generate_series(1, 4000) g;

CREATE TABLE sellers (
  seller_id int PRIMARY KEY,
  seller_name text NOT NULL,
  category text NOT NULL,
  city text NOT NULL
);
INSERT INTO sellers
SELECT g,
  'Магазин №' || g,
  (ARRAY['Электроника','Одежда','Дом','Красота','Продукты','Детские товары'])[1 + (g % 6)],
  (ARRAY['Ташкент','Ташкент','Самарканд','Бухара','Андижан','Фергана'])[1 + floor(random() * 6)::int]
FROM generate_series(1, 60) g;

CREATE TABLE products (
  product_id int PRIMARY KEY,
  seller_id int NOT NULL REFERENCES sellers,
  category text NOT NULL,
  product_name text NOT NULL,
  price numeric(14,0) NOT NULL
);
INSERT INTO products
SELECT g, s.seller_id, s.category, s.category || ' — товар ' || g,
  round((CASE s.category
    WHEN 'Электроника' THEN 800000 + random() * 9000000
    WHEN 'Одежда' THEN 80000 + random() * 600000
    WHEN 'Дом' THEN 50000 + random() * 1500000
    WHEN 'Красота' THEN 30000 + random() * 400000
    WHEN 'Продукты' THEN 10000 + random() * 150000
    ELSE 40000 + random() * 700000 END) / 1000) * 1000
FROM generate_series(1, 400) g
JOIN sellers s ON s.seller_id = 1 + (g * 7 % 60);

CREATE TABLE orders (
  order_id int PRIMARY KEY,
  customer_id int NOT NULL REFERENCES customers,
  order_date date NOT NULL,
  status text NOT NULL,
  payment_type text NOT NULL,
  delivery_days int
);
INSERT INTO orders
SELECT row_number() OVER (ORDER BY d, cid, k), cid, d,
  CASE WHEN r < 0.85 THEN 'delivered' WHEN r < 0.95 THEN 'cancelled' ELSE 'returned' END,
  (ARRAY['card','card','card','card','card','cash','cash','installment','installment','installment'])[1 + floor(random() * 10)::int],
  CASE WHEN r < 0.85 OR r >= 0.95 THEN 1 + floor(random() * 7)::int END
FROM (
  SELECT c.customer_id AS cid, k,
    CASE WHEN k = 1 THEN c.signup_date
         ELSE c.signup_date + floor(power(random(), 1.3) * (date '2026-11-30' - c.signup_date + 1))::int END AS d,
    random() AS r
  FROM customers c
  CROSS JOIN LATERAL generate_series(1,
    CASE WHEN random() + 0 * c.customer_id < 0.07 THEN 0 ELSE 1 + floor(-ln(1 - random()) * 2.2)::int END) k
) t;

CREATE TABLE order_items (
  order_id int NOT NULL REFERENCES orders,
  product_id int NOT NULL REFERENCES products,
  quantity int NOT NULL,
  price numeric(14,0) NOT NULL
);
INSERT INTO order_items
SELECT t.order_id, t.pid, t.qty, p.price
FROM (
  SELECT o.order_id, 1 + floor(random() * 400)::int AS pid,
    CASE WHEN random() < 0.75 THEN 1 WHEN random() < 0.8 THEN 2 ELSE 3 END AS qty
  FROM orders o CROSS JOIN generate_series(1, 1 + (o.order_id % 3)) k
) t JOIN products p ON p.product_id = t.pid;

CREATE TABLE loans (
  loan_id int PRIMARY KEY,
  customer_id int NOT NULL REFERENCES customers,
  issue_date date NOT NULL,
  amount numeric(14,0) NOT NULL,
  term_months int NOT NULL,
  rate numeric(5,3) NOT NULL,
  dpd int NOT NULL,
  status text NOT NULL
);
INSERT INTO loans
SELECT row_number() OVER (ORDER BY order_id), customer_id, order_date, gmv, term,
  CASE WHEN term = 3 THEN 0 ELSE round((0.28 + random() * 0.14)::numeric, 3) END,
  dpd_capped,
  CASE WHEN dpd_capped > 90 THEN 'default'
       WHEN dpd_capped = 0 AND order_date + make_interval(months => term) < date '2026-11-30' THEN 'closed'
       ELSE 'active' END
FROM (
  SELECT *, LEAST(dpd, GREATEST(0, (date '2026-11-30' - order_date) - 30)) AS dpd_capped
  FROM (
    SELECT o.order_id, o.customer_id, o.order_date, g.gmv,
      (ARRAY[3,6,6,12,12,24])[1 + floor(random() * 6)::int] AS term,
      CASE WHEN z.r < 0.80 - z.risk THEN 0
           WHEN z.r < 0.88 - z.risk / 2 THEN 1 + floor(random() * 30)::int
           WHEN z.r < 0.92 THEN 31 + floor(random() * 30)::int
           WHEN z.r < 0.95 THEN 61 + floor(random() * 30)::int
           ELSE 91 + floor(random() * 180)::int END AS dpd
    FROM orders o
    JOIN (SELECT order_id, SUM(quantity * price) AS gmv FROM order_items GROUP BY 1) g USING (order_id)
    CROSS JOIN LATERAL (
      SELECT random() AS r,
        CASE WHEN o.order_date BETWEEN date '2026-03-01' AND date '2026-05-31' THEN 0.07 ELSE 0 END AS risk
    ) z
    WHERE o.payment_type = 'installment' AND o.status <> 'cancelled'
  ) a
) b;

CREATE TABLE budget (
  month date NOT NULL,
  category text NOT NULL,
  plan_gmv numeric(16,0) NOT NULL
);
INSERT INTO budget
SELECT month, category, round(gmv * (0.9 + random() * 0.25) / 1000000) * 1000000
FROM (
  SELECT DATE_TRUNC('month', o.order_date)::date AS month, p.category, SUM(i.quantity * i.price) AS gmv
  FROM orders o JOIN order_items i USING (order_id) JOIN products p USING (product_id)
  WHERE o.status = 'delivered' AND o.order_date >= date '2026-01-01'
  GROUP BY 1, 2
) f;
`;

export const SCHEMA: { table: string; desc: string; cols: [string, string][] }[] = [
  { table: 'customers', desc: 'Покупатели (4 000)', cols: [['customer_id', 'int, PK'], ['city', 'text'], ['signup_date', 'date'], ['channel', "text: organic / ads / referral / partner"]] },
  { table: 'sellers', desc: 'Продавцы (60)', cols: [['seller_id', 'int, PK'], ['seller_name', 'text'], ['category', 'text'], ['city', 'text']] },
  { table: 'products', desc: 'Товары (400)', cols: [['product_id', 'int, PK'], ['seller_id', 'int → sellers'], ['category', 'text'], ['product_name', 'text'], ['price', 'numeric, сум']] },
  { table: 'orders', desc: 'Заказы (~10 000, янв 2025 – ноя 2026)', cols: [['order_id', 'int, PK'], ['customer_id', 'int → customers'], ['order_date', 'date'], ['status', 'text: delivered / cancelled / returned'], ['payment_type', 'text: card / cash / installment'], ['delivery_days', 'int, NULL у отменённых']] },
  { table: 'order_items', desc: 'Позиции заказов', cols: [['order_id', 'int → orders'], ['product_id', 'int → products'], ['quantity', 'int'], ['price', 'numeric, цена за шт.']] },
  { table: 'loans', desc: 'Рассрочки (по заказам с installment)', cols: [['loan_id', 'int, PK'], ['customer_id', 'int → customers'], ['issue_date', 'date'], ['amount', 'numeric'], ['term_months', 'int: 3 / 6 / 12 / 24'], ['rate', 'numeric, годовая ставка (0 у 3 мес.)'], ['dpd', 'int, дней просрочки'], ['status', 'text: active / closed / default']] },
  { table: 'budget', desc: 'План GMV на 2026 по категориям', cols: [['month', 'date (1-е число)'], ['category', 'text'], ['plan_gmv', 'numeric']] },
];

export interface SqlTask {
  id: string;
  level: string;
  title: string;
  prompt: string;
  hint: string;
  solution: string;
  ordered?: boolean; // важен ли порядок строк
}

export const SQL_LEVELS = ['Основы', 'JOIN и CTE', 'Окна', 'Паттерны', 'Финансы и риск', 'Финансовая отчётность'];

const GMV_ITEMS = `SUM(i.quantity * i.price)`;

export const SQL_TASKS: SqlTask[] = [
  // ── Основы
  { id: 'b1', level: 'Основы', title: 'Сколько клиентов', prompt: 'Посчитайте общее число клиентов в таблице `customers`.', hint: 'COUNT(*)', solution: `SELECT COUNT(*) FROM customers;` },
  { id: 'b2', level: 'Основы', title: 'Клиенты по городам', prompt: 'Выведите город и число клиентов в нём. Отсортируйте по убыванию числа клиентов, при равенстве — по названию города.', hint: 'GROUP BY city + ORDER BY 2 DESC, 1', solution: `SELECT city, COUNT(*) AS customers FROM customers GROUP BY city ORDER BY customers DESC, city;`, ordered: true },
  { id: 'b3', level: 'Основы', title: 'Заказы по статусам', prompt: 'Посчитайте количество заказов в каждом статусе (`status`, `orders`).', hint: 'GROUP BY status', solution: `SELECT status, COUNT(*) AS orders FROM orders GROUP BY status;` },
  { id: 'b4', level: 'Основы', title: 'Доля отмен', prompt: 'Какой процент всех заказов отменён (`status = \'cancelled\'`)? Округлите до 2 знаков.', hint: 'COUNT(*) FILTER (WHERE …) * 100.0 / COUNT(*); не забудьте 100.0, чтобы деление не было целочисленным', solution: `SELECT ROUND(COUNT(*) FILTER (WHERE status = 'cancelled') * 100.0 / COUNT(*), 2) FROM orders;` },
  { id: 'b5', level: 'Основы', title: 'Срок доставки по способу оплаты', prompt: 'Для доставленных заказов посчитайте средний срок доставки по каждому `payment_type`. Округлите до 2 знаков, отсортируйте по сроку по возрастанию.', hint: 'WHERE status = \'delivered\', AVG(delivery_days)', solution: `SELECT payment_type, ROUND(AVG(delivery_days), 2) AS avg_days FROM orders WHERE status = 'delivered' GROUP BY payment_type ORDER BY avg_days;`, ordered: true },
  { id: 'b6', level: 'Основы', title: 'Топ-5 дорогих товаров', prompt: 'Выведите `product_id`, `product_name`, `price` пяти самых дорогих товаров (при равной цене — меньший `product_id` выше).', hint: 'ORDER BY price DESC, product_id LIMIT 5', solution: `SELECT product_id, product_name, price FROM products ORDER BY price DESC, product_id LIMIT 5;`, ordered: true },
  { id: 'b7', level: 'Основы', title: 'Каналы привлечения 2026', prompt: 'Сколько клиентов зарегистрировалось в 2026 году через каждый канал (`channel`, `customers`)?', hint: "signup_date >= '2026-01-01'", solution: `SELECT channel, COUNT(*) AS customers FROM customers WHERE signup_date >= '2026-01-01' GROUP BY channel;` },
  { id: 'b8', level: 'Основы', title: 'Крупные города', prompt: 'Выведите города, где больше 150 клиентов, и число клиентов в них.', hint: 'HAVING COUNT(*) > 150', solution: `SELECT city, COUNT(*) FROM customers GROUP BY city HAVING COUNT(*) > 150;` },
  { id: 'b9', level: 'Основы', title: 'Ценовые сегменты', prompt: "Разбейте товары на сегменты: 'дешёвый' (цена < 100 000), 'средний' (100 000 – 999 999), 'дорогой' (≥ 1 000 000). Выведите сегмент и число товаров.", hint: 'CASE WHEN … END AS segment, GROUP BY 1', solution: `SELECT CASE WHEN price < 100000 THEN 'дешёвый' WHEN price < 1000000 THEN 'средний' ELSE 'дорогой' END AS segment, COUNT(*) FROM products GROUP BY 1;` },

  // ── JOIN и CTE
  { id: 'j1', level: 'JOIN и CTE', title: 'GMV по категориям', prompt: 'Посчитайте GMV (сумма `quantity * price`) по категориям товаров только для доставленных заказов. Отсортируйте по убыванию GMV.', hint: 'orders JOIN order_items JOIN products', solution: `SELECT p.category, ${GMV_ITEMS} AS gmv FROM orders o JOIN order_items i USING (order_id) JOIN products p USING (product_id) WHERE o.status = 'delivered' GROUP BY p.category ORDER BY gmv DESC;`, ordered: true },
  { id: 'j2', level: 'JOIN и CTE', title: 'Заказы и GMV по городам', prompt: 'Для доставленных заказов выведите город клиента, число заказов и GMV. Осторожно: после JOIN с позициями заказ повторяется — считайте заказы через DISTINCT.', hint: 'COUNT(DISTINCT o.order_id)', solution: `SELECT c.city, COUNT(DISTINCT o.order_id) AS orders, ${GMV_ITEMS} AS gmv FROM orders o JOIN customers c USING (customer_id) JOIN order_items i USING (order_id) WHERE o.status = 'delivered' GROUP BY c.city;` },
  { id: 'j3', level: 'JOIN и CTE', title: 'Клиенты без заказов', prompt: 'Сколько клиентов не сделали ни одного заказа?', hint: 'LEFT JOIN … WHERE o.order_id IS NULL или NOT EXISTS', solution: `SELECT COUNT(*) FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);` },
  { id: 'j4', level: 'JOIN и CTE', title: 'GMV по месяцам 2026', prompt: 'Выведите месяц (первое число месяца, тип date) и GMV доставленных заказов за 2026 год. Сортировка по месяцу.', hint: "DATE_TRUNC('month', order_date)::date", solution: `SELECT DATE_TRUNC('month', o.order_date)::date AS month, ${GMV_ITEMS} AS gmv FROM orders o JOIN order_items i USING (order_id) WHERE o.status = 'delivered' AND o.order_date >= '2026-01-01' GROUP BY 1 ORDER BY 1;`, ordered: true },
  { id: 'j5', level: 'JOIN и CTE', title: 'Средний чек по способу оплаты', prompt: 'Посчитайте средний чек (GMV / число заказов) доставленных заказов по `payment_type`. Округлите до целого.', hint: 'Сначала GMV каждого заказа в CTE, затем AVG', solution: `WITH g AS (SELECT o.order_id, o.payment_type, ${GMV_ITEMS} AS gmv FROM orders o JOIN order_items i USING (order_id) WHERE o.status = 'delivered' GROUP BY 1, 2) SELECT payment_type, ROUND(AVG(gmv)) AS aov FROM g GROUP BY payment_type;` },
  { id: 'j6', level: 'JOIN и CTE', title: 'Топ-10 продавцов', prompt: 'Выведите `seller_name` и GMV 10 продавцов с наибольшим GMV по доставленным заказам (по убыванию).', hint: 'order_items → products → sellers', solution: `SELECT s.seller_name, ${GMV_ITEMS} AS gmv FROM orders o JOIN order_items i USING (order_id) JOIN products p USING (product_id) JOIN sellers s ON s.seller_id = p.seller_id WHERE o.status = 'delivered' GROUP BY s.seller_name ORDER BY gmv DESC LIMIT 10;`, ordered: true },
  { id: 'j7', level: 'JOIN и CTE', title: 'Доля рассрочки по городам', prompt: 'Для доставленных заказов посчитайте по городу клиента долю GMV, оплаченного рассрочкой (`installment`), в процентах с 1 знаком.', hint: "SUM(CASE WHEN payment_type = 'installment' THEN … END) * 100.0 / SUM(…)", solution: `SELECT c.city, ROUND(SUM(CASE WHEN o.payment_type = 'installment' THEN i.quantity * i.price ELSE 0 END) * 100.0 / ${GMV_ITEMS}, 1) AS installment_pct FROM orders o JOIN customers c USING (customer_id) JOIN order_items i USING (order_id) WHERE o.status = 'delivered' GROUP BY c.city;` },

  // ── Окна
  { id: 'w1', level: 'Окна', title: 'Рейтинг категорий', prompt: 'Выведите категорию, GMV доставленных заказов и её место (`RANK`) по GMV.', hint: 'RANK() OVER (ORDER BY gmv DESC) поверх агрегата', solution: `SELECT p.category, ${GMV_ITEMS} AS gmv, RANK() OVER (ORDER BY ${GMV_ITEMS} DESC) AS rnk FROM orders o JOIN order_items i USING (order_id) JOIN products p USING (product_id) WHERE o.status = 'delivered' GROUP BY p.category;` },
  { id: 'w2', level: 'Окна', title: 'Рост заказов MoM', prompt: 'По месяцам (все статусы) выведите `month` (date), число заказов и рост к прошлому месяцу в % (1 знак). У первого месяца рост — NULL.', hint: 'LAG(orders) OVER (ORDER BY month)', solution: `WITH m AS (SELECT DATE_TRUNC('month', order_date)::date AS month, COUNT(*) AS orders FROM orders GROUP BY 1) SELECT month, orders, ROUND((orders - LAG(orders) OVER (ORDER BY month)) * 100.0 / LAG(orders) OVER (ORDER BY month), 1) AS mom_pct FROM m ORDER BY month;`, ordered: true },
  { id: 'w3', level: 'Окна', title: 'Топ-3 товара в категории', prompt: 'Для каждой категории выведите 3 товара с наибольшей выручкой по доставленным заказам: `category`, `product_id`, `revenue`, `rn`. При равной выручке выше меньший product_id.', hint: 'ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC, product_id) в CTE, затем WHERE rn <= 3', solution: `WITH r AS (SELECT p.category, p.product_id, ${GMV_ITEMS} AS revenue FROM orders o JOIN order_items i USING (order_id) JOIN products p USING (product_id) WHERE o.status = 'delivered' GROUP BY 1, 2), t AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC, product_id) AS rn FROM r) SELECT category, product_id, revenue, rn FROM t WHERE rn <= 3;` },
  { id: 'w4', level: 'Окна', title: 'Накопительный GMV 2026', prompt: 'По месяцам 2026 года выведите `month`, GMV доставленных заказов и накопительный GMV с начала года.', hint: 'SUM(gmv) OVER (ORDER BY month)', solution: `WITH m AS (SELECT DATE_TRUNC('month', o.order_date)::date AS month, ${GMV_ITEMS} AS gmv FROM orders o JOIN order_items i USING (order_id) WHERE o.status = 'delivered' AND o.order_date >= '2026-01-01' GROUP BY 1) SELECT month, gmv, SUM(gmv) OVER (ORDER BY month) AS cum_gmv FROM m ORDER BY month;`, ordered: true },
  { id: 'w5', level: 'Окна', title: 'Доля категории в GMV', prompt: 'Выведите категорию и её долю в общем GMV доставленных заказов в % (2 знака).', hint: 'gmv * 100.0 / SUM(gmv) OVER ()', solution: `WITH c AS (SELECT p.category, ${GMV_ITEMS} AS gmv FROM orders o JOIN order_items i USING (order_id) JOIN products p USING (product_id) WHERE o.status = 'delivered' GROUP BY 1) SELECT category, ROUND(gmv * 100.0 / SUM(gmv) OVER (), 2) AS share_pct FROM c;` },
  { id: 'w6', level: 'Окна', title: 'Повторные покупки', prompt: 'Какой процент покупателей (клиентов с хотя бы одним доставленным заказом) сделал 2 и более доставленных заказа? Округлите до 1 знака.', hint: 'CTE с количеством заказов на клиента, затем COUNT(*) FILTER', solution: `WITH c AS (SELECT customer_id, COUNT(*) AS n FROM orders WHERE status = 'delivered' GROUP BY 1) SELECT ROUND(COUNT(*) FILTER (WHERE n >= 2) * 100.0 / COUNT(*), 1) FROM c;` },
  { id: 'w7', level: 'Окна', title: 'Дней между заказами', prompt: 'Посчитайте среднее число дней между последовательными заказами одного клиента (все статусы). Округлите до 1 знака.', hint: 'order_date - LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id)', solution: `WITH d AS (SELECT order_date - LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS gap FROM orders) SELECT ROUND(AVG(gap), 1) FROM d WHERE gap IS NOT NULL;` },

  // ── Паттерны
  { id: 'p1', level: 'Паттерны', title: 'Когорты: retention M1', prompt: 'Когорта — месяц первого заказа клиента (любой статус). Для когорт 2026 года выведите `cohort` (date), размер когорты и % клиентов, сделавших заказ в следующем календарном месяце (1 знак). Сортировка по когорте. Когорту ноября 2026 исключите (у неё ещё нет следующего месяца).', hint: 'CTE first (MIN по клиенту) → флаг заказа в cohort + 1 month → агрегат', solution: `WITH f AS (SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort FROM orders GROUP BY 1), m1 AS (SELECT DISTINCT f.customer_id FROM f JOIN orders o ON o.customer_id = f.customer_id AND DATE_TRUNC('month', o.order_date) = f.cohort + INTERVAL '1 month') SELECT f.cohort, COUNT(*) AS size, ROUND(COUNT(m1.customer_id) * 100.0 / COUNT(*), 1) AS m1_pct FROM f LEFT JOIN m1 USING (customer_id) WHERE f.cohort >= '2026-01-01' AND f.cohort < '2026-11-01' GROUP BY f.cohort ORDER BY f.cohort;`, ordered: true },
  { id: 'p2', level: 'Паттерны', title: 'Последний заказ клиента', prompt: 'Для клиентов с `customer_id` ≤ 10 выведите `customer_id`, `order_id` и `order_date` их последнего заказа (при одинаковой дате — с большим order_id). Сортировка по customer_id.', hint: 'ROW_NUMBER() … ORDER BY order_date DESC, order_id DESC или DISTINCT ON', solution: `SELECT DISTINCT ON (customer_id) customer_id, order_id, order_date FROM orders WHERE customer_id <= 10 ORDER BY customer_id, order_date DESC, order_id DESC;`, ordered: true },
  { id: 'p3', level: 'Паттерны', title: 'Медиана и p90 чека', prompt: 'Посчитайте медиану и 90-й перцентиль суммы доставленного заказа (GMV заказа). Округлите до целого.', hint: 'PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY gmv)', solution: `WITH g AS (SELECT o.order_id, ${GMV_ITEMS} AS gmv FROM orders o JOIN order_items i USING (order_id) WHERE o.status = 'delivered' GROUP BY 1) SELECT ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY gmv)::numeric) AS median, ROUND(PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY gmv)::numeric) AS p90 FROM g;` },
  { id: 'p4', level: 'Паттерны', title: 'План-факт по категориям', prompt: 'Сравните план (`budget`) и факт GMV доставленных заказов по категориям за весь 2026 год: `category`, `plan`, `fact`, отклонение в % (1 знак).', hint: 'Агрегируйте план и факт отдельно по категории, потом соедините', solution: `WITH p AS (SELECT category, SUM(plan_gmv) AS plan FROM budget GROUP BY 1), f AS (SELECT pr.category, ${GMV_ITEMS} AS fact FROM orders o JOIN order_items i USING (order_id) JOIN products pr USING (product_id) WHERE o.status = 'delivered' AND o.order_date >= '2026-01-01' GROUP BY 1) SELECT p.category, p.plan, f.fact, ROUND((f.fact - p.plan) * 100.0 / p.plan, 1) AS var_pct FROM p JOIN f USING (category);` },

  // ── Финансы и риск
  { id: 'f1', level: 'Финансы и риск', title: 'Корзины DPD', prompt: "Для незакрытых кредитов (`status <> 'closed'`) выведите корзину просрочки ('0', '1-30', '31-60', '61-90', '90+'), число кредитов и сумму.", hint: 'CASE WHEN dpd = 0 … END', solution: `SELECT CASE WHEN dpd = 0 THEN '0' WHEN dpd <= 30 THEN '1-30' WHEN dpd <= 60 THEN '31-60' WHEN dpd <= 90 THEN '61-90' ELSE '90+' END AS bucket, COUNT(*) AS loans, SUM(amount) AS amount FROM loans WHERE status <> 'closed' GROUP BY 1;` },
  { id: 'f2', level: 'Финансы и риск', title: 'NPL ratio', prompt: 'Посчитайте NPL ratio: сумма кредитов с DPD > 90 / сумма всех незакрытых кредитов, в % (2 знака).', hint: 'SUM(amount) FILTER (WHERE dpd > 90)', solution: `SELECT ROUND(SUM(amount) FILTER (WHERE dpd > 90) * 100.0 / SUM(amount), 2) FROM loans WHERE status <> 'closed';` },
  { id: 'f3', level: 'Финансы и риск', title: 'Винтажи 2026', prompt: 'По месяцу выдачи (2026 год) выведите `vintage` (date), число кредитов и долю кредитов с DPD > 30 в % (2 знака). Какие винтажи хуже?', hint: "DATE_TRUNC('month', issue_date)::date", solution: `SELECT DATE_TRUNC('month', issue_date)::date AS vintage, COUNT(*) AS loans, ROUND(COUNT(*) FILTER (WHERE dpd > 30) * 100.0 / COUNT(*), 2) AS dpd30_pct FROM loans WHERE issue_date >= '2026-01-01' GROUP BY 1 ORDER BY 1;`, ordered: true },
  { id: 'f4', level: 'Финансы и риск', title: 'Средневзвешенная ставка', prompt: 'Посчитайте средневзвешенную по сумме годовую ставку кредитов с ненулевой ставкой. Округлите до 4 знаков.', hint: 'SUM(amount * rate) / SUM(amount)', solution: `SELECT ROUND(SUM(amount * rate) / SUM(amount), 4) FROM loans WHERE rate > 0;` },
  { id: 'f5', level: 'Финансы и риск', title: 'Рассрочка по городам', prompt: 'По городу клиента выведите число рассрочек, средний срок (1 знак) и среднюю сумму (до целого).', hint: 'loans JOIN customers', solution: `SELECT c.city, COUNT(*) AS loans, ROUND(AVG(l.term_months), 1) AS avg_term, ROUND(AVG(l.amount)) AS avg_amount FROM loans l JOIN customers c USING (customer_id) GROUP BY c.city;` },

  // ── Финансовая отчётность
  { id: 'fr1', level: 'Финансовая отчётность', title: 'GMV по месяцам без пропусков', prompt: 'Выведите все месяцы с января по ноябрь 2026 (`month`, date) и GMV доставленных заказов; если продаж в месяце нет — 0. Используйте календарь `generate_series`.', hint: "generate_series('2026-01-01'::date, '2026-11-01', '1 month') LEFT JOIN факт", solution: `WITH cal AS (SELECT generate_series('2026-01-01'::date, '2026-11-01', '1 month')::date AS month), f AS (SELECT DATE_TRUNC('month', o.order_date)::date AS month, SUM(i.quantity * i.price) AS gmv FROM orders o JOIN order_items i USING (order_id) WHERE o.status = 'delivered' GROUP BY 1) SELECT c.month, COALESCE(f.gmv, 0) AS gmv FROM cal c LEFT JOIN f USING (month) ORDER BY c.month;`, ordered: true },
  { id: 'fr2', level: 'Финансовая отчётность', title: 'YoY по месяцам', prompt: 'Для месяцев 2026 года выведите `month`, GMV доставленных заказов, GMV того же месяца 2025 и рост YoY в % (1 знак). Соедините месяц с «тем же месяцем год назад».', hint: "LEFT JOIN m ly ON ly.month = cur.month - INTERVAL '1 year'", solution: `WITH m AS (SELECT DATE_TRUNC('month', o.order_date)::date AS month, SUM(i.quantity * i.price) AS gmv FROM orders o JOIN order_items i USING (order_id) WHERE o.status = 'delivered' GROUP BY 1) SELECT cur.month, cur.gmv, ly.gmv AS gmv_ly, ROUND((cur.gmv - ly.gmv) * 100.0 / ly.gmv, 1) AS yoy_pct FROM m cur LEFT JOIN m ly ON ly.month = cur.month - INTERVAL '1 year' WHERE cur.month >= '2026-01-01' ORDER BY cur.month;`, ordered: true },
  { id: 'fr3', level: 'Финансовая отчётность', title: 'Нарастающий итог по году', prompt: 'По месяцам всего периода выведите `month`, GMV доставленных заказов и YTD — нарастающий итог, который обнуляется в начале каждого года.', hint: 'SUM(gmv) OVER (PARTITION BY EXTRACT(YEAR FROM month) ORDER BY month)', solution: `WITH m AS (SELECT DATE_TRUNC('month', o.order_date)::date AS month, SUM(i.quantity * i.price) AS gmv FROM orders o JOIN order_items i USING (order_id) WHERE o.status = 'delivered' GROUP BY 1) SELECT month, gmv, SUM(gmv) OVER (PARTITION BY EXTRACT(YEAR FROM month) ORDER BY month) AS ytd FROM m ORDER BY month;`, ordered: true },
  { id: 'fr4', level: 'Финансовая отчётность', title: 'План-факт по месяцам', prompt: 'Сравните план (`budget`, сумма по категориям) и факт GMV доставленных заказов по месяцам 2026: `month`, `plan`, `fact`, отклонение в % (1 знак). Сначала агрегируйте факт до уровня плана (месяц × категория).', hint: 'Подзапрос факта GROUP BY месяц, категория → JOIN к budget USING (month, category) → GROUP BY month', solution: `SELECT b.month, SUM(b.plan_gmv) AS plan, COALESCE(SUM(f.gmv), 0) AS fact, ROUND((COALESCE(SUM(f.gmv), 0) - SUM(b.plan_gmv)) * 100.0 / SUM(b.plan_gmv), 1) AS var_pct FROM budget b LEFT JOIN (SELECT DATE_TRUNC('month', o.order_date)::date AS month, p.category, SUM(i.quantity * i.price) AS gmv FROM orders o JOIN order_items i USING (order_id) JOIN products p USING (product_id) WHERE o.status = 'delivered' GROUP BY 1, 2) f USING (month, category) GROUP BY b.month ORDER BY b.month;`, ordered: true },
  { id: 'fr5', level: 'Финансовая отчётность', title: 'ABC-анализ продавцов', prompt: "Классифицируйте продавцов по накопительной доле GMV доставленных заказов (сортировка по GMV по убыванию, при равенстве — по seller_id): A — до 80% включительно, B — до 95%, C — остальные. Выведите класс и число продавцов.", hint: 'SUM(gmv) OVER (ORDER BY gmv DESC, seller_id) * 100.0 / SUM(gmv) OVER ()', solution: `WITH s AS (SELECT p.seller_id, SUM(i.quantity * i.price) AS gmv FROM orders o JOIN order_items i USING (order_id) JOIN products p USING (product_id) WHERE o.status = 'delivered' GROUP BY 1), r AS (SELECT seller_id, gmv, SUM(gmv) OVER (ORDER BY gmv DESC, seller_id) * 100.0 / SUM(gmv) OVER () AS cum_pct FROM s) SELECT CASE WHEN cum_pct <= 80 THEN 'A' WHEN cum_pct <= 95 THEN 'B' ELSE 'C' END AS abc, COUNT(*) AS sellers FROM r GROUP BY 1;` },
  { id: 'fr6', level: 'Финансовая отчётность', title: 'Выдачи рассрочки по месяцам', prompt: 'По месяцам выдачи 2026 года выведите `month`, число рассрочек, сумму выдач и средневзвешенный по сумме срок в месяцах (1 знак).', hint: 'SUM(amount * term_months) / SUM(amount)', solution: `SELECT DATE_TRUNC('month', issue_date)::date AS month, COUNT(*) AS loans, SUM(amount) AS issued, ROUND(SUM(amount * term_months) / SUM(amount), 1) AS w_term FROM loans WHERE issue_date >= '2026-01-01' GROUP BY 1 ORDER BY 1;`, ordered: true },
];
