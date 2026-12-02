---
module: sql
title: SQL: оконные функции ⭐
minutes: 50
order: 42
---
## Идея

Агрегат с `GROUP BY` **схлопывает** строки. Оконная функция считает агрегат **по группе строк, сохраняя каждую строку**.

```sql
SELECT order_id, customer_id, order_date,
       COUNT(*) OVER (PARTITION BY customer_id) AS orders_of_customer
FROM orders;
```

## Синтаксис

```
функция() OVER (
  PARTITION BY …     -- «группы» (необязательно)
  ORDER BY …         -- порядок внутри группы
  ROWS BETWEEN …     -- рамка окна (необязательно)
)
```

## Ранжирование

```sql
SELECT seller_id, category, gmv,
  ROW_NUMBER() OVER (PARTITION BY category ORDER BY gmv DESC) AS rn,     -- 1,2,3,4
  RANK()       OVER (PARTITION BY category ORDER BY gmv DESC) AS rnk,    -- 1,2,2,4
  DENSE_RANK() OVER (PARTITION BY category ORDER BY gmv DESC) AS drnk,   -- 1,2,2,3
  NTILE(4)     OVER (ORDER BY gmv DESC)                       AS quartile
FROM seller_gmv;
```

**Топ-3 продавца в каждой категории:**
```sql
WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY gmv DESC) AS rn
  FROM seller_gmv
)
SELECT * FROM ranked WHERE rn <= 3;
```
Оконную функцию нельзя писать в `WHERE` (она считается после), поэтому нужен CTE или подзапрос.

## Смещение: LAG и LEAD

```sql
WITH m AS (
  SELECT DATE_TRUNC('month', order_date)::date AS month, COUNT(*) AS orders
  FROM orders GROUP BY 1
)
SELECT month, orders,
  LAG(orders) OVER (ORDER BY month) AS prev,
  ROUND(100.0 * (orders - LAG(orders) OVER (ORDER BY month))
        / LAG(orders) OVER (ORDER BY month), 1) AS mom_pct
FROM m;
```

**Дней между заказами клиента:** `order_date - LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date)`.

## Накопительные и скользящие

```sql
SUM(gmv) OVER (ORDER BY month)                                         -- накопительный итог
AVG(gmv) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)  -- скользящее за 7 дней
gmv * 100.0 / SUM(gmv) OVER ()                                         -- доля от общего итога
gmv * 100.0 / SUM(gmv) OVER (PARTITION BY category)                    -- доля внутри категории
```

> `ORDER BY` в окне без рамки по умолчанию = `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` → накопительный итог. Строки с одинаковым значением ORDER BY попадут в окно вместе — для точного контроля пиши `ROWS`.

## FIRST_VALUE / LAST_VALUE

```sql
FIRST_VALUE(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS first_order
```
`LAST_VALUE` требует рамку `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`, иначе вернёт текущую строку.

## Шпаргалка

| Задача | Функция |
|---|---|
| Нумерация, дедупликация | `ROW_NUMBER` |
| Рейтинг с одинаковыми местами | `RANK` / `DENSE_RANK` |
| Квартили и децили | `NTILE` |
| Предыдущее и следующее значение | `LAG` / `LEAD` |
| Накопительный итог | `SUM() OVER (ORDER BY …)` |
| Скользящее среднее | `AVG() OVER (… ROWS BETWEEN n PRECEDING AND CURRENT ROW)` |
| Доля от итога | `x / SUM(x) OVER ()` |

## Практика
SQL-песочница: уровень «Окна». DataLemur: Easy + Medium.
