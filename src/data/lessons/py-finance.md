---
module: python
title: Python для финансов: модели, скоринг, автоматизация
minutes: 50
order: 62
---
## Финансовые функции

```python
import numpy_financial as npf   # pip install numpy-financial

npf.pmt(0.24/12, 12, -12_000_000)        # аннуитет ≈ 1 134 715
npf.npv(0.18, [-1000, 300, 400, 500, 200])   # ВНИМАНИЕ: в numpy-financial первый поток НЕ дисконтируется
npf.irr([-1000, 300, 400, 500, 200])
npf.rate(6, -1_000_000, 5_640_000, 0) * 12   # номинальная ставка «0%-рассрочки» с комиссией
```

## График платежей в pandas

```python
import pandas as pd
def schedule(principal, annual_rate, months):
    r = annual_rate / 12
    pmt = principal * r / (1 - (1 + r) ** -months)
    rows, balance = [], principal
    for m in range(1, months + 1):
        interest = balance * r
        body = pmt - interest
        balance -= body
        rows.append({"month": m, "payment": pmt, "interest": interest, "principal": body, "balance": max(balance, 0)})
    return pd.DataFrame(rows).round(0)

schedule(12_000_000, 0.24, 12)
```

## Прогнозирование (основы)

| Метод | Когда |
|---|---|
| Наивный (как прошлый период) | базовая линия для сравнения |
| Скользящее среднее | сгладить шум |
| Экспоненциальное сглаживание (Holt-Winters) | тренд + сезонность |
| ARIMA / SARIMA | автокорреляция, классика |
| Prophet | быстро, праздники, понятные компоненты |

```python
from statsmodels.tsa.holtwinters import ExponentialSmoothing
model = ExponentialSmoothing(monthly_gmv, trend="add", seasonal="add", seasonal_periods=12).fit()
forecast = model.forecast(6)
```
Оценивай прогноз на **отложенном периоде** (последние 3–6 месяцев) по MAPE: `mean(|факт − прогноз| / факт)`.

## Скоринг: логистическая регрессия

```python
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

X = df[["income", "age", "amount", "term_months", "prev_loans"]]
y = df["default_90"]                       # 1 — дефолт
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=42, stratify=y)

model = LogisticRegression(max_iter=1000).fit(X_tr, y_tr)
pd_hat = model.predict_proba(X_te)[:, 1]   # вероятность дефолта
auc = roc_auc_score(y_te, pd_hat)
print("AUC", round(auc, 3), "Gini", round(2 * auc - 1, 3))
```

**Выбор порога по экономике:** для каждого порога считаем одобренных, ожидаемый доход (`(1 − PD) × маржа`) и потери (`PD × LGD × сумма`), выбираем порог с максимальной прибылью.

## Автоматизация отчёта

```python
import requests, pandas as pd

# Курсы валют ЦБ Узбекистана (открытый JSON)
rates = pd.DataFrame(requests.get("https://cbu.uz/ru/arkhiv-kursov-valyut/json/").json())
usd = rates.loc[rates["Ccy"] == "USD", ["Ccy", "Rate", "Date"]]

with pd.ExcelWriter("daily_report.xlsx", engine="xlsxwriter") as xw:
    usd.to_excel(xw, sheet_name="FX", index=False)
    monthly.to_excel(xw, sheet_name="GMV", index=False)
```
Запуск по расписанию: Планировщик задач Windows (`python report.py` каждый день в 9:00) или cron. В компаниях то же делают в **Airflow**: DAG — граф задач «выгрузить → посчитать → отправить» с расписанием и повторами при ошибках.

## Streamlit — веб-дашборд за вечер

```python
# app.py  →  streamlit run app.py
import streamlit as st
st.title("Калькулятор рассрочки")
amount = st.number_input("Сумма", value=6_000_000)
months = st.slider("Срок, мес.", 3, 24, 12)
st.metric("Платёж", f"{amount / months:,.0f} сум")
```

## Практика
Проект 4 (кредитный риск) и проект 5 (макро- и валютный дашборд Узбекистана).
