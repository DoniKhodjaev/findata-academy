---
module: sql
title: Oracle, ClickHouse, MS SQL: отличия диалектов и PL/SQL
minutes: 45
order: 44
---
## Почему диалекты

В Uzum Market и Collection используют PostgreSQL и ClickHouse, иногда MS SQL Server. Во многих банках Узбекистана — Oracle. База SQL одинакова, отличаются функции и мелочи синтаксиса.

## Таблица соответствий

| Задача | PostgreSQL | Oracle | ClickHouse | MS SQL |
|---|---|---|---|---|
| Первые N строк | `LIMIT 10` | `FETCH FIRST 10 ROWS ONLY` (12c+), `ROWNUM <= 10` | `LIMIT 10` | `TOP 10` |
| NULL → значение | `COALESCE` | `NVL`, `COALESCE` | `ifNull`, `coalesce` | `ISNULL`, `COALESCE` |
| Начало месяца | `DATE_TRUNC('month', d)` | `TRUNC(d, 'MM')` | `toStartOfMonth(d)` | `DATETRUNC(month, d)` (2022+) |
| + N месяцев | `d + INTERVAL '3 month'` | `ADD_MONTHS(d, 3)` | `addMonths(d, 3)` | `DATEADD(month, 3, d)` |
| Разница в месяцах | `AGE()` | `MONTHS_BETWEEN(d2, d1)` | `dateDiff('month', d1, d2)` | `DATEDIFF(month, d1, d2)` |
| Строка → дата | `'2026-01-31'::date` | `TO_DATE('31.01.2026','DD.MM.YYYY')` | `toDate('2026-01-31')` | `CAST('2026-01-31' AS date)` |
| Дата → строка | `TO_CHAR(d,'YYYY-MM')` | `TO_CHAR(d,'YYYY-MM')` | `formatDateTime(d,'%Y-%m')` | `FORMAT(d,'yyyy-MM')` |
| Склейка строк в группе | `STRING_AGG(x, ',')` | `LISTAGG(x, ',') WITHIN GROUP (ORDER BY x)` | `groupArray` + `arrayStringConcat` | `STRING_AGG` |
| Условный подсчёт | `COUNT(*) FILTER (WHERE …)` | `SUM(CASE …)` | `countIf(cond)` | `SUM(CASE …)` |
| Уникальные | `COUNT(DISTINCT x)` | `COUNT(DISTINCT x)` | `uniqExact(x)` / `uniq(x)` (приближённо, быстро) | `COUNT(DISTINCT x)` |

## Oracle: особенности

```sql
SELECT SYSDATE FROM DUAL;                        -- DUAL — служебная таблица из одной строки
SELECT DECODE(status, 'A', 'Активен', 'C', 'Закрыт', 'Другое') FROM loans;
SELECT NVL2(close_date, 'закрыт', 'открыт') FROM loans;

-- иерархия (план счетов, оргструктура)
SELECT LPAD(' ', 2 * (LEVEL - 1)) || name AS tree
FROM accounts
START WITH parent_id IS NULL
CONNECT BY PRIOR account_id = parent_id;

-- MERGE: вставить или обновить
MERGE INTO dim_client t
USING stage_client s ON (t.client_id = s.client_id)
WHEN MATCHED THEN UPDATE SET t.phone = s.phone
WHEN NOT MATCHED THEN INSERT (client_id, phone) VALUES (s.client_id, s.phone);
```

> Пустая строка `''` в Oracle — это `NULL`. Классическая ловушка.

## PL/SQL — основы

```sql
DECLARE
  v_total NUMBER;
BEGIN
  SELECT SUM(amount) INTO v_total FROM loans WHERE status = 'active';
  IF v_total > 1e9 THEN
    DBMS_OUTPUT.PUT_LINE('Портфель больше 1 млрд: ' || v_total);
  END IF;
EXCEPTION
  WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('Нет данных');
END;
/
```

Курсор в цикле:
```sql
BEGIN
  FOR r IN (SELECT loan_id, dpd FROM loans WHERE dpd > 90) LOOP
    UPDATE loans SET status = 'default' WHERE loan_id = r.loan_id;
  END LOOP;
  COMMIT;
END;
/
```

Процедура:
```sql
CREATE OR REPLACE PROCEDURE close_month(p_month DATE) AS
BEGIN
  INSERT INTO portfolio_snapshot (month, loan_id, balance, dpd)
  SELECT p_month, loan_id, balance, dpd FROM loans;
  COMMIT;
END;
```

## ClickHouse: почему быстрый

- **Колоночное хранение:** читаются только нужные столбцы → агрегаты по миллиардам строк за секунды.
- Движок **MergeTree**: данные отсортированы по `ORDER BY` таблицы; фильтр по этим полям очень быстрый.
- **Нет полноценных UPDATE/DELETE** в привычном виде, JOIN тяжелее, чем в Postgres: большую таблицу ставят **слева**, маленькую — справа.

```sql
SELECT toStartOfMonth(order_date) AS month,
       uniqExact(customer_id)     AS buyers,
       sumIf(amount, status = 'delivered') AS gmv,
       argMax(status, updated_at) AS last_status
FROM orders
GROUP BY month ORDER BY month;
```

## Производительность (любая СУБД)
- **Индекс** ускоряет поиск по полю (`WHERE customer_id = …`, JOIN). Не помогает, если на поле функция: `WHERE DATE(created_at) = …` → пиши диапазон.
- `EXPLAIN ANALYZE` показывает план: `Seq Scan` по огромной таблице — повод задуматься.
- Фильтруй как можно раньше, не делай `SELECT *` в больших таблицах, агрегируй до JOIN.

## Практика
- FreeSQL / Live SQL: переписать 10 своих запросов на Oracle.
- ClickHouse Playground: 10 запросов к демо-данным.
