---
module: python
title: Python: основы для аналитика
minutes: 50
order: 60
---
> Код из этого урока можно запускать прямо в **Python-песочнице** платформы.

## Переменные и типы

```python
orders = 1250            # int
aov = 185_000.5          # float (подчёркивания — для читаемости)
city = "Ташкент"         # str
is_active = True         # bool
print(type(aov), f"Средний чек: {aov:,.0f} сум")
```

## Коллекции

```python
cities = ["Ташкент", "Самарканд", "Бухара"]          # list — упорядоченный, изменяемый
cities.append("Нукус"); cities[0]; cities[-1]; cities[1:3]

seller = {"id": 17, "name": "TechStore", "gmv": 1.2e9}  # dict — ключ → значение
seller["gmv"]; seller.get("rating", 0); seller.keys()

point = (41.3, 69.2)        # tuple — неизменяемый
tags = {"sale", "new"}      # set — уникальные значения
```

## Условия и циклы

```python
dpd = 45
if dpd == 0:
    bucket = "current"
elif dpd <= 30:
    bucket = "1-30"
elif dpd <= 90:
    bucket = "31-90"
else:
    bucket = "90+"

for c in cities:
    print(c.upper())

total = 0
for amount in [100, 250, 75]:
    total += amount
```

## List / dict comprehension — питоничный стиль

```python
amounts = [1_200_000, 300_000, 5_000_000, 800_000]
big = [a for a in amounts if a >= 1_000_000]
with_vat = [round(a * 1.12) for a in amounts]
by_city = {c: len(c) for c in cities}
```

## Функции

```python
def annuity_payment(principal: float, annual_rate: float, months: int) -> float:
    """Аннуитетный платёж."""
    r = annual_rate / 12
    if r == 0:
        return principal / months
    return principal * r / (1 - (1 + r) ** -months)

print(round(annuity_payment(12_000_000, 0.24, 12)))   # 1134715

margin = lambda rev, cost: (rev - cost) / rev
```

## Ошибки и файлы

```python
try:
    ratio = 10 / 0
except ZeroDivisionError:
    ratio = None

with open("report.txt", "w", encoding="utf-8") as f:
    f.write("Отчёт готов")
```

## Модули и окружение

```bash
python -m venv .venv            # виртуальное окружение
.venv\Scripts\activate          # Windows
pip install pandas matplotlib openpyxl
```
```python
import math
from datetime import date, timedelta
import pandas as pd
```

## Практика
- Stepik «Поколение Python», модули 1–6.
- Python-песочница: уровень «Основы».
