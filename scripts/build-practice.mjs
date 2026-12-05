// Генерирует учебные файлы практикумов (public/practice) и эталонные ответы (src/data/practiceAnswers.json).
// Данные детерминированные (seed), поэтому ответы всегда соответствуют файлам.
// Запуск: npm run build:practice
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import PptxGenJS from 'pptxgenjs';
import { PGlite } from '@electric-sql/pglite';

const OUT = new URL('../public/practice/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const out = (name) => new URL(name, OUT);
const path = (name) => fileURLToPath(out(name));
let PNL; // данные кейса P&L — используются и в презентациях
const answers = {};

// ── Утилиты
function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, arr, w) => {
  if (!w) return arr[Math.floor(r() * arr.length)];
  const s = w.reduce((a, b) => a + b, 0);
  let x = r() * s;
  for (let i = 0; i < arr.length; i++) if ((x -= w[i]) < 0) return arr[i];
  return arr[arr.length - 1];
};
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const round = (x, d = 0) => Math.round(x * 10 ** d) / 10 ** d;
const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
const csv = (rows) => rows.map((r) => r.map((v) => (v === null || v === undefined ? '' : typeof v === 'string' && /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(',')).join('\n') + '\n';
const sum = (a) => a.reduce((x, y) => x + y, 0);
function erf(x) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x >= 0 ? y : -y;
}
const normCdf = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
function styleHeader(ws) {
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFEBE1' } };
  ws.columns.forEach((c) => (c.width = Math.max(12, (c.header?.length ?? 10) + 4)));
}

const CITIES = ['Ташкент', 'Самарканд', 'Бухара', 'Андижан', 'Наманган', 'Фергана'];
const CITY_W = [45, 15, 12, 10, 9, 9];
const CATS = ['Электроника', 'Одежда', 'Дом', 'Красота', 'Продукты'];
const PRICE_BAL = { Электроника: [500, 4000], Одежда: [100, 900], Дом: [100, 2000], Красота: [50, 600], Продукты: [20, 300] };
const PRICE = { Электроника: [900, 9000], Одежда: [80, 650], Дом: [60, 1500], Красота: [30, 400], Продукты: [10, 160] }; // тыс. сум

// ═════════ 1. Excel: очистка данных
{
  const r = rng(101);
  const clean = [];
  for (let i = 0; i < 400; i++) {
    const cat = pick(r, CATS, [20, 25, 20, 20, 15]);
    const [lo, hi] = PRICE[cat];
    clean.push({
      order_id: `ORD-${1001 + i}`,
      date: addDays(new Date(Date.UTC(2026, 0, 1)), int(r, 0, 89)),
      city: pick(r, CITIES, CITY_W),
      category: cat,
      qty: int(r, 1, 5),
      price: int(r, lo, hi) * 1000,
    });
  }
  const messyCity = (c) => pick(r, [c, c, c.toUpperCase(), c.toLowerCase(), ' ' + c, c + '  ', '  ' + c.toLowerCase() + ' ']);
  const rows = clean.map((o) => ({
    ...o,
    dateOut: r() < 0.7 ? o.date : `${String(o.date.getUTCDate()).padStart(2, '0')}.${String(o.date.getUTCMonth() + 1).padStart(2, '0')}.${o.date.getUTCFullYear()}`,
    cityOut: messyCity(o.city),
    catOut: r() < 0.15 ? o.category.toLowerCase() : o.category,
    qtyOut: r() < 0.2 ? String(o.qty) : o.qty,
  }));
  const withDups = [...rows];
  for (let k = 0; k < 25; k++) {
    const src = rows[int(r, 0, rows.length - 1)];
    withDups.splice(int(r, 0, withDups.length), 0, { ...src });
  }
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Продажи');
  ws.columns = [
    { header: 'order_id', key: 'order_id' },
    { header: 'date', key: 'date' },
    { header: 'city', key: 'city' },
    { header: 'category', key: 'category' },
    { header: 'qty', key: 'qty' },
    { header: 'price', key: 'price' },
  ];
  withDups.forEach((o) => ws.addRow({ order_id: o.order_id, date: o.dateOut, city: o.cityOut, category: o.catOut, qty: o.qtyOut, price: o.price }));
  ws.getColumn('date').numFmt = 'dd.mm.yyyy';
  styleHeader(ws);
  await wb.xlsx.writeFile(path('sales_raw.xlsx'));

  const revenue = (o) => o.qty * o.price;
  const total = sum(clean.map(revenue));
  const tash = sum(clean.filter((o) => o.city === 'Ташкент').map(revenue));
  answers['excel-clean'] = {
    rows_raw: withDups.length,
    dups: withDups.length - clean.length,
    orders: clean.length,
    cities: new Set(clean.map((o) => o.city)).size,
    revenue: total,
    tashkent: tash,
    aov: round(total / clean.length),
    _check: { orders: clean.length, revenue: total, tashkent: tash, cities: CITIES, categories: CATS },
  };
}

// ═════════ 2. Excel: P&L маркетплейса
{
  const r = rng(202);
  const COMM = { Электроника: 0.08, Одежда: 0.15, Дом: 0.12, Красота: 0.14, Продукты: 0.1 };
  const tx = [];
  for (let i = 0; i < 3000; i++) {
    const month = pick(r, [1, 2, 3, 4, 5, 6], [13, 14, 16, 17, 19, 21]);
    const cat = pick(r, CATS, [12, 30, 20, 24, 14]);
    const [lo, hi] = PRICE_BAL[cat];
    tx.push({ date: new Date(Date.UTC(2026, month - 1, int(r, 1, 28))), order_id: `T-${50001 + i}`, category: cat, gmv: int(r, lo, hi) * 1000 * int(r, 1, 3), month });
  }
  tx.sort((a, b) => a.date - b.date || a.order_id.localeCompare(b.order_id));
  const revM = [1, 2, 3, 4, 5, 6].map((m) => sum(tx.filter((t) => t.month === m).map((t) => t.gmv * COMM[t.category])));
  const r5 = (x) => Math.round(x / 1e5) * 1e5;
  const costs = [1, 2, 3, 4, 5, 6].map((m) => ({ month: m, delivery: r5(revM[m - 1] * (0.2 + m * 0.012)), marketing: r5(revM[m - 1] * 0.2 + (m % 3) * 3e6), salaries: 38e6, it: 11e6 + m * 5e5 }));
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Транзакции');
  ws.columns = [
    { header: 'date', key: 'date' },
    { header: 'order_id', key: 'order_id' },
    { header: 'category', key: 'category' },
    { header: 'gmv', key: 'gmv' },
  ];
  tx.forEach((t) => ws.addRow({ date: t.date, order_id: t.order_id, category: t.category, gmv: t.gmv }));
  ws.getColumn('date').numFmt = 'dd.mm.yyyy';
  ws.getColumn('gmv').numFmt = '#,##0';
  styleHeader(ws);
  const wc = wb.addWorksheet('Комиссии');
  wc.columns = [{ header: 'category', key: 'category' }, { header: 'commission', key: 'commission' }];
  Object.entries(COMM).forEach(([category, commission]) => wc.addRow({ category, commission }));
  wc.getColumn('commission').numFmt = '0%';
  styleHeader(wc);
  const we = wb.addWorksheet('Расходы');
  we.columns = [
    { header: 'month', key: 'month' },
    { header: 'Доставка', key: 'delivery' },
    { header: 'Маркетинг', key: 'marketing' },
    { header: 'Зарплаты', key: 'salaries' },
    { header: 'IT и прочее', key: 'it' },
  ];
  costs.forEach((c) => we.addRow(c));
  styleHeader(we);
  await wb.xlsx.writeFile(path('marketplace_pnl.xlsx'));

  const rev = (t) => t.gmv * COMM[t.category];
  const revByMonth = [1, 2, 3, 4, 5, 6].map((m) => sum(tx.filter((t) => t.month === m).map(rev)));
  const revByCat = Object.fromEntries(CATS.map((c) => [c, sum(tx.filter((t) => t.category === c).map(rev))]));
  const totalRev = sum(revByMonth);
  const totalCost = sum(costs.map((c) => c.delivery + c.marketing + c.salaries + c.it));
  const gmvByMonth = [1, 2, 3, 4, 5, 6].map((m) => sum(tx.filter((t) => t.month === m).map((t) => t.gmv)));
  const gmvByCat = Object.fromEntries(CATS.map((c) => [c, sum(tx.filter((t) => t.category === c).map((t) => t.gmv))]));
  PNL = { revByMonth, revByCat, gmvByMonth, gmvByCat, costs, totalRev, totalCost, COMM };
  answers['excel-pnl'] = {
    _check: { comm: COMM, revenue: round(totalRev), rows: tx.length },
    gmv_q1: sum(tx.filter((t) => t.month <= 3).map((t) => t.gmv)),
    revenue: round(totalRev),
    top_cat: Object.entries(revByCat).sort((a, b) => b[1] - a[1])[0][0],
    ebitda: round(totalRev - totalCost),
    mom_june: round(((revByMonth[5] - revByMonth[4]) / revByMonth[4]) * 100, 1),
    share_el: round((revByCat['Электроника'] / totalRev) * 100, 1),
  };
}

// ═════════ 3. Excel: кредит
{
  const P = 18_000_000, ann = 0.28, n = 18, r = ann / 12;
  const pmt = (P * r) / (1 - (1 + r) ** -n);
  let bal = P;
  for (let k = 1; k <= 6; k++) bal -= pmt - bal * r;
  const diffInterest = sum(Array.from({ length: n }, (_, k) => (P - (P / n) * k) * r));
  const eff = (1 + r) ** 12 - 1;
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Параметры');
  ws.addRows([
    ['Параметр', 'Значение'],
    ['Сумма кредита', P],
    ['Ставка годовых', ann],
    ['Срок, мес.', n],
    ['Дата выдачи', new Date(Date.UTC(2026, 0, 15))],
  ]);
  ws.getCell('B3').numFmt = '0%';
  ws.getCell('B5').numFmt = 'dd.mm.yyyy';
  ws.getColumn(1).width = 20;
  ws.getColumn(2).width = 16;
  ws.getRow(1).font = { bold: true };
  const g = wb.addWorksheet('График (заполнить)');
  g.addRow(['№', 'Дата платежа', 'Платёж', 'Проценты', 'Тело долга', 'Остаток']);
  for (let k = 1; k <= n; k++) g.addRow([k]);
  g.getRow(1).font = { bold: true };
  g.columns.forEach((c) => (c.width = 16));
  await wb.xlsx.writeFile(path('loan_task.xlsx'));
  answers['excel-loan'] = {
    _check: { n, pmt: round(pmt, 2), int1: round(P * r, 2), bal6: round(bal, 2) },
    pmt: round(pmt, 2),
    int1: round(P * r, 2),
    bal6: round(bal, 2),
    over_ann: round(pmt * n - P, 2),
    over_diff: round(diffInterest, 2),
    eff: round(eff * 100, 2),
  };
}

// ═════════ 4. Excel: план-факт
{
  const r = rng(404);
  const rows = CATS.map((c) => {
    const vp = int(r, 300, 3000) * 1e6;
    const rp = pick(r, [0.08, 0.1, 0.12, 0.14, 0.15]);
    const vf = round(vp * (0.82 + r() * 0.3), -6);
    const rf = round(rp + (r() - 0.5) * 0.02, 3);
    return { category: c, plan_gmv: vp, plan_rate: rp, fact_gmv: vf, fact_rate: rf };
  });
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Октябрь 2026');
  ws.columns = [
    { header: 'Категория', key: 'category' },
    { header: 'План GMV', key: 'plan_gmv' },
    { header: 'План take rate', key: 'plan_rate' },
    { header: 'Факт GMV', key: 'fact_gmv' },
    { header: 'Факт take rate', key: 'fact_rate' },
  ];
  rows.forEach((x) => ws.addRow(x));
  ['plan_gmv', 'fact_gmv'].forEach((k) => (ws.getColumn(k).numFmt = '#,##0'));
  ['plan_rate', 'fact_rate'].forEach((k) => (ws.getColumn(k).numFmt = '0.0%'));
  styleHeader(ws);
  await wb.xlsx.writeFile(path('budget_vs_actual.xlsx'));
  const planRev = sum(rows.map((x) => x.plan_gmv * x.plan_rate));
  const factRev = sum(rows.map((x) => x.fact_gmv * x.fact_rate));
  const varByCat = rows.map((x) => [x.category, x.fact_gmv * x.fact_rate - x.plan_gmv * x.plan_rate]).sort((a, b) => a[1] - b[1]);
  answers['excel-budget'] = {
    plan_rev: round(planRev),
    fact_rev: round(factRev),
    variance: round(factRev - planRev),
    volume: round(sum(rows.map((x) => (x.fact_gmv - x.plan_gmv) * x.plan_rate))),
    rate: round(sum(rows.map((x) => x.fact_gmv * (x.fact_rate - x.plan_rate)))),
    worst: varByCat[0][0],
  };
}

// ═════════ 5. SQL: та же база, что в песочнице, — CSV для своего PostgreSQL
{
  const { SEED_SQL } = await import('../src/data/sqlTasks.ts');
  const db = new PGlite();
  await db.exec(SEED_SQL);
  const tables = ['customers', 'sellers', 'products', 'orders', 'order_items', 'loans', 'budget'];
  for (const t of tables) {
    const res = await db.query(`SELECT * FROM ${t}`);
    const fields = res.fields.map((f) => f.name);
    const rows = res.rows.map((row) => fields.map((f) => (row[f] instanceof Date ? iso(row[f]) : row[f])));
    writeFileSync(out(`${t}.csv`), csv([fields, ...rows]));
  }
  const ddl = SEED_SQL.match(/CREATE TABLE[\s\S]*?\);/g).join('\n\n');
  writeFileSync(
    out('marketplace_schema.sql'),
    `-- Учебная база маркетплейса с рассрочкой (FinData Academy)\n-- 1) Создайте базу: CREATE DATABASE findata;\n-- 2) Выполните этот файл в DBeaver или psql\n-- 3) Загрузите CSV (в psql из папки с файлами):\n${tables.map((t) => `--    \\copy ${t} FROM '${t}.csv' WITH (FORMAT csv, HEADER true)`).join('\n')}\n--    В DBeaver: ПКМ по таблице → Импорт данных → CSV.\n\n${ddl}\n`,
  );
  const one = async (q) => Object.values((await db.query(q)).rows[0])[0];
  answers['sql-local'] = {
    gmv2026: Number(await one(`SELECT SUM(i.quantity*i.price) FROM orders o JOIN order_items i USING(order_id) WHERE o.status='delivered' AND o.order_date >= '2026-01-01'`)),
    sam_repeat: Number(await one(`SELECT COUNT(*) FROM (SELECT o.customer_id FROM orders o JOIN customers c USING(customer_id) WHERE c.city='Самарканд' AND o.status='delivered' GROUP BY 1 HAVING COUNT(*)>=2) t`)),
    ret_mar: Number(await one(`WITH f AS (SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort FROM orders GROUP BY 1) SELECT ROUND(COUNT(DISTINCT o.customer_id)*100.0/(SELECT COUNT(*) FROM f WHERE cohort='2026-03-01'),1) FROM f JOIN orders o ON o.customer_id=f.customer_id AND DATE_TRUNC('month',o.order_date)='2026-04-01' WHERE f.cohort='2026-03-01'`)),
    par30: Number(await one(`SELECT ROUND(SUM(amount) FILTER (WHERE dpd>30)*100.0/SUM(amount),2) FROM loans WHERE status<>'closed'`)),
    best_month: await one(`SELECT TO_CHAR(DATE_TRUNC('month',o.order_date),'YYYY-MM') FROM orders o JOIN order_items i USING(order_id) WHERE o.status='delivered' AND o.order_date>='2026-01-01' GROUP BY 1 ORDER BY SUM(i.quantity*i.price) DESC LIMIT 1`),
    top_home: await one(`SELECT s.seller_name FROM orders o JOIN order_items i USING(order_id) JOIN products p USING(product_id) JOIN sellers s ON s.seller_id=p.seller_id WHERE o.status='delivered' AND p.category='Дом' GROUP BY 1 ORDER BY SUM(i.quantity*i.price) DESC LIMIT 1`),
  };
  answers['clickhouse'] = {
    buyers2026: Number(await one(`SELECT COUNT(DISTINCT customer_id) FROM orders WHERE status='delivered' AND order_date >= '2026-01-01'`)),
    cancel_pct: Number(await one(`SELECT ROUND(COUNT(*) FILTER (WHERE status='cancelled')*100.0/COUNT(*),2) FROM orders WHERE order_date >= '2026-01-01'`)),
    avg_items: Number(await one(`SELECT ROUND(AVG(n),2) FROM (SELECT order_id, SUM(quantity) n FROM order_items GROUP BY 1) t`)),
    top_cat: await one(`SELECT p.category FROM orders o JOIN order_items i USING(order_id) JOIN products p USING(product_id) WHERE o.status='delivered' AND o.order_date >= '2026-01-01' GROUP BY 1 ORDER BY SUM(i.quantity*i.price) DESC LIMIT 1`),
    p90_delivery: Number(await one(`SELECT PERCENTILE_DISC(0.9) WITHIN GROUP (ORDER BY delivery_days) FROM orders WHERE status='delivered'`)),
  };
  await db.close();
}

// ═════════ 6. Power BI: звезда продаж
{
  const r = rng(606);
  const products = [];
  let pid = 1;
  for (const cat of CATS) for (let k = 0; k < 8; k++) {
    const [lo, hi] = PRICE_BAL[cat];
    products.push({ product_id: pid, product_name: `${cat} ${String.fromCharCode(65 + k)}`, category: cat, price: int(r, lo, hi) * 1000, cost_share: round(0.55 + r() * 0.25, 2) });
    pid++;
  }
  const facts = [];
  let d = new Date(Date.UTC(2025, 0, 1));
  const end = new Date(Date.UTC(2026, 10, 30));
  while (d <= end) {
    const t = (d - new Date(Date.UTC(2025, 0, 1))) / 86400000;
    const m = d.getUTCMonth();
    const season = 1 + 0.25 * Math.sin(((m - 2) / 12) * 2 * Math.PI) + (m === 10 ? 0.35 : 0); // ноябрь — распродажи
    const n = Math.round((6 + t * 0.012) * season * (0.8 + r() * 0.4));
    for (let k = 0; k < n; k++) {
      const p = pick(r, products);
      const qty = int(r, 1, 3);
      facts.push({ date: iso(d), product_id: p.product_id, city: pick(r, CITIES, CITY_W), qty, revenue: qty * p.price, cost: round(qty * p.price * p.cost_share) });
    }
    d = addDays(d, 1);
  }
  writeFileSync(out('pbi_fact_sales.csv'), csv([['date', 'product_id', 'city', 'qty', 'revenue', 'cost'], ...facts.map((f) => [f.date, f.product_id, f.city, f.qty, f.revenue, f.cost])]));
  writeFileSync(out('pbi_dim_product.csv'), csv([['product_id', 'product_name', 'category'], ...products.map((p) => [p.product_id, p.product_name, p.category])]));
  const rev26 = facts.filter((f) => f.date >= '2026-01-01');
  const byCatMonth = {};
  rev26.forEach((f) => {
    const cat = products[f.product_id - 1].category;
    const key = `${f.date.slice(0, 7)}-01|${cat}`;
    byCatMonth[key] = (byCatMonth[key] ?? 0) + f.revenue;
  });
  const budget = Object.entries(byCatMonth).map(([k, v]) => {
    const [month, category] = k.split('|');
    return { month, category, plan: round((v * (0.92 + r() * 0.2)) / 1e6) * 1e6 };
  });
  writeFileSync(out('pbi_budget_2026.csv'), csv([['month', 'category', 'plan_revenue'], ...budget.map((b) => [b.month, b.category, b.plan])]));
  const revIn = (from, to) => sum(facts.filter((f) => f.date >= from && f.date <= to).map((f) => f.revenue));
  const ytd = revIn('2026-01-01', '2026-11-30');
  const nov26 = revIn('2026-11-01', '2026-11-30');
  const nov25 = revIn('2025-11-01', '2025-11-30');
  const cost26 = sum(rev26.map((f) => f.cost));
  const el26 = sum(rev26.filter((f) => products[f.product_id - 1].category === 'Электроника').map((f) => f.revenue));
  answers['powerbi-sales'] = {
    ytd,
    yoy_nov: round(((nov26 - nov25) / nov25) * 100, 1),
    margin: round(((ytd - cost26) / ytd) * 100, 1),
    share_el: round((el26 / ytd) * 100, 1),
    plan_var: round(((ytd - sum(budget.map((b) => b.plan))) / sum(budget.map((b) => b.plan))) * 100, 1),
    r12: revIn('2025-12-01', '2026-11-30'),
  };
}

// ═════════ 7. Python: портфель рассрочек
{
  const r = rng(707);
  const CH = ['app', 'partner_store', 'web'];
  const loans = [];
  for (let i = 0; i < 5000; i++) {
    const m = int(r, 0, 16); // 2025-06 .. 2026-10
    const issue = new Date(Date.UTC(2025, 5 + m, int(r, 1, 28)));
    const channel = pick(r, CH, [50, 30, 20]);
    const term = pick(r, [3, 6, 12, 24], [20, 35, 30, 15]);
    const amount = int(r, 5, 300) * 100000;
    const income = int(r, 30, 250) * 100000;
    const rate = term === 3 ? 0 : round(0.26 + r() * 0.16, 3);
    const vintageRisk = issue >= new Date(Date.UTC(2026, 2, 1)) && issue < new Date(Date.UTC(2026, 5, 1)) ? 0.06 : 0;
    const chRisk = { app: 0, partner_store: 0.03, web: 0.07 }[channel];
    const burden = amount / Math.max(term, 1) / income;
    const pBad = 0.05 + vintageRisk + chRisk + burden * 0.2;
    const age = Math.round((new Date(Date.UTC(2026, 10, 30)) - issue) / 86400000);
    let dpd = 0;
    const x = r();
    if (x < pBad * 0.45) dpd = int(r, 91, 300);
    else if (x < pBad * 0.7) dpd = int(r, 31, 90);
    else if (x < pBad) dpd = int(r, 1, 30);
    dpd = Math.min(dpd, Math.max(0, age - 30));
    loans.push({ loan_id: `L${100000 + i}`, issue_date: iso(issue), channel, amount, term_months: term, rate, income, dpd });
  }
  writeFileSync(out('loans_portfolio.csv'), csv([Object.keys(loans[0]), ...loans.map((l) => Object.values(l))]));
  const totalAmt = sum(loans.map((l) => l.amount));
  const byCh = CH.map((c) => {
    const ls = loans.filter((l) => l.channel === c);
    return [c, ls.filter((l) => l.dpd > 90).length / ls.length];
  }).sort((a, b) => b[1] - a[1]);
  const vint = {};
  loans.filter((l) => l.issue_date >= '2026-01-01' && l.issue_date < '2026-09-01').forEach((l) => {
    const k = l.issue_date.slice(0, 7);
    vint[k] ??= [0, 0];
    vint[k][0]++;
    if (l.dpd > 30) vint[k][1]++;
  });
  const worst = Object.entries(vint).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0])[0][0];
  const withRate = loans.filter((l) => l.rate > 0);
  const amounts = loans.map((l) => l.amount).sort((a, b) => a - b);
  answers['python-loans'] = {
    npl: round((sum(loans.filter((l) => l.dpd > 90).map((l) => l.amount)) / totalAmt) * 100, 2),
    par30: round((loans.filter((l) => l.dpd > 30).length / loans.length) * 100, 2),
    worst_channel: byCh[0][0],
    worst_vintage: worst,
    wrate: round((sum(withRate.map((l) => l.amount * l.rate)) / sum(withRate.map((l) => l.amount))) * 100, 2),
    median: (amounts[2499] + amounts[2500]) / 2,
  };
}

// ═════════ 8. Статистика: A/B-тест
{
  const r = rng(808);
  const users = [];
  for (let i = 0; i < 20000; i++) {
    const group = r() < 0.5 ? 'A' : 'B';
    const conv = r() < (group === 'A' ? 0.04 : 0.0455) ? 1 : 0;
    const revenue = conv ? round(Math.exp(12.2 + 0.6 * (r() + r() + r() - 1.5)), -3) : 0;
    users.push({ user_id: 700000 + i, group, converted: conv, revenue });
  }
  writeFileSync(out('ab_test.csv'), csv([['user_id', 'group', 'converted', 'revenue'], ...users.map((u) => [u.user_id, u.group, u.converted, u.revenue])]));
  const A = users.filter((u) => u.group === 'A'), B = users.filter((u) => u.group === 'B');
  const xa = sum(A.map((u) => u.converted)), xb = sum(B.map((u) => u.converted));
  const pa = xa / A.length, pb = xb / B.length, pp = (xa + xb) / users.length;
  const z = (pb - pa) / Math.sqrt(pp * (1 - pp) * (1 / A.length + 1 / B.length));
  const pval = 2 * (1 - normCdf(Math.abs(z)));
  const exp = users.length / 2;
  const chi = ((A.length - exp) ** 2 + (B.length - exp) ** 2) / exp;
  const srm = 2 * (1 - normCdf(Math.sqrt(chi))); // хи-квадрат с 1 степенью свободы
  answers['stats-ab'] = {
    conv_a: round(pa * 100, 2),
    conv_b: round(pb * 100, 2),
    pvalue: round(pval, 4),
    arpu_b: round(sum(B.map((u) => u.revenue)) / B.length),
    srm: round(srm, 3),
    decision: pval < 0.05 && srm >= 0.01 ? 'Раскатывать B на всех' : srm < 0.01 ? 'Не доверять тесту: сломан сплит' : 'Не раскатывать: эффект не доказан',
  };
}

// ═════════ 9. PowerPoint: плохая презентация и эталонный шаблон (на данных кейса P&L)
{
  const mln = (x) => Math.round(x / 1e6);
  const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн'];
  const rev = PNL.revByMonth.map(mln);
  const growth = Math.round((PNL.revByMonth[5] / PNL.revByMonth[0] - 1) * 100);
  const mom = Math.round((PNL.revByMonth[5] / PNL.revByMonth[4] - 1) * 100);
  const ebitda = mln(PNL.totalRev - PNL.totalCost);
  const delShare = PNL.costs.map((c, i) => Math.round((c.delivery / PNL.revByMonth[i]) * 100));
  const catRev = Object.entries(PNL.revByCat).sort((a, b) => b[1] - a[1]);
  const totalGmv = Object.values(PNL.gmvByCat).reduce((a, b) => a + b, 0);
  const shareRev = catRev.map(([c, v]) => [c, Math.round((v / PNL.totalRev) * 100)]);
  const [topCat, topShare] = shareRev[0];
  const topGmvShare = Math.round((PNL.gmvByCat[topCat] / totalGmv) * 100);
  const delIdx = PNL.costs.map((c) => Math.round((c.delivery / PNL.costs[0].delivery) * 100));
  const revIdx = PNL.revByMonth.map((v) => Math.round((v / PNL.revByMonth[0]) * 100));

  // Плохая: стены текста, 4 шрифта, мелкий кегль, заголовки-ярлыки, цифры текстом вместо графиков
  const bad = new PptxGenJS();
  bad.layout = 'LAYOUT_WIDE';
  const fonts = ['Times New Roman', 'Comic Sans MS', 'Arial', 'Courier New'];
  const badSlides = [
    ['Отчёт', 'Отчёт по маркетплейсу за первое полугодие 2026 года. Подготовлено аналитиком. Данные из системы. Все цифры в сумах. Возможны неточности. Для внутреннего использования.'],
    ['Введение', 'В данной презентации мы рассмотрим основные показатели работы маркетплейса за первое полугодие 2026 года, включая GMV, выручку, расходы по статьям, структуру продаж по категориям, динамику по месяцам и некоторые другие показатели, которые могут быть интересны руководству компании для принятия решений о дальнейшем развитии бизнеса и распределении бюджета на маркетинг и логистику.'],
    ['GMV', 'GMV в январе был ниже, чем в феврале, а в феврале ниже, чем в марте. В апреле продолжился рост. В мае тоже был рост. В июне GMV был самым высоким за полугодие. Это связано с сезонностью и маркетинговой активностью. Также на рост повлияли новые продавцы, которые подключились к платформе весной. Электроника занимает большую долю.'],
    ['Данные', 'GMV по месяцам, млн сум: ' + PNL.gmvByMonth.map((v, i) => `${months[i]} — ${mln(v)}`).join('; ') + '. Выручка по месяцам, млн сум: ' + rev.map((v, i) => `${months[i]} — ${v}`).join('; ') + '. Комиссии: ' + Object.entries(PNL.COMM).map(([c, v]) => `${c} ${v * 100}%`).join(', ') + '.'],
    ['Расходы', 'Доставка растёт каждый месяц. Маркетинг колеблется. Зарплаты стабильные. IT немного растёт. Общие расходы выросли. EBITDA зависит от выручки и расходов. Нужно смотреть на эффективность.'],
    ['Категории', 'Электроника, Одежда, Дом, Красота, Продукты. У каждой категории своя комиссия и своя динамика. Одежда растёт быстрее всех. Продукты — самая маленькая категория.'],
    ['Разное', 'Также стоит отметить, что количество продавцов выросло, средний чек немного снизился, доля возвратов осталась на прежнем уровне, а время доставки сократилось.'],
    ['Выводы', 'Всё хорошо, но есть над чем работать.'],
    ['Спасибо за внимание!', 'Вопросы?'],
  ];
  badSlides.forEach(([t, body], i) => {
    const s = bad.addSlide();
    s.background = { color: i % 2 ? 'FFF2CC' : 'DDEBF7' };
    s.addText(t, { x: 0.3, y: 0.2, w: 12.5, h: 0.8, fontFace: fonts[i % 4], fontSize: 28, color: 'C00000', bold: true, underline: { style: 'sng' } });
    s.addText(body, { x: 0.3, y: 1.2, w: 12.5, h: 5.5, fontFace: fonts[(i + 1) % 4], fontSize: 10, color: '404040', valign: 'top' });
  });
  await bad.writeFile({ fileName: path('bad_deck.pptx') });

  // Хорошая: action titles в плейсхолдере заголовка, один шрифт, нативные графики, executive summary вторым слайдом
  const g = new PptxGenJS();
  g.layout = 'LAYOUT_WIDE';
  const F = 'Arial';
  g.defineSlideMaster({
    title: 'CONTENT',
    background: { color: 'FFFFFF' },
    objects: [
      { rect: { x: 0, y: 7.2, w: 13.33, h: 0.3, fill: { color: '0F1B2D' } } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.5, y: 0.35, w: 12.3, h: 0.95, fontFace: F, fontSize: 24, bold: true, color: '0F1B2D', valign: 'top' }, text: '' } },
    ],
    slideNumber: { x: 12.6, y: 7.22, fontFace: F, fontSize: 10, color: 'FFFFFF' },
  });
  g.defineSlideMaster({
    title: 'COVER',
    background: { color: '0F1B2D' },
    objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 2.4, w: 11.5, h: 1.3, fontFace: F, fontSize: 36, bold: true, color: 'FFFFFF' }, text: '' } }],
  });
  const add = (titleText) => {
    const s = g.addSlide({ masterName: 'CONTENT' });
    s.addText(titleText, { placeholder: 'title' });
    return s;
  };
  const source = (s, text) => s.addText(text, { x: 0.5, y: 6.75, w: 12, h: 0.3, fontFace: F, fontSize: 12, color: '6B7280' });
  const chartBase = { x: 0.5, y: 1.45, w: 12.3, h: 5.1, dataLabelFontFace: F, dataLabelFontSize: 14, catAxisLabelFontFace: F, catAxisLabelFontSize: 14, valGridLine: { style: 'none' } };

  {
    const s = g.addSlide({ masterName: 'COVER' });
    s.addText('Маркетплейс: итоги первого полугодия 2026', { placeholder: 'title' });
    s.addText('Финансовая аналитика · июль 2026', { x: 0.8, y: 3.8, w: 11.5, h: 0.6, fontFace: F, fontSize: 18, color: '34D399' });
  }
  {
    const s = add(`Итог: выручка выросла на ${growth}% за полугодие, но EBITDA ${ebitda} млн из-за роста затрат`);
    s.addText(
      [
        { text: `Выручка ${rev[0]} → ${rev[5]} млн сум в месяц (+${growth}%), лидер — ${topCat} (${topShare}% выручки)`, options: { bullet: true, breakLine: true } },
        { text: `Доставка съедает ${delShare[5]}% выручки в июне (в январе — ${delShare[0]}%)`, options: { bullet: true, breakLine: true } },
        { text: 'Рекомендация: минимальная сумма заказа для бесплатной доставки и фокус маркетинга на категориях с высокой комиссией', options: { bullet: true } },
      ],
      { x: 0.5, y: 1.6, w: 12.3, h: 3.6, fontFace: F, fontSize: 20, color: '1F2937', paraSpaceAfter: 14, valign: 'top' },
    );
    source(s, 'Источник: marketplace_pnl.xlsx, транзакции янв–июнь 2026');
  }
  {
    const s = add(`Выручка росла каждый месяц и в июне достигла ${rev[5]} млн сум (+${mom}% к маю)`);
    s.addChart(g.ChartType.bar, [{ name: 'Выручка, млн сум', labels: months, values: rev }], { ...chartBase, barDir: 'col', chartColors: ['CBD5E1', 'CBD5E1', 'CBD5E1', 'CBD5E1', 'CBD5E1', '10B981'], showValue: true, valAxisHidden: true, showLegend: false });
    source(s, 'Выручка = GMV × комиссия категории, млн сум');
  }
  {
    const s = add(`${topCat} даёт ${topShare}% выручки при ${topGmvShare}% GMV — ${topShare > topGmvShare ? 'самая доходная' : 'крупнейшая'} категория`);
    s.addChart(g.ChartType.bar, [{ name: 'Доля выручки, %', labels: shareRev.map((x) => x[0]), values: shareRev.map((x) => x[1]) }], { ...chartBase, barDir: 'bar', chartColors: ['10B981'], showValue: true, valAxisHidden: true, showLegend: false, catAxisOrientation: 'maxMin' });
    source(s, 'Доля категории в выручке за янв–июнь 2026, %');
  }
  {
    const s = add(`Расходы на доставку выросли на ${delIdx[5] - 100}% при росте выручки на ${revIdx[5] - 100}%`);
    s.addChart(g.ChartType.line, [
      { name: 'Выручка', labels: months, values: revIdx },
      { name: 'Доставка', labels: months, values: delIdx },
    ], { ...chartBase, chartColors: ['10B981', 'F59E0B'], lineSize: 3, valAxisLabelFontFace: F, valAxisLabelFontSize: 12, showLegend: true, legendPos: 'b', legendFontFace: F, legendFontSize: 14 });
    source(s, 'Индекс, январь = 100');
  }
  {
    const s = add('Три шага, которые выведут EBITDA в плюс к 4 кварталу');
    s.addText(
      [
        { text: '1. Минимальная сумма заказа 150 тыс. сум для бесплатной доставки', options: { breakLine: true } },
        { text: '2. Перераспределить 20% маркетинга в категории с комиссией ≥ 14%', options: { breakLine: true } },
        { text: '3. Пересмотреть комиссию Электроники для новых продавцов: 8% → 9%' },
      ],
      { x: 0.5, y: 1.6, w: 12.3, h: 4, fontFace: F, fontSize: 20, color: '1F2937', paraSpaceAfter: 16, valign: 'top' },
    );
    source(s, 'Оценка эффекта каждого шага — в приложении');
  }
  {
    const s = add('Приложение: методология расчёта и 3 допущения модели');
    s.addText('Выручка = GMV × комиссия категории. EBITDA = выручка − доставка − маркетинг − зарплаты − IT. Возвраты и отмены не учитываются. Курс и инфляция не корректируются.', { x: 0.5, y: 1.6, w: 12.3, h: 3, fontFace: F, fontSize: 16, color: '374151', valign: 'top' });
  }
  await g.writeFile({ fileName: path('template_analytics.pptx') });
}

// ═════════ 10. Доставка (dark store): юнит-экономика заказа и курьера
{
  const r = rng(1010);
  const ZONES = ['Юнусабад', 'Чиланзар', 'Мирзо-Улугбек', 'Яккасарай', 'Сергели'];
  const ZONE_DIST = { 'Юнусабад': [12, 4], 'Чиланзар': [16, 5], 'Мирзо-Улугбек': [13, 4], 'Яккасарай': [11, 3], 'Сергели': [24, 7] }; // мин: среднее, разброс
  const couriers = Array.from({ length: 40 }, (_, i) => `C${String(i + 1).padStart(3, '0')}`);
  const orders = [];
  const shifts = new Map();
  for (let day = 0; day < 30; day++) {
    const date = new Date(Date.UTC(2026, 9, 1 + day));
    const n = 260 + int(r, -40, 60) + (date.getUTCDay() === 6 || date.getUTCDay() === 0 ? 70 : 0);
    for (let k = 0; k < n; k++) {
      const zone = pick(r, ZONES, [24, 26, 22, 16, 12]);
      const hour = pick(r, [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22], [3, 4, 5, 7, 7, 6, 5, 6, 8, 10, 11, 10, 8, 5]);
      const items = int(r, 1, 9);
      const basket = round(items * (18000 + r() * 30000), -3);
      const [mu, sd] = ZONE_DIST[zone];
      const minutes = Math.max(6, Math.round(mu + sd * (r() + r() + r() - 1.5) * 1.6 + (hour >= 18 && hour <= 20 ? 4 : 0)));
      const courier = pick(r, couriers);
      const promo = r() < 0.18 ? round(basket * 0.15, -3) : 0;
      const cancelled = r() < 0.03 ? 1 : 0;
      const ts = new Date(date.getTime() + hour * 3600000 + int(r, 0, 3599) * 1000);
      orders.push({ order_id: `D${200000 + orders.length}`, ts: ts.toISOString().slice(0, 19).replace('T', ' '), zone, items, basket_value: basket, promo_discount: promo, delivery_min: minutes, courier_id: courier, cancelled });
      const key = `${courier}|${iso(date)}`;
      shifts.set(key, (shifts.get(key) ?? 0) + (cancelled ? 0 : 1));
    }
  }
  const shiftRows = [...shifts.entries()].map(([k, cnt]) => {
    const [courier_id, date] = k.split('|');
    const hours = Math.min(12, Math.max(4, Math.round(cnt / 1.9)));
    return { courier_id, date, hours, orders: cnt, pay: hours * 25000 + cnt * 6000 };
  });
  writeFileSync(out('delivery_orders.csv'), csv([Object.keys(orders[0]), ...orders.map((o) => Object.values(o))]));
  writeFileSync(out('courier_shifts.csv'), csv([Object.keys(shiftRows[0]), ...shiftRows.map((o) => Object.values(o))]));
  const econ = { commission_rate: 0.22, packaging_per_order: 3500, acquiring_rate: 0.012, rent_month: 95_000_000, staff_month: 120_000_000 };
  writeFileSync(out('delivery_assumptions.csv'), csv([['parameter', 'value', 'comment'], ['commission_rate', econ.commission_rate, 'наценка магазина на корзину (валовая маржа товара)'], ['packaging_per_order', econ.packaging_per_order, 'сум на заказ'], ['acquiring_rate', econ.acquiring_rate, 'доля от оплаченной суммы'], ['rent_month', econ.rent_month, 'аренда дарксторов, сум в месяц'], ['staff_month', econ.staff_month, 'сборщики и менеджеры, сум в месяц']]));
  const ok = orders.filter((o) => !o.cancelled);
  const gm = sum(ok.map((o) => o.basket_value * econ.commission_rate - o.promo_discount));
  const variable = sum(ok.map((o) => econ.packaging_per_order + (o.basket_value - o.promo_discount) * econ.acquiring_rate));
  const courierCost = sum(shiftRows.map((s) => s.pay));
  const cm = gm - variable - courierCost;
  const late = ok.filter((o) => o.delivery_min > 25).length / ok.length;
  const byZone = ZONES.map((z) => [z, sum(ok.filter((o) => o.zone === z).map((o) => o.delivery_min)) / ok.filter((o) => o.zone === z).length]).sort((a, b) => b[1] - a[1]);
  const cmPerOrder = cm / ok.length;
  const fixed = econ.rent_month + econ.staff_month;
  answers['delivery-unit'] = {
    orders: ok.length,
    aov: round(sum(ok.map((o) => o.basket_value)) / ok.length),
    uph: round(ok.length / sum(shiftRows.map((s) => s.hours)), 2),
    courier_cpo: round(courierCost / ok.length),
    cm_order: round(cmPerOrder),
    late: round(late * 100, 1),
    slow_zone: byZone[0][0],
    ebitda: round(cm - fixed),
    breakeven_orders: Math.ceil(fixed / cmPerOrder),
  };
}

// ═════════ 11. Коллекшн: эффективность взыскания просроченной рассрочки
{
  const r = rng(1111);
  const CH = { call: 900, sms: 60, push: 0, visit: 45000 }; // стоимость контакта, сум
  const rows = [];
  for (let i = 0; i < 6000; i++) {
    const bucket = pick(r, ['1-30', '31-60', '61-90', '90+'], [55, 22, 12, 11]);
    const debt = int(r, 3, 120) * 100000;
    const channel = bucket === '1-30' ? pick(r, ['sms', 'push', 'call'], [40, 30, 30]) : bucket === '90+' ? pick(r, ['call', 'visit'], [70, 30]) : pick(r, ['call', 'sms', 'visit'], [60, 25, 15]);
    const base = { '1-30': 0.62, '31-60': 0.38, '61-90': 0.22, '90+': 0.1 }[bucket];
    const chBoost = { sms: -0.08, push: -0.12, call: 0.04, visit: 0.12 }[channel];
    const contacts = channel === 'visit' ? int(r, 1, 2) : int(r, 1, 6);
    const ptp = r() < base + chBoost + 0.15 ? 1 : 0;
    const paidShare = ptp ? (r() < 0.7 ? 1 : round(0.2 + r() * 0.6, 2)) : r() < 0.08 ? round(0.1 + r() * 0.3, 2) : 0;
    rows.push({ case_id: `K${50000 + i}`, month: pick(r, ['2026-08', '2026-09', '2026-10']), bucket, debt_amount: debt, channel, contacts, contact_cost: contacts * CH[channel], promise_to_pay: ptp, paid_amount: round(debt * paidShare, -3), agent_id: channel === 'call' || channel === 'visit' ? `A${String(int(r, 1, 18)).padStart(2, '0')}` : '' });
  }
  writeFileSync(out('collection_cases.csv'), csv([Object.keys(rows[0]), ...rows.map((x) => Object.values(x))]));
  const rec = (xs) => sum(xs.map((x) => x.paid_amount)) / sum(xs.map((x) => x.debt_amount));
  const byBucket = Object.fromEntries(['1-30', '31-60', '61-90', '90+'].map((b) => [b, rows.filter((x) => x.bucket === b)]));
  const cure = (xs) => xs.filter((x) => x.paid_amount >= x.debt_amount).length / xs.length;
  const ptpRows = rows.filter((x) => x.promise_to_pay);
  const kept = ptpRows.filter((x) => x.paid_amount >= x.debt_amount * 0.99).length / ptpRows.length;
  const chEff = Object.keys(CH).map((c) => {
    const xs = rows.filter((x) => x.channel === c && (x.bucket === '31-60'));
    return xs.length ? [c, sum(xs.map((x) => x.paid_amount)) / Math.max(1, sum(xs.map((x) => x.contact_cost)))] : [c, 0];
  }).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]);
  const agents = {};
  rows.filter((x) => x.agent_id && x.channel === 'call').forEach((x) => { agents[x.agent_id] ??= [0, 0]; agents[x.agent_id][0] += x.paid_amount; agents[x.agent_id][1] += x.debt_amount; });
  const bestAgent = Object.entries(agents).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1])[0][0];
  answers['collection'] = {
    recovery: round(rec(rows) * 100, 2),
    rec_1_30: round(rec(byBucket['1-30']) * 100, 2),
    cure_90: round(cure(byBucket['90+']) * 100, 2),
    ptp_kept: round(kept * 100, 2),
    best_channel_31_60: chEff[0][0],
    cost_per_sum: round(sum(rows.map((x) => x.contact_cost)) / sum(rows.map((x) => x.paid_amount)) * 100, 3),
    best_agent: bestAgent,
  };
}

// ═════════ 12. DCF: оценка финтех-компании
{
  const p = { revenue0: 420e9, growth: [0.45, 0.38, 0.3, 0.22, 0.15], ebitda_margin: [0.08, 0.12, 0.16, 0.19, 0.21], da_pct: 0.03, capex_pct: 0.06, nwc_pct: 0.1, tax: 0.15, wacc: 0.22, g: 0.06, net_debt: 180e9, shares: 1e6 };
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Допущения');
  ws.addRows([
    ['Параметр', 'Значение', 'Комментарий'],
    ['Выручка 2026 (факт), сум', p.revenue0, 'год 0'],
    ['Рост выручки 2027', p.growth[0]], ['Рост выручки 2028', p.growth[1]], ['Рост выручки 2029', p.growth[2]], ['Рост выручки 2030', p.growth[3]], ['Рост выручки 2031', p.growth[4]],
    ['EBITDA margin 2027', p.ebitda_margin[0]], ['EBITDA margin 2028', p.ebitda_margin[1]], ['EBITDA margin 2029', p.ebitda_margin[2]], ['EBITDA margin 2030', p.ebitda_margin[3]], ['EBITDA margin 2031', p.ebitda_margin[4]],
    ['Амортизация, % выручки', p.da_pct], ['Capex, % выручки', p.capex_pct], ['Оборотный капитал, % выручки', p.nwc_pct, 'ΔNWC = NWC% × (Выручка_t − Выручка_t−1)'],
    ['Налог на прибыль', p.tax, 'Узбекистан: 15%'], ['WACC', p.wacc, 'высокая ставка: инфляция и ставка ЦБ'], ['Рост в постпрогнозном периоде (g)', p.g],
    ['Чистый долг, сум', p.net_debt], ['Количество акций', p.shares],
  ]);
  ws.getColumn(1).width = 36; ws.getColumn(2).width = 20; ws.getColumn(3).width = 44; ws.getRow(1).font = { bold: true };
  for (let i = 3; i <= 18; i++) ws.getCell(`B${i}`).numFmt = '0.0%';
  ws.getCell('B2').numFmt = '#,##0'; ws.getCell('B20').numFmt = '#,##0';
  const m = wb.addWorksheet('DCF (заполнить)');
  m.addRow(['Статья', 2027, 2028, 2029, 2030, 2031]);
  ['Выручка', 'EBITDA', 'Амортизация', 'EBIT', 'Налог на EBIT', 'NOPAT', '+ Амортизация', '− Capex', '− ΔNWC', 'FCFF', 'Фактор дисконтирования', 'PV FCFF'].forEach((x) => m.addRow([x]));
  m.getRow(1).font = { bold: true }; m.getColumn(1).width = 24;
  await wb.xlsx.writeFile(path('dcf_task.xlsx'));
  let rev = p.revenue0, prev = p.revenue0, pv = 0, fcf1 = 0, lastFcf = 0;
  for (let t = 0; t < 5; t++) {
    rev = prev * (1 + p.growth[t]);
    const ebitda = rev * p.ebitda_margin[t];
    const da = rev * p.da_pct;
    const ebit = ebitda - da;
    const nopat = ebit * (1 - p.tax);
    const fcf = nopat + da - rev * p.capex_pct - p.nwc_pct * (rev - prev);
    if (t === 0) fcf1 = fcf;
    pv += fcf / (1 + p.wacc) ** (t + 1);
    lastFcf = fcf;
    prev = rev;
  }
  const tv = (lastFcf * (1 + p.g)) / (p.wacc - p.g);
  const pvTv = tv / (1 + p.wacc) ** 5;
  const ev = pv + pvTv;
  answers['dcf'] = {
    rev2031: round(prev),
    fcf2027: round(fcf1),
    pv_fcf: round(pv),
    tv: round(tv),
    ev: round(ev),
    tv_share: round((pvTv / ev) * 100, 1),
    price: round((ev - p.net_debt) / p.shares),
  };
}

writeFileSync(new URL('../src/data/practiceAnswers.json', import.meta.url), JSON.stringify(answers, null, 2) + '\n');
console.log('Готово:', Object.keys(answers).join(', '));
