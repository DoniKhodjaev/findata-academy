---
module: sql
title: SQL для финансовой отчётности: P&L, YoY, план-факт, ABC
minutes: 45
order: 45
---
На собеседовании финансового аналитика в Uzum просят рассказать о **сложных SQL-запросах для отчётности**. Вот шаблоны, которые закрывают большинство таких задач.

## 1. Отчёт по месяцам с нулями для пустых месяцев

```sql
WITH cal AS (
  SELECT generate_series('2026-01-01'::date, '2026-11-01', '1 month')::date AS month
),
fact AS (
  SELECT DATE_TRUNC('month', o.order_date)::date AS month, SUM(i.quantity * i.price) AS gmv
  FROM orders o JOIN order_items i USING (order_id)
  WHERE o.status = 'delivered'
  GROUP BY 1
)
SELECT c.month, COALESCE(f.gmv, 0) AS gmv
FROM cal c LEFT JOIN fact f USING (month)
ORDER BY c.month;
```
Календарь через `generate_series` гарантирует, что месяц без продаж не «пропадёт» из отчёта.

## 2. Год к году (YoY) и нарастающий итог (YTD)

```sql
WITH m AS (
  SELECT DATE_TRUNC('month', o.order_date)::date AS month, SUM(i.quantity * i.price) AS gmv
  FROM orders o JOIN order_items i USING (order_id)
  WHERE o.status = 'delivered'
  GROUP BY 1
)
SELECT cur.month,
       cur.gmv,
       ly.gmv                                                AS gmv_ly,
       ROUND((cur.gmv - ly.gmv) * 100.0 / ly.gmv, 1)         AS yoy_pct,
       SUM(cur.gmv) OVER (PARTITION BY EXTRACT(YEAR FROM cur.month) ORDER BY cur.month) AS ytd
FROM m cur
LEFT JOIN m ly ON ly.month = cur.month - INTERVAL '1 year'
WHERE cur.month >= '2026-01-01'
ORDER BY cur.month;
```
Self-join на «тот же месяц год назад» надёжнее, чем `LAG(gmv, 12)`: LAG ошибётся, если какой-то месяц отсутствует.

## 3. План-факт с отклонением

```sql
SELECT b.month, SUM(b.plan_gmv) AS plan, COALESCE(SUM(f.gmv), 0) AS fact,
       ROUND((COALESCE(SUM(f.gmv), 0) - SUM(b.plan_gmv)) * 100.0 / SUM(b.plan_gmv), 1) AS var_pct
FROM budget b
LEFT JOIN (
  SELECT DATE_TRUNC('month', o.order_date)::date AS month, p.category, SUM(i.quantity * i.price) AS gmv
  FROM orders o JOIN order_items i USING (order_id) JOIN products p USING (product_id)
  WHERE o.status = 'delivered'
  GROUP BY 1, 2
) f USING (month, category)
GROUP BY b.month ORDER BY b.month;
```
**Ловушка:** если соединить план и факт до агрегации на разных уровнях детализации, суммы размножатся. Сначала агрегируй факт до уровня плана (месяц × категория), потом соединяй.

## 4. ABC-анализ (Парето)

```sql
WITH s AS (
  SELECT p.seller_id, SUM(i.quantity * i.price) AS gmv
  FROM orders o JOIN order_items i USING (order_id) JOIN products p USING (product_id)
  WHERE o.status = 'delivered'
  GROUP BY 1
),
r AS (
  SELECT seller_id, gmv,
         SUM(gmv) OVER (ORDER BY gmv DESC, seller_id) * 100.0 / SUM(gmv) OVER () AS cum_pct
  FROM s
)
SELECT CASE WHEN cum_pct <= 80 THEN 'A' WHEN cum_pct <= 95 THEN 'B' ELSE 'C' END AS abc,
       COUNT(*) AS sellers, ROUND(SUM(gmv) * 100.0 / (SELECT SUM(gmv) FROM s), 1) AS share_pct
FROM r GROUP BY 1 ORDER BY 1;
```
ABC отвечает на вопрос «на ком держится бизнес» — классика для продавцов, товаров и клиентов.

## 5. Сверка (reconciliation)

Финансовые цифры из разных источников должны сходиться:
```sql
SELECT
  (SELECT SUM(quantity * price) FROM order_items i JOIN orders o USING (order_id) WHERE o.status = 'delivered') AS gmv_items,
  (SELECT SUM(amount) FROM loans) AS loans_amount;
```
Привычка сверять итоги разными путями — то, что отличает финансового аналитика.

## Практика
SQL-песочница: уровень «Финансовая отчётность» (6 задач).
