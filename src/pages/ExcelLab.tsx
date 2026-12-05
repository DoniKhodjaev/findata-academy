import { useMemo, useState } from 'react';
import { EXCEL_LEVELS, EXCEL_TASKS } from '../data/excelTasks';
import { useStore, setState } from '../lib/store';
// Движок формул (HyperFormula, ~800 КБ) грузится только при первой проверке — страница открывается быстрее
const loadFormula = () => import('../lib/formula');
function colName(i: number) {
  let s = '';
  i++;
  while (i > 0) {
    const m = (i - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    i = Math.floor((i - 1) / 26);
  }
  return s;
}
import { annuitySchedule, diffSchedule, npv, irr, rate, normCdf, normInv } from '../lib/finance';
import { Badge, Button, Card, Page, Progress, Tabs, fmt } from '../components/ui';

function Num({ label, value, onChange, step = 1, suffix }: { label: string; value: number; onChange: (v: number) => void; step?: number; suffix?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</span>
      <div className="mt-1 flex items-center rounded-xl border border-line bg-white focus-within:border-mint">
        <input type="number" value={Number.isFinite(value) ? value : 0} step={step} onChange={(e) => onChange(Number(e.target.value))} className="w-full rounded-xl bg-transparent px-3 py-2 font-mono text-[15px] outline-none" />
        {suffix && <span className="pr-3 text-sm text-slate-500">{suffix}</span>}
      </div>
    </label>
  );
}

const show = (v: unknown) => (typeof v === 'number' ? (Number.isInteger(v) ? fmt(v) : fmt(v, Math.abs(v) < 10 ? 4 : 2)) : String(v));

function Trainer() {
  const solved = useStore((s) => s.excel);
  const [id, setId] = useState('e1');
  const task = EXCEL_TASKS.find((t) => t.id === id)!;
  const [input, setInput] = useState<Record<string, string>>({});
  const formula = input[id] ?? solved[id] ?? '=';
  const [res, setRes] = useState<{ tone: 'ok' | 'err' | 'info'; text: string } | null>(null);
  const [hint, setHint] = useState(false);
  const solvedCount = Object.keys(solved).length;

  async function check() {
    setRes({ tone: 'info', text: '⏳ Считаю…' });
    const { evaluate, sameValue } = await loadFormula();
    const user = evaluate(task.sheet, formula);
    const exp = evaluate(task.sheet, task.answer);
    if (!user.ok) return setRes({ tone: 'err', text: /not a formula|NAME|parse/i.test(user.error) ? `Формула не распознана (${user.error}). Используйте английские названия функций: SUM, а не СУММ; SUMIFS, а не СУММЕСЛИМН.` : `Ошибка формулы: ${user.error}` });
    if (exp.ok && sameValue(user.value, exp.value)) {
      setState((s) => ({ ...s, excel: { ...s.excel, [id]: formula } }));
      setRes({ tone: 'ok', text: `Верно! Результат: ${show(user.value)} ✅` });
    } else setRes({ tone: 'err', text: `Результат ${show(user.value)} не совпадает с ожидаемым.` });
  }

  const cols = Math.max(...task.sheet.map((r) => r.length));
  return (
    <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
      <Card className="h-fit p-3">
        <div className="px-2 pb-2">
          <div className="flex justify-between text-sm font-bold"><span>Решено</span><span>{solvedCount}/{EXCEL_TASKS.length}</span></div>
          <Progress value={(solvedCount / EXCEL_TASKS.length) * 100} className="mt-1" />
        </div>
        {EXCEL_LEVELS.map((lv) => (
          <div key={lv} className="mb-2">
            <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-widest text-slate-500">{lv}</div>
            {EXCEL_TASKS.filter((t) => t.level === lv).map((t) => (
              <button key={t.id} onClick={() => { setId(t.id); setRes(null); setHint(false); }} className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm ${id === t.id ? 'bg-ink text-white' : 'hover:bg-slate-100'}`}>
                <span className="w-4">{solved[t.id] ? '✅' : '○'}</span><span className="font-semibold">{t.title}</span>
              </button>
            ))}
          </div>
        ))}
      </Card>
      <div className="min-w-0 space-y-4">
        <Card>
          <div className="flex gap-2"><Badge tone="green">{task.level}</Badge>{solved[id] && <Badge tone="green">решено</Badge>}</div>
          <h2 className="mt-2 text-xl font-extrabold">{task.title}</h2>
          <p className="mt-1 text-[15px]">{task.prompt}</p>
          <button onClick={() => setHint((v) => !v)} className="mt-2 text-sm font-semibold text-emerald-700 hover:underline">💡 {hint ? 'Скрыть' : 'Подсказка'}</button>
          {hint && <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm">{task.hint}</div>}
        </Card>
        {task.sheet.length > 1 || task.sheet[0][0] !== '—' ? (
          <div className="overflow-auto rounded-xl border border-line bg-white scrollbar-thin">
            <table className="border-collapse text-sm">
              <thead><tr><th className="w-10 border border-line bg-[#efebe1] px-2 py-1" />{Array.from({ length: cols }, (_, i) => <th key={i} className="min-w-24 border border-line bg-[#efebe1] px-2 py-1 font-bold">{colName(i)}</th>)}</tr></thead>
              <tbody>
                {task.sheet.map((row, i) => (
                  <tr key={i}>
                    <td className="border border-line bg-[#efebe1] px-2 py-1 text-center font-bold text-slate-600">{i + 1}</td>
                    {Array.from({ length: cols }, (_, j) => {
                      const v = row[j];
                      return <td key={j} className={`border border-line px-2 py-1 font-mono text-[13px] ${typeof v === 'number' ? 'text-right' : ''} ${i === 0 ? 'font-bold' : ''}`}>{v === null || v === undefined ? '' : typeof v === 'number' ? v.toLocaleString('ru-RU') : v}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Для этой задачи таблица не нужна — все данные в условии.</p>
        )}
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[#efebe1] px-2 py-2 font-mono text-sm font-bold">fx</span>
            <input value={formula} onChange={(e) => setInput((c) => ({ ...c, [id]: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && void check()} spellCheck={false} className="code w-full rounded-lg border border-line px-3 py-2 text-[15px] outline-none focus:border-mint" placeholder="=SUM(F2:F11)" />
            <Button onClick={() => void check()}>Проверить</Button>
          </div>
          <p className="mt-2 px-1 text-xs text-slate-500">Названия функций — английские. Разделитель — запятая (точка с запятой тоже работает). Enter — проверить.</p>
        </Card>
        {res && <div className={`rounded-xl px-4 py-3 text-[15px] font-semibold ${res.tone === 'ok' ? 'bg-emerald-100 text-emerald-900' : res.tone === 'info' ? 'bg-slate-100' : 'bg-rose-100 text-rose-900'}`}>{res.text}</div>}
      </div>
    </div>
  );
}

function LoanCalc() {
  const [P, setP] = useState(12_000_000);
  const [r, setR] = useState(24);
  const [n, setN] = useState(12);
  const [type, setType] = useState<'a' | 'd'>('a');
  const rows = useMemo(() => (type === 'a' ? annuitySchedule(P, r / 100, n) : diffSchedule(P, r / 100, n)), [P, r, n, type]);
  const total = rows.reduce((a, x) => a + x.payment, 0);
  const other = (type === 'a' ? diffSchedule(P, r / 100, n) : annuitySchedule(P, r / 100, n)).reduce((a, x) => a + x.payment, 0);
  const max = Math.max(...rows.map((x) => x.payment));
  return (
    <Card>
      <h3 className="text-lg font-extrabold">Кредит: аннуитет и дифференцированный платёж</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-4">
        <Num label="Сумма" value={P} onChange={setP} step={100000} suffix="сум" />
        <Num label="Ставка годовых" value={r} onChange={setR} step={0.5} suffix="%" />
        <Num label="Срок" value={n} onChange={(v) => setN(Math.max(1, Math.min(360, Math.round(v))))} suffix="мес." />
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Схема</span>
          <div className="mt-1 flex rounded-xl border border-line bg-white p-1">
            <button onClick={() => setType('a')} className={`flex-1 rounded-lg py-1.5 text-sm font-bold ${type === 'a' ? 'bg-ink text-white' : ''}`}>Аннуитет</button>
            <button onClick={() => setType('d')} className={`flex-1 rounded-lg py-1.5 text-sm font-bold ${type === 'd' ? 'bg-ink text-white' : ''}`}>Дифф.</button>
          </div>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-emerald-50 p-3"><div className="text-xs font-bold text-slate-500">ПЕРВЫЙ ПЛАТЁЖ</div><div className="text-xl font-extrabold tabular-nums">{fmt(rows[0]?.payment ?? 0)}</div></div>
        <div className="rounded-xl bg-emerald-50 p-3"><div className="text-xs font-bold text-slate-500">ПЕРЕПЛАТА</div><div className="text-xl font-extrabold tabular-nums">{fmt(total - P)}</div></div>
        <div className="rounded-xl bg-slate-50 p-3"><div className="text-xs font-bold text-slate-500">ДРУГАЯ СХЕМА: ПЕРЕПЛАТА</div><div className="text-xl font-extrabold tabular-nums">{fmt(other - P)}</div></div>
      </div>
      <div className="mt-4 flex h-32 items-end gap-[2px]">
        {rows.slice(0, 120).map((x) => (
          <div key={x.k} className="flex flex-1 flex-col justify-end" title={`Мес. ${x.k}: проценты ${fmt(x.interest)}, тело ${fmt(x.principal)}`}>
            <div className="bg-amber-400" style={{ height: `${(x.interest / max) * 100}%` }} />
            <div className="bg-mint" style={{ height: `${(x.principal / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-4 text-xs text-slate-500"><span>🟨 проценты</span><span>🟩 тело долга</span></div>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-semibold text-emerald-700">График платежей (таблица)</summary>
        <div className="mt-2 max-h-72 overflow-auto scrollbar-thin">
          <table className="w-full text-sm tabular-nums">
            <thead className="sticky top-0 bg-white"><tr className="text-left text-slate-500"><th>Мес.</th><th>Платёж</th><th>Проценты</th><th>Тело</th><th>Остаток</th></tr></thead>
            <tbody>{rows.map((x) => <tr key={x.k} className="border-t border-line"><td>{x.k}</td><td>{fmt(x.payment)}</td><td>{fmt(x.interest)}</td><td>{fmt(x.principal)}</td><td>{fmt(x.balance)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
      <p className="mt-3 text-xs text-slate-500">Проверка в Excel: =PMT({r}%/12;{n};-{P}) → {fmt(annuitySchedule(P, r / 100, n)[0]?.payment ?? 0, 2)}</p>
    </Card>
  );
}

function InstallmentCalc() {
  const [price, setPrice] = useState(6_000_000);
  const [months, setMonths] = useState(6);
  const [fee, setFee] = useState(6);
  const pay = price / months;
  const received = price * (1 - fee / 100);
  const m = rate(months, pay, received);
  const nominal = m * 12;
  const eff = Math.pow(1 + m, 12) - 1;
  return (
    <Card>
      <h3 className="text-lg font-extrabold">Реальная ставка «рассрочки 0%» с комиссией</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Num label="Цена товара" value={price} onChange={setPrice} step={100000} suffix="сум" />
        <Num label="Срок" value={months} onChange={(v) => setMonths(Math.max(1, Math.round(v)))} suffix="мес." />
        <Num label="Комиссия клиента" value={fee} onChange={setFee} step={0.5} suffix="%" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-50 p-3"><div className="text-xs font-bold text-slate-500">ПЛАТЁЖ В МЕСЯЦ</div><div className="text-xl font-extrabold tabular-nums">{fmt(pay)}</div></div>
        <div className="rounded-xl bg-amber-50 p-3"><div className="text-xs font-bold text-slate-500">НОМИНАЛЬНАЯ СТАВКА</div><div className="text-xl font-extrabold tabular-nums">{fmt(nominal * 100, 1)}%</div></div>
        <div className="rounded-xl bg-rose-50 p-3"><div className="text-xs font-bold text-slate-500">ЭФФЕКТИВНАЯ ГОДОВАЯ</div><div className="text-xl font-extrabold tabular-nums">{fmt(eff * 100, 1)}%</div></div>
      </div>
      <p className="mt-3 text-sm text-slate-600">Клиент фактически получает {fmt(received)} сум, а возвращает {fmt(price)}. Excel: <code className="font-mono">=RATE({months};-{Math.round(pay)};{Math.round(received)})*12</code></p>
    </Card>
  );
}

function NpvCalc() {
  const [r, setR] = useState(18);
  const [flows, setFlows] = useState('-1000, 300, 450, 500, 400');
  const arr = flows.split(/[,;\s]+/).map(Number).filter((x) => Number.isFinite(x));
  const v = npv(r / 100, arr);
  const i = irr(arr);
  return (
    <Card>
      <h3 className="text-lg font-extrabold">NPV и IRR проекта</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_3fr]">
        <Num label="Ставка дисконтирования" value={r} onChange={setR} step={0.5} suffix="%" />
        <label className="block">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Потоки по годам (год 0 первым), через запятую</span>
          <input value={flows} onChange={(e) => setFlows(e.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-mono text-[15px] outline-none focus:border-mint" />
        </label>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className={`rounded-xl p-3 ${v >= 0 ? 'bg-emerald-50' : 'bg-rose-50'}`}><div className="text-xs font-bold text-slate-500">NPV</div><div className="text-xl font-extrabold tabular-nums">{fmt(v, 2)}</div><div className="text-xs text-slate-500">{v >= 0 ? 'проект создаёт стоимость' : 'проект разрушает стоимость'}</div></div>
        <div className="rounded-xl bg-slate-50 p-3"><div className="text-xs font-bold text-slate-500">IRR</div><div className="text-xl font-extrabold tabular-nums">{i === null ? '—' : fmt(i * 100, 2) + '%'}</div><div className="text-xs text-slate-500">ставка, при которой NPV = 0</div></div>
      </div>
      <p className="mt-3 text-xs text-slate-500">В Excel: =NPV({r}%; потоки годов 1..n) + поток года 0. Функция NPV дисконтирует уже первый аргумент.</p>
    </Card>
  );
}

function UnitCalc() {
  const [arpu, setArpu] = useState(150000);
  const [margin, setMargin] = useState(30);
  const [churn, setChurn] = useState(8);
  const [cac, setCac] = useState(120000);
  const ltv = (arpu * margin / 100) / (churn / 100);
  const payback = cac / (arpu * margin / 100);
  const ratio = ltv / cac;
  return (
    <Card>
      <h3 className="text-lg font-extrabold">Юнит-экономика клиента: LTV, CAC, payback</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-4">
        <Num label="ARPU в месяц" value={arpu} onChange={setArpu} step={1000} suffix="сум" />
        <Num label="Маржа" value={margin} onChange={setMargin} suffix="%" />
        <Num label="Отток в месяц" value={churn} onChange={setChurn} step={0.5} suffix="%" />
        <Num label="CAC" value={cac} onChange={setCac} step={1000} suffix="сум" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-50 p-3"><div className="text-xs font-bold text-slate-500">LTV</div><div className="text-xl font-extrabold tabular-nums">{fmt(ltv)}</div></div>
        <div className={`rounded-xl p-3 ${ratio >= 3 ? 'bg-emerald-50' : ratio >= 1 ? 'bg-amber-50' : 'bg-rose-50'}`}><div className="text-xs font-bold text-slate-500">LTV / CAC</div><div className="text-xl font-extrabold tabular-nums">{fmt(ratio, 2)}</div><div className="text-xs text-slate-500">{ratio >= 3 ? 'здоровая экономика' : ratio >= 1 ? 'на грани' : 'убыточно'}</div></div>
        <div className="rounded-xl bg-slate-50 p-3"><div className="text-xs font-bold text-slate-500">ОКУПАЕМОСТЬ CAC</div><div className="text-xl font-extrabold tabular-nums">{fmt(payback, 1)} мес.</div></div>
      </div>
    </Card>
  );
}

function AbCalc() {
  const [base, setBase] = useState(4);
  const [mde, setMde] = useState(10);
  const [na, setNa] = useState(10000);
  const [xa, setXa] = useState(400);
  const [nb, setNb] = useState(10000);
  const [xb, setXb] = useState(460);
  const p1 = base / 100, p2 = p1 * (1 + mde / 100);
  const z = normInv(0.975) + normInv(0.8);
  const n = Math.ceil((z * z * (p1 * (1 - p1) + p2 * (1 - p2))) / Math.pow(p2 - p1, 2));
  const pa = xa / na, pb = xb / nb, pp = (xa + xb) / (na + nb);
  const se = Math.sqrt(pp * (1 - pp) * (1 / na + 1 / nb));
  const zz = se ? (pb - pa) / se : 0;
  const pv = 2 * (1 - normCdf(Math.abs(zz)));
  const seDiff = Math.sqrt(pa * (1 - pa) / na + pb * (1 - pb) / nb);
  const lift = pa ? (pb - pa) / pa : 0;
  return (
    <Card>
      <h3 className="text-lg font-extrabold">A/B-тест: размер выборки и значимость</h3>
      <div className="mt-3 grid gap-5 md:grid-cols-2">
        <div>
          <div className="mb-2 text-sm font-bold text-slate-600">1. Сколько нужно пользователей (α = 0,05, мощность 80%)</div>
          <div className="grid grid-cols-2 gap-3">
            <Num label="Базовая конверсия" value={base} onChange={setBase} step={0.1} suffix="%" />
            <Num label="MDE (относит.)" value={mde} onChange={setMde} suffix="%" />
          </div>
          <div className="mt-3 rounded-xl bg-emerald-50 p-3"><div className="text-xs font-bold text-slate-500">НА КАЖДУЮ ГРУППУ</div><div className="text-xl font-extrabold tabular-nums">{Number.isFinite(n) ? fmt(n) : '—'}</div><div className="text-xs text-slate-500">{fmt(p1 * 100, 2)}% → {fmt(p2 * 100, 2)}%</div></div>
        </div>
        <div>
          <div className="mb-2 text-sm font-bold text-slate-600">2. Результат теста (z-тест для долей)</div>
          <div className="grid grid-cols-2 gap-3">
            <Num label="A: пользователи" value={na} onChange={setNa} />
            <Num label="A: конверсии" value={xa} onChange={setXa} />
            <Num label="B: пользователи" value={nb} onChange={setNb} />
            <Num label="B: конверсии" value={xb} onChange={setXb} />
          </div>
          <div className={`mt-3 rounded-xl p-3 ${pv < 0.05 ? 'bg-emerald-50' : 'bg-amber-50'}`}>
            <div className="text-sm">A {fmt(pa * 100, 2)}% → B {fmt(pb * 100, 2)}% (lift {fmt(lift * 100, 1)}%)</div>
            <div className="text-sm">95% CI разницы: [{fmt((pb - pa - 1.96 * seDiff) * 100, 2)}; {fmt((pb - pa + 1.96 * seDiff) * 100, 2)}] п.п.</div>
            <div className="mt-1 text-xl font-extrabold">p-value = {fmt(pv, 4)}</div>
            <div className="text-xs text-slate-500">{pv < 0.05 ? 'Различие статистически значимо при α = 0,05' : 'Значимого различия не найдено'}</div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function ExcelLab() {
  const [tab, setTab] = useState<'trainer' | 'calc'>('trainer');
  return (
    <Page title="Excel-тренажёр и калькуляторы" subtitle="Пиши формулы как в Excel — движок посчитает и проверит. Калькуляторы помогают понять финансовую математику; каждый результат сверяй со своей таблицей в Excel.">
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'trainer', label: '📗 Тренажёр формул' }, { id: 'calc', label: '🧮 Финансовые калькуляторы' }]} />
      {tab === 'trainer' ? <Trainer /> : (
        <div className="space-y-5">
          <LoanCalc />
          <InstallmentCalc />
          <NpvCalc />
          <UnitCalc />
          <AbCalc />
        </div>
      )}
    </Page>
  );
}
