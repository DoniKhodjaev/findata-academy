---
module: sql
title: SQL: основы запросов
minutes: 40
order: 40
---
## Учебная база платформы

Во всех уроках и в SQL-песочнице используется одна база — упрощённый маркетплейс с рассрочкой (данные синтетические):

| Таблица | Столбцы |
|---|---|
| `customers` | customer_id, city, signup_date, channel |
| `sellers` | seller_id, seller_name, category, city |
| `products` | product_id, seller_id, category, product_name, price |
| `orders` | order_id, customer_id, order_date, status, payment_type, delivery_days |
| `order_items` | order_id, product_id, quantity, price |
| `loans` | loan_id, customer_id, issue_date, amount, term_months, rate, dpd, status |
| `budget` | month, category, plan_gmv |

## Анатомия запроса

```sql
SELECT city, COUNT(*) AS customers        -- 5. что вывести
FROM customers                            -- 1. откуда
WHERE signup_date >= '2026-01-01'         -- 2. фильтр строк
GROUP BY city                             -- 3. группировка
HAVING COUNT(*) > 100                     -- 4. фильтр групп
ORDER BY customers DESC                   -- 6. сортировка
LIMIT 5;                                  -- 7. ограничение
```

**Порядок выполнения** отличается от порядка записи: `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`. Поэтому псевдоним из `SELECT` нельзя использовать в `WHERE`, но можно в `ORDER BY`.

## Фильтрация

```sql
WHERE status = 'delivered'
  AND payment_type IN ('card', 'installment')
  AND order_date BETWEEN '2026-01-01' AND '2026-03-31'
  AND city ILIKE 'таш%'          -- без учёта регистра (PostgreSQL)
  AND delivery_days IS NOT NULL  -- НЕ "= NULL"!
```

## NULL — три состояния логики

`NULL` — «неизвестно». `NULL = NULL` даёт `NULL`, а не `TRUE`. Поэтому:
- сравнивать через `IS NULL` / `IS NOT NULL`;
- `COUNT(*)` считает все строки, `COUNT(col)` — только не-NULL;
- `AVG(col)` игнорирует NULL;
- `COALESCE(col, 0)` подставляет значение вместо NULL.

## Агрегаты

```sql
SELECT
  COUNT(*)                         AS orders,
  COUNT(DISTINCT customer_id)      AS buyers,
  SUM(quantity * price)            AS gmv,
  ROUND(AVG(delivery_days), 1)     AS avg_delivery
FROM orders o JOIN order_items i USING (order_id);
```

## CASE WHEN — условная логика

```sql
SELECT
  CASE
    WHEN amount >= 10000000 THEN 'крупный'
    WHEN amount >= 3000000  THEN 'средний'
    ELSE 'малый'
  END AS segment,
  COUNT(*) AS loans
FROM loans
GROUP BY 1;
```

**Условная агрегация** — сводная таблица в SQL:
```sql
SELECT city,
  COUNT(*) FILTER (WHERE status = 'cancelled') * 100.0 / COUNT(*) AS cancel_pct,
  SUM(CASE WHEN payment_type = 'installment' THEN 1 ELSE 0 END)    AS installment_orders
FROM orders JOIN customers USING (customer_id)
GROUP BY city;
```

## Типичные ошибки новичка
1. Столбец в `SELECT` без агрегата и не в `GROUP BY` → ошибка.
2. Целочисленное деление: `1/2 = 0`. Пиши `1 * 100.0 / 2` или `::numeric`.
3. Фильтр по агрегату в `WHERE` вместо `HAVING`.
4. `COUNT(*)` после JOIN считает строки, а не заказы → `COUNT(DISTINCT order_id)`.

## Практика
SQL-песочница: уровень «Основы». Stepik «Интерактивный тренажёр по SQL», модули 1–2.
