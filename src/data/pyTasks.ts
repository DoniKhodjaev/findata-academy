/** Задачи Python-песочницы (Pyodide в браузере). Код пользователя должен записать ответ в переменную result. */

export const PY_SETUP = `
import pandas as pd
import numpy as np
import math

_rng = np.random.default_rng(42)
_n = 600
orders = pd.DataFrame({
    "order_id": np.arange(1, _n + 1),
    "customer_id": _rng.integers(1, 150, _n),
    "city": _rng.choice(["Ташкент", "Самарканд", "Бухара", "Андижан"], _n, p=[0.5, 0.2, 0.15, 0.15]),
    "category": _rng.choice(["Электроника", "Одежда", "Дом", "Красота"], _n),
    "order_date": pd.to_datetime("2026-01-01") + pd.to_timedelta(_rng.integers(0, 300, _n), unit="D"),
    "amount": _rng.integers(50, 5000, _n) * 1000,
    "status": _rng.choice(["delivered", "cancelled"], _n, p=[0.9, 0.1]),
})
orders = orders.sort_values(["order_date", "order_id"]).reset_index(drop=True)
`;

export interface PyTask {
  id: string;
  level: string;
  title: string;
  prompt: string;
  starter: string;
  hint: string;
  check: string; // python-код: assert … ; переменная result уже определена
}

export const PY_LEVELS = ['Основы', 'pandas', 'Аналитика', 'Финансы и статистика', 'Продвинутые'];

export const PY_TASKS: PyTask[] = [
  {
    id: 'py1', level: 'Основы', title: 'Большие суммы',
    prompt: 'Из списка `amounts` оставьте суммы не меньше 1 000 000 (порядок сохраните) и запишите в `result`.',
    starter: 'amounts = [1_200_000, 300_000, 5_000_000, 800_000, 1_000_000]\n\nresult = ...',
    hint: 'List comprehension: [a for a in amounts if a >= 1_000_000]',
    check: 'assert result == [1_200_000, 5_000_000, 1_000_000], f"получено {result}"',
  },
  {
    id: 'py2', level: 'Основы', title: 'Корзина просрочки',
    prompt: "Напишите функцию `bucket(dpd)`: 0 → '0', 1–30 → '1-30', 31–90 → '31-90', больше 90 → '90+'. В `result` запишите список корзин для `[0, 15, 30, 31, 90, 91]`.",
    starter: 'def bucket(dpd):\n    ...\n\nresult = [bucket(d) for d in [0, 15, 30, 31, 90, 91]]',
    hint: 'if / elif / else',
    check: "assert result == ['0', '1-30', '1-30', '31-90', '31-90', '90+'], f'получено {result}'",
  },
  {
    id: 'py3', level: 'Основы', title: 'Аннуитетный платёж',
    prompt: 'Напишите `annuity(principal, annual_rate, months)`. При нулевой ставке — principal / months. В `result` запишите платёж для 12 000 000, 24%, 12 мес. (без округления).',
    starter: 'def annuity(principal, annual_rate, months):\n    ...\n\nresult = annuity(12_000_000, 0.24, 12)',
    hint: 'r = annual_rate / 12; principal * r / (1 - (1 + r) ** -months)',
    check: 'assert abs(result - 1134715.16) < 1, f"получено {result}"\nassert abs(annuity(1200, 0, 12) - 100) < 1e-9, "нулевая ставка"',
  },
  {
    id: 'py4', level: 'pandas', title: 'Доставленные заказы',
    prompt: "Сколько заказов в `orders` со статусом 'delivered'? Ответ (int) — в `result`.",
    starter: 'result = ...',
    hint: "(orders['status'] == 'delivered').sum()",
    check: "assert int(result) == int((orders['status'] == 'delivered').sum()), f'получено {result}'",
  },
  {
    id: 'py5', level: 'pandas', title: 'GMV по городам',
    prompt: 'Посчитайте сумму `amount` доставленных заказов по городам. `result` — Series: индекс = город, значения = сумма.',
    starter: "d = orders[orders['status'] == 'delivered']\nresult = ...",
    hint: "d.groupby('city')['amount'].sum()",
    check: "exp = orders[orders.status == 'delivered'].groupby('city')['amount'].sum()\nassert dict(result) == dict(exp), 'суммы не совпадают'",
  },
  {
    id: 'py6', level: 'pandas', title: 'Средний чек по категориям',
    prompt: 'Средний `amount` доставленных заказов по категориям, округлённый до целого. `result` — Series (индекс = категория).',
    starter: 'result = ...',
    hint: ".groupby('category')['amount'].mean().round()",
    check: "exp = orders[orders.status == 'delivered'].groupby('category')['amount'].mean().round()\nassert {k: float(v) for k, v in dict(result).items()} == {k: float(v) for k, v in dict(exp).items()}, 'не совпадает'",
  },
  {
    id: 'py7', level: 'pandas', title: 'Доля отмен по городам',
    prompt: "Процент отменённых заказов в каждом городе, округлённый до 1 знака. `result` — Series (индекс = город).",
    starter: 'result = ...',
    hint: "orders.assign(c=orders.status.eq('cancelled')).groupby('city')['c'].mean().mul(100).round(1)",
    check: "exp = orders.assign(c=orders.status.eq('cancelled')).groupby('city')['c'].mean().mul(100).round(1)\nassert {k: round(float(v), 1) for k, v in dict(result).items()} == {k: float(v) for k, v in dict(exp).items()}, 'не совпадает'",
  },
  {
    id: 'py8', level: 'Аналитика', title: 'GMV по месяцам',
    prompt: 'Сумма `amount` доставленных заказов по месяцам `order_date`. `result` — список сумм в порядке месяцев (январь → октябрь).',
    starter: 'result = ...',
    hint: "d.groupby(d.order_date.dt.to_period('M'))['amount'].sum().tolist()",
    check: "d = orders[orders.status == 'delivered']\nexp = d.groupby(d.order_date.dt.to_period('M'))['amount'].sum().tolist()\nassert [int(x) for x in result] == [int(x) for x in exp], f'получено {result}'",
  },
  {
    id: 'py9', level: 'Аналитика', title: 'Рост MoM',
    prompt: 'По тем же месячным суммам посчитайте рост к прошлому месяцу в % (1 знак). Первый месяц не включайте. `result` — список.',
    starter: 'result = ...',
    hint: '.pct_change().mul(100).round(1).dropna().tolist()',
    check: "d = orders[orders.status == 'delivered']\nexp = d.groupby(d.order_date.dt.to_period('M'))['amount'].sum().pct_change().mul(100).round(1).dropna().tolist()\nassert [round(float(x), 1) for x in result] == exp, f'получено {result}'",
  },
  {
    id: 'py10', level: 'Аналитика', title: 'Топ-3 клиента',
    prompt: 'Найдите 3 клиентов с наибольшей суммой доставленных заказов. `result` — список их `customer_id` по убыванию суммы.',
    starter: 'result = ...',
    hint: ".groupby('customer_id')['amount'].sum().nlargest(3).index.tolist()",
    check: "exp = orders[orders.status == 'delivered'].groupby('customer_id')['amount'].sum().nlargest(3).index.tolist()\nassert [int(x) for x in result] == [int(x) for x in exp], f'получено {result}'",
  },
  {
    id: 'py11', level: 'Аналитика', title: 'Повторные покупатели',
    prompt: 'Какой процент клиентов (среди имеющих доставленные заказы) сделал 2+ доставленных заказа? Округлите до 1 знака.',
    starter: 'result = ...',
    hint: ".groupby('customer_id').size() → (s >= 2).mean() * 100",
    check: "s = orders[orders.status == 'delivered'].groupby('customer_id').size()\nassert abs(float(result) - round((s >= 2).mean() * 100, 1)) < 1e-9, f'получено {result}'",
  },
  {
    id: 'py12', level: 'Финансы и статистика', title: 'z-тест для конверсий',
    prompt: 'A/B-тест: группа A — 400 заказов из 10 000 визитов, группа B — 460 из 10 000. Посчитайте двусторонний p-value z-теста для двух долей (объединённая доля). Запишите в `result`.',
    starter: 'import math\n\nxa, na, xb, nb = 400, 10_000, 460, 10_000\n# p = (xa + xb) / (na + nb); se = sqrt(p(1-p)(1/na + 1/nb)); z = (pb - pa) / se\n# p_value = 2 * (1 - Φ(|z|)), где Φ(x) = 0.5 * (1 + math.erf(x / math.sqrt(2)))\nresult = ...',
    hint: 'Φ(x) = 0.5 * (1 + math.erf(x / math.sqrt(2)))',
    check: "p=(860)/20000; se=math.sqrt(p*(1-p)*(2/10000)); z=(0.046-0.04)/se\nexp=2*(1-0.5*(1+math.erf(abs(z)/math.sqrt(2))))\nassert abs(float(result) - exp) < 1e-6, f'получено {result}, ожидалось ≈ {exp:.4f}'",
  },
  {
    id: 'py13', level: 'Финансы и статистика', title: 'Bootstrap-интервал',
    prompt: 'Bootstrap 95% доверительный интервал для среднего `amount` доставленных заказов: 2 000 выборок с возвращением, `np.random.default_rng(0)`. `result` — кортеж (нижняя, верхняя) граница (перцентили 2,5 и 97,5).',
    starter: "x = orders.loc[orders.status == 'delivered', 'amount'].to_numpy()\nrng = np.random.default_rng(0)\nmeans = [rng.choice(x, size=len(x), replace=True).mean() for _ in range(2000)]\nresult = ...",
    hint: 'np.percentile(means, [2.5, 97.5])',
    check: "x = orders.loc[orders.status == 'delivered', 'amount']\nlo, hi = result\nassert lo < x.mean() < hi, 'среднее должно быть внутри интервала'\nassert 0 < hi - lo < 0.2 * x.mean(), 'интервал подозрительно широкий'",
  },
  {
    id: 'py14', level: 'Финансы и статистика', title: 'NPV проекта',
    prompt: 'Посчитайте NPV потоков `[-1_000_000_000, 300_000_000, 450_000_000, 500_000_000, 400_000_000]` при ставке 18% (поток с индексом 0 не дисконтируется).',
    starter: 'flows = [-1_000_000_000, 300_000_000, 450_000_000, 500_000_000, 400_000_000]\nrate = 0.18\nresult = ...',
    hint: 'sum(cf / (1 + rate) ** t for t, cf in enumerate(flows))',
    check: 'assert abs(result - 88051267.93) < 1, f"получено {result}"',
  },
  {
    id: 'py15', level: 'Продвинутые', title: 'Сводная город × категория',
    prompt: 'Постройте сводную таблицу суммы `amount` доставленных заказов: строки — город, столбцы — категория, пропуски = 0. В `result` запишите значение для «Ташкент» × «Электроника».',
    starter: "d = orders[orders.status == 'delivered']\npt = ...\nresult = ...",
    hint: "pd.pivot_table(d, index='city', columns='category', values='amount', aggfunc='sum', fill_value=0).loc['Ташкент', 'Электроника']",
    check: "d = orders[orders.status == 'delivered']\nexp = d[(d.city == 'Ташкент') & (d.category == 'Электроника')].amount.sum()\nassert int(result) == int(exp), f'получено {result}'",
  },
  {
    id: 'py16', level: 'Продвинутые', title: 'Размер когорт',
    prompt: 'Когорта клиента — месяц его первого заказа (любой статус). Сколько клиентов в самой большой когорте? Ответ — число в `result`.',
    starter: 'first = ...\nresult = ...',
    hint: "orders.groupby('customer_id').order_date.min().dt.to_period('M').value_counts().max()",
    check: "exp = orders.groupby('customer_id').order_date.min().dt.to_period('M').value_counts().max()\nassert int(result) == int(exp), f'получено {result}'",
  },
  {
    id: 'py17', level: 'Продвинутые', title: 'Скользящее среднее',
    prompt: 'Посчитайте дневную сумму `amount` доставленных заказов (resample по дням, пустые дни = 0) и 7-дневное скользящее среднее. В `result` — последнее значение скользящего среднего, округлённое до целого.',
    starter: "d = orders[orders.status == 'delivered']\ndaily = ...\nresult = ...",
    hint: "d.set_index('order_date').amount.resample('D').sum().rolling(7).mean().iloc[-1]",
    check: "d = orders[orders.status == 'delivered']\nexp = round(d.set_index('order_date').amount.resample('D').sum().rolling(7).mean().iloc[-1])\nassert abs(round(float(result)) - exp) <= 1, f'получено {result}, ожидалось ≈ {exp}'",
  },
  {
    id: 'py18', level: 'Продвинутые', title: 'Тренд выручки',
    prompt: 'Помесячные суммы `amount` доставленных заказов (по порядку месяцев). Оцените линейный тренд `np.polyfit(t, y, 1)`, где t = 0, 1, 2… В `result` — наклон (прирост в месяц), до целого.',
    starter: "d = orders[orders.status == 'delivered']\ny = ...\nresult = ...",
    hint: "y = d.groupby(d.order_date.dt.to_period('M')).amount.sum().values; np.polyfit(np.arange(len(y)), y, 1)[0]",
    check: "d = orders[orders.status == 'delivered']\ny = d.groupby(d.order_date.dt.to_period('M')).amount.sum().values\nexp = np.polyfit(np.arange(len(y)), y, 1)[0]\nassert abs(float(result) - exp) <= 1, f'получено {result}, ожидалось ≈ {exp:.0f}'",
  },
];
