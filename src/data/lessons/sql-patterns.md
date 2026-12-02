---
module: sql
title: SQL: 10 аналитических паттернов для собеседований
minutes: 60
order: 43
---
Эти шаблоны покрывают большинство задач live-coding для аналитиков. Выучи их до автоматизма.

## 1. Рост MoM / YoY
```sql
WITH m AS (SELECT DATE_TRUNC('month', order_date)::date AS month, COUNT(*) AS n FROM orders GROUP BY 1)
SELECT month, n, ROUND(100.0 * (n - LAG(n) OVER w) / LAG(n) OVER w, 1) AS mom_pct
FROM m WINDOW w AS (ORDER BY month);
```
`WINDOW w AS (…)` — именованное окно, чтобы не повторяться.

## 2. Топ-N в группе
`ROW_NUMBER() OVER (PARTITION BY group ORDER BY metric DESC)` + фильтр `rn <= N` (см. урок про окна).

## 3. Накопительный итог и доля
```sql
SUM(gmv) OVER (ORDER BY month)            AS cumulative_gmv,
gmv * 100.0 / SUM(gmv) OVER ()            AS share_pct
```

## 4. Когортный retention
```sql
WITH first AS (
  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort
  FROM orders GROUP BY 1
),
act AS (
  SELECT DISTINCT o.customer_id, f.cohort,
    (EXTRACT(YEAR FROM AGE(DATE_TRUNC('month', o.order_date), f.cohort)) * 12
     + EXTRACT(MONTH FROM AGE(DATE_TRUNC('month', o.order_date), f.cohort)))::int AS m
  FROM orders o JOIN first f USING (customer_id)
)
SELECT cohort, m,
  COUNT(*) AS active,
  ROUND(100.0 * COUNT(*) / FIRST_VALUE(COUNT(*)) OVER (PARTITION BY cohort ORDER BY m), 1) AS retention_pct
FROM act GROUP BY cohort, m ORDER BY cohort, m;
```

## 5. Воронка
```sql
SELECT
  COUNT(*)                                          AS orders,
  COUNT(*) FILTER (WHERE status <> 'cancelled')     AS not_cancelled,
  COUNT(*) FILTER (WHERE status = 'delivered')      AS delivered,
  ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'delivered') / COUNT(*), 1) AS delivered_pct
FROM orders;
```
Если есть таблица событий: для каждого пользователя `MAX(CASE WHEN event = 'cart' THEN 1 END)` и т.д., потом суммы по шагам.

## 6. Дедупликация (последняя запись)
```sql
SELECT * FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn
  FROM orders
) t WHERE rn = 1;
```
В PostgreSQL короче: `SELECT DISTINCT ON (customer_id) * FROM orders ORDER BY customer_id, order_date DESC;`

## 7. Gaps and islands (серии)
Дни подряд с заказами у клиента: `order_date - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date)::int` даёт одинаковое значение внутри серии → группируем по нему.

## 8. DAU / MAU
```sql
WITH d AS (SELECT order_date, COUNT(DISTINCT customer_id) AS dau FROM orders GROUP BY 1)
SELECT DATE_TRUNC('month', order_date) AS month, AVG(dau) AS avg_dau FROM d GROUP BY 1;
-- stickiness = avg_dau / MAU
```

## 9. Медиана и перцентили
```sql
SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY amount) AS median,
       PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY amount) AS p90
FROM loans;
```

## 10. Винтажи и корзины просрочки
```sql
SELECT DATE_TRUNC('month', issue_date)::date AS vintage,
  COUNT(*) AS loans,
  ROUND(100.0 * COUNT(*) FILTER (WHERE dpd > 30) / COUNT(*), 2) AS dpd30_pct,
  CASE WHEN dpd = 0 THEN '0' WHEN dpd <= 30 THEN '1-30' WHEN dpd <= 60 THEN '31-60'
       WHEN dpd <= 90 THEN '61-90' ELSE '90+' END AS bucket_example
FROM loans GROUP BY 1, 4 ORDER BY 1;
```
(В реальной жизни винтажи строят по помесячным снимкам портфеля: vintage × MOB.)

## Бонус: план-факт
```sql
WITH fact AS (
  SELECT DATE_TRUNC('month', o.order_date)::date AS month, p.category, SUM(i.quantity * i.price) AS gmv
  FROM orders o JOIN order_items i USING (order_id) JOIN products p USING (product_id)
  WHERE o.status = 'delivered' GROUP BY 1, 2
)
SELECT b.month, b.category, b.plan_gmv, f.gmv,
       ROUND(100.0 * (f.gmv - b.plan_gmv) / b.plan_gmv, 1) AS var_pct
FROM budget b LEFT JOIN fact f USING (month, category);
```

## Практика
SQL-песочница: уровень «Паттерны». Сохрани решения в репозиторий `sql-patterns`.
