---
module: sql
title: SQL: JOIN, подзапросы, CTE, даты
minutes: 45
order: 41
---
## Виды JOIN

```sql
-- INNER: только совпадения
SELECT o.order_id, c.city FROM orders o JOIN customers c ON c.customer_id = o.customer_id;

-- LEFT: все строки слева + совпадения справа (иначе NULL)
SELECT c.customer_id, COUNT(o.order_id) AS orders
FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.customer_id;          -- клиенты без заказов получат 0
```

| JOIN | Результат |
|---|---|
| `INNER` | пересечение |
| `LEFT` | всё слева |
| `RIGHT` | всё справа (редко, лучше переставить таблицы) |
| `FULL` | всё с обеих сторон |
| `CROSS` | все комбинации (календарь × категории) |
| self join | таблица с самой собой (иерархии, пары) |

## Две ловушки JOIN

**1. Размножение строк.** Если соединить `orders` (1 строка на заказ) с `order_items` (N строк на заказ), а потом посчитать `SUM(delivery_days)`, каждая доставка посчитается N раз. Агрегируй детализацию **до** JOIN или используй `COUNT(DISTINCT …)`.

**2. LEFT JOIN, который стал INNER.**
```sql
-- ❌ условие на правую таблицу в WHERE отбрасывает клиентов без заказов
FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.status = 'delivered'
-- ✅ перенести условие в ON
FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'delivered'
```

**Анти-джойн** — клиенты без заказов:
```sql
SELECT c.* FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);
```

## Подзапросы

```sql
-- в WHERE: заказы дороже среднего
SELECT * FROM order_items WHERE price > (SELECT AVG(price) FROM order_items);

-- коррелированный: последний заказ каждого клиента
SELECT * FROM orders o
WHERE order_date = (SELECT MAX(order_date) FROM orders o2 WHERE o2.customer_id = o.customer_id);
```

## CTE — пишем запрос как историю

```sql
WITH order_gmv AS (
  SELECT order_id, SUM(quantity * price) AS gmv
  FROM order_items GROUP BY order_id
),
monthly AS (
  SELECT DATE_TRUNC('month', o.order_date)::date AS month, SUM(g.gmv) AS gmv
  FROM orders o JOIN order_gmv g USING (order_id)
  WHERE o.status = 'delivered'
  GROUP BY 1
)
SELECT * FROM monthly ORDER BY month;
```
Каждый шаг — отдельный читаемый блок. Это стиль, который ждут на собеседовании.

## Даты в PostgreSQL

```sql
DATE_TRUNC('month', order_date)         -- первое число месяца
EXTRACT(DOW FROM order_date)            -- день недели (0 = воскресенье)
order_date + INTERVAL '30 days'
AGE('2026-06-01', '2026-01-15')         -- интервал
(d2 - d1)                               -- разница дат в днях
generate_series('2026-01-01'::date, '2026-12-01', '1 month')  -- календарь
TO_CHAR(order_date, 'YYYY-MM')
```

## UNION
`UNION ALL` склеивает результаты как есть (быстро), `UNION` ещё и удаляет дубликаты. Столбцы должны совпадать по числу и типам.

## Практика
SQL-песочница: уровень «JOIN и CTE». LeetCode Top SQL 50: первые 25.
