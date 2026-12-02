---
module: python
title: pandas: анализ таблиц ⭐
minutes: 60
order: 61
---
## DataFrame — таблица в Python

```python
import pandas as pd

df = pd.read_csv("orders.csv", parse_dates=["order_date"])
# pd.read_excel("file.xlsx", sheet_name="Data")
# pd.read_sql("SELECT * FROM orders", engine)

df.head(); df.shape; df.info(); df.describe()
df["city"].value_counts(normalize=True)
```

## Выбор и фильтрация

```python
df["amount"]                         # столбец (Series)
df[["city", "amount"]]               # несколько столбцов
df.loc[df["status"] == "delivered"]  # строки по условию
df.loc[(df["city"] == "Ташкент") & (df["amount"] > 1e6), ["order_id", "amount"]]
df.query("city == 'Ташкент' and amount > 1e6")
df.iloc[:5, :3]                      # по позиции
```
Условия соединяются через `&` (и), `|` (или), `~` (не), каждое в скобках.

## Новые столбцы

```python
df["month"] = df["order_date"].dt.to_period("M").dt.to_timestamp()
df["gmv"] = df["quantity"] * df["price"]
df["segment"] = pd.cut(df["amount"], bins=[0, 3e6, 1e7, float("inf")], labels=["малый", "средний", "крупный"])
df["is_big"] = np.where(df["amount"] > 1e7, 1, 0)   # import numpy as np
```

## groupby — SQL GROUP BY в pandas

```python
monthly = (df[df["status"] == "delivered"]
           .groupby("month")
           .agg(orders=("order_id", "nunique"),
                gmv=("gmv", "sum"),
                buyers=("customer_id", "nunique"))
           .reset_index())
monthly["aov"] = monthly["gmv"] / monthly["orders"]
monthly["mom_pct"] = monthly["gmv"].pct_change() * 100
```

## Соединения и сводные

```python
full = orders.merge(customers, on="customer_id", how="left")    # LEFT JOIN
both = pd.concat([jan, feb], ignore_index=True)                  # UNION ALL

pivot = pd.pivot_table(full, index="city", columns="month", values="gmv", aggfunc="sum", fill_value=0)
long = pivot.reset_index().melt(id_vars="city", var_name="month", value_name="gmv")   # unpivot
```

## Пропуски и типы

```python
df.isna().sum()
df["delivery_days"] = df["delivery_days"].fillna(df["delivery_days"].median())
df = df.dropna(subset=["customer_id"])
df["amount"] = pd.to_numeric(df["amount"], errors="coerce")
df = df.drop_duplicates(subset=["order_id"])
```

## Временные ряды

```python
daily = df.set_index("order_date")["gmv"].resample("D").sum()
daily.rolling(7).mean()          # скользящее среднее за 7 дней
daily.shift(7)                   # значение неделю назад
daily.resample("ME").sum()       # по месяцам
```

## Оконные функции как в SQL

```python
df["rn"] = df.groupby("customer_id")["order_date"].rank(method="first")
df["prev_date"] = df.sort_values("order_date").groupby("customer_id")["order_date"].shift()
df["cum_gmv"] = df.sort_values("order_date").groupby("customer_id")["gmv"].cumsum()
```

## Визуализация

```python
import matplotlib.pyplot as plt
monthly.plot(x="month", y="gmv", kind="line", title="GMV по месяцам")
plt.show()

import seaborn as sns
sns.boxplot(data=df, x="city", y="amount")

import plotly.express as px
px.bar(monthly, x="month", y="gmv").show()
```

## Практика
- Python-песочница: уровень «pandas».
- Kaggle Learn: Pandas, Data Visualization.
- Повтори 15 SQL-вопросов к Olist в pandas.
