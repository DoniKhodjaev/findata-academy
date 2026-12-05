---
module: python
title: Визуализация в Python для бизнеса: matplotlib, seaborn, plotly
minutes: 40
order: 63
---
## Правило: график для решения, а не для красоты

Те же принципы, что в презентациях: один вывод — один график, заголовок-вывод, подписи вместо сетки, один акцентный цвет.

## matplotlib: шаблон «чистого» графика

```python
import matplotlib.pyplot as plt

def clean(ax, title):
    ax.set_title(title, loc='left', fontsize=14, fontweight='bold')
    for side in ['top', 'right', 'left']:
        ax.spines[side].set_visible(False)
    ax.tick_params(left=False)
    ax.set_yticks([])

months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн']
rev = [56, 69, 88, 82, 86, 104]
colors = ['#CBD5E1'] * 5 + ['#10B981']

fig, ax = plt.subplots(figsize=(8, 4))
bars = ax.bar(months, rev, color=colors)
ax.bar_label(bars, fmt='%.0f', padding=3)
clean(ax, 'Выручка выросла на 86% и в июне достигла 104 млн сум')
plt.tight_layout()
plt.savefig('revenue.png', dpi=200)
```

## Какие графики делать в pandas/seaborn

| Задача | Код |
|---|---|
| Динамика | `df.plot(x='month', y='gmv')` |
| Распределение чека | `sns.histplot(df.amount, bins=40, log_scale=True)` |
| Сравнение групп | `sns.boxplot(data=df, x='channel', y='amount')` |
| Тепловая карта когорт | `sns.heatmap(cohort_pct, annot=True, fmt='.0%', cmap='Greens')` |
| Связь двух метрик | `sns.scatterplot(data=df, x='income', y='amount', hue='default')` |

**Когортная тепловая карта** — самый частый график аналитика:
```python
cohort = (df.assign(cohort=df.groupby('customer_id').order_date.transform('min').dt.to_period('M'),
                    period=df.order_date.dt.to_period('M'))
            .assign(age=lambda x: (x.period - x.cohort).apply(lambda p: p.n))
            .groupby(['cohort', 'age']).customer_id.nunique().unstack())
retention = cohort.div(cohort[0], axis=0)
sns.heatmap(retention, annot=True, fmt='.0%', cmap='Greens', cbar=False)
```

## plotly: интерактив для Streamlit и ноутбуков

```python
import plotly.express as px
fig = px.line(monthly, x='month', y='gmv', markers=True, title='GMV по месяцам')
fig.update_layout(template='simple_white', hovermode='x unified')
fig.show()
```

## Waterfall в plotly

```python
import plotly.graph_objects as go
fig = go.Figure(go.Waterfall(
    x=['План', 'Объём', 'Ставка', 'Факт'],
    measure=['absolute', 'relative', 'relative', 'total'],
    y=[1041, -14.2, -0.2, 0],
    connector={'line': {'color': '#94A3B8'}},
))
fig.update_layout(title='Выручка октября: −1,4% к плану из-за объёма', template='simple_white')
```

## Чек-лист графика
- [ ] Заголовок — вывод, а не название
- [ ] Подписаны единицы (млн сум, %)
- [ ] Нет лишней сетки, рамок, 3D
- [ ] Главное выделено цветом
- [ ] Сохранён в PNG 200 dpi для README и презентации

## Практика
В проекте «BNPL-риск» постройте тепловую карту винтажей и график ROC-кривой.
