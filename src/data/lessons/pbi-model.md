---
module: powerbi
title: Power BI: Power Query и модель «звезда»
minutes: 45
order: 50
---
## Как устроен Power BI

```
Источники → Power Query (очистка, язык M) → Модель данных (таблицы + связи) → DAX (меры) → Визуалы → Power BI Service (публикация)
```

Три вида в Desktop: **Report** (отчёт), **Table/Data** (данные), **Model** (связи).

## Power Query в Power BI

То же, что в Excel (см. урок про Power Query), плюс:
- **Профилирование:** Вид → «Качество столбца», «Распределение», «Профиль» — сразу видно пустые значения и ошибки.
- **Параметры:** путь к папке или дата начала выносятся в параметр.
- **Ссылки и дубликаты запросов:** базовый запрос «raw» → ссылки на него для разных витрин.
- Отключай загрузку промежуточных запросов (ПКМ → «Включить загрузку»), чтобы не раздувать модель.

Язык **M** — функциональный, каждый шаг ссылается на предыдущий:
```m
let
  Source = Csv.Document(File.Contents("orders.csv"), [Delimiter=",", Encoding=65001]),
  Promoted = Table.PromoteHeaders(Source),
  Typed = Table.TransformColumnTypes(Promoted, {{"order_date", type date}, {"amount", type number}}),
  Delivered = Table.SelectRows(Typed, each [status] = "delivered")
in
  Delivered
```

## Схема «звезда» — главное правило моделирования

```
            DimDate
               │
DimCustomer ─ FactOrders ─ DimProduct
               │
            DimSeller
```

- **Факты** — события с числами (заказы, платежи, выдачи). Много строк, узкие.
- **Измерения** — справочники «кто, что, где, когда» (клиент, товар, дата). Мало строк, много атрибутов.
- Связи **1:\*** от измерения к факту, фильтр течёт **от измерения к факту** (одно направление).
- Избегай связей «многие ко многим» и двунаправленных фильтров без крайней необходимости.
- Не делай одну «плоскую» таблицу на 80 столбцов — модель будет медленной, а DAX сложным.

## Таблица календаря — обязательна

Time intelligence в DAX (`TOTALYTD`, `SAMEPERIODLASTYEAR`) работает только с непрерывной таблицей дат, отмеченной как Date table.

```dax
DimDate =
ADDCOLUMNS(
    CALENDAR(DATE(2025,1,1), DATE(2027,12,31)),
    "Year", YEAR([Date]),
    "MonthNum", MONTH([Date]),
    "Month", FORMAT([Date], "MMM yyyy"),
    "Quarter", "Q" & QUARTER([Date]),
    "YearMonth", YEAR([Date]) * 100 + MONTH([Date])
)
```
Потом: Работа с таблицами → **Пометить как таблицу дат**. Столбец `Month` сортировать по `YearMonth`.

## Режимы хранения

| Режим | Как работает | Когда |
|---|---|---|
| **Import** | данные копируются в модель (сжатие VertiPaq) | по умолчанию, быстрее всего |
| **DirectQuery** | каждый визуал шлёт запрос в источник | огромные или «живые» данные |
| **Composite** | часть таблиц Import, часть DirectQuery | гибрид |

## Практика
Microsoft Learn PL-300: модули «Prepare the data», «Model the data». Модель Olist: FactOrders, FactItems, DimCustomer, DimProduct, DimSeller, DimDate.
