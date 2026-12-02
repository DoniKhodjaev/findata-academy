import { useEffect, useMemo, useState } from 'react';
import { SQL_LEVELS, SQL_TASKS, SCHEMA } from '../data/sqlTasks';
import { useStore, setState } from '../lib/store';
import { getDb, runQuery, compareResults, display, type QueryResult } from '../lib/sqlEngine';
import { Badge, Button, Card, Page, Progress } from '../components/ui';

function ResultTable({ r }: { r: QueryResult }) {
  const rows = r.rows.slice(0, 200);
  return (
    <div className="max-h-[420px] overflow-auto rounded-xl border border-line scrollbar-thin">
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-0 bg-[#efebe1]">
          <tr>{r.fields.map((f, i) => <th key={i} className="border-b border-line px-3 py-2 text-left font-bold">{f}</th>)}</tr>
        </thead>
        <tbody className="font-mono text-[13px]">
          {rows.map((row, i) => (
            <tr key={i} className="odd:bg-white even:bg-slate-50/60">
              {row.map((v, j) => <td key={j} className={`whitespace-nowrap border-b border-line/60 px-3 py-1.5 ${v === null ? 'text-slate-400' : ''}`}>{display(v)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="bg-white px-3 py-1.5 text-xs text-slate-500">
        Строк: {r.rows.length}{r.rows.length > 200 ? ' (показаны первые 200)' : ''}
      </div>
    </div>
  );
}

export default function SqlLab() {
  const solved = useStore((s) => s.sql);
  const [taskId, setTaskId] = useState<string>('b1');
  const task = SQL_TASKS.find((t) => t.id === taskId);
  const [code, setCode] = useState<Record<string, string>>({});
  const query = code[taskId] ?? solved[taskId] ?? (taskId === 'free' ? 'SELECT *\nFROM orders\nLIMIT 10;' : '-- Напишите запрос\nSELECT ');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [result, setResult] = useState<QueryResult | null>(null);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'err' | 'info'; text: string } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [showSchema, setShowSchema] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getDb().then(() => setStatus('ready')).catch(() => setStatus('error'));
  }, []);
  useEffect(() => {
    setResult(null);
    setMsg(null);
    setShowHint(false);
    setShowSolution(false);
  }, [taskId]);

  const solvedCount = Object.keys(solved).filter((k) => SQL_TASKS.some((t) => t.id === k)).length;
  const grouped = useMemo(() => SQL_LEVELS.map((lv) => ({ lv, tasks: SQL_TASKS.filter((t) => t.level === lv) })), []);

  async function run(check: boolean) {
    setBusy(true);
    setMsg(null);
    try {
      const r = await runQuery(query);
      setResult(r);
      if (check && task) {
        const exp = await runQuery(task.solution);
        const cmp = compareResults(r, exp, !!task.ordered);
        if (cmp.ok) {
          setState((s) => ({ ...s, sql: { ...s.sql, [task.id]: query } }));
          setMsg({ tone: 'ok', text: 'Верно! Задача засчитана ✅' });
        } else setMsg({ tone: 'err', text: cmp.reason ?? 'Не совпадает с эталоном.' });
      }
    } catch (e) {
      setResult(null);
      setMsg({ tone: 'err', text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page title="SQL-песочница" subtitle="Настоящий PostgreSQL прямо в браузере (PGlite). База маркетплейса с рассрочкой: заказы, товары, продавцы, кредиты, бюджет. Ctrl+Enter — выполнить.">
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit p-3 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto scrollbar-thin">
          <div className="px-2 pb-2">
            <div className="flex items-center justify-between text-sm font-bold"><span>Решено</span><span className="tabular-nums">{solvedCount}/{SQL_TASKS.length}</span></div>
            <Progress value={(solvedCount / SQL_TASKS.length) * 100} className="mt-1" />
          </div>
          <button onClick={() => setTaskId('free')} className={`mb-2 w-full rounded-lg px-2 py-1.5 text-left text-sm font-bold ${taskId === 'free' ? 'bg-ink text-white' : 'hover:bg-slate-100'}`}>✍️ Свободный режим</button>
          {grouped.map(({ lv, tasks }) => (
            <div key={lv} className="mb-2">
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-widest text-slate-500">{lv}</div>
              {tasks.map((t) => (
                <button key={t.id} onClick={() => setTaskId(t.id)} className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm ${taskId === t.id ? 'bg-ink text-white' : 'hover:bg-slate-100'}`}>
                  <span className="w-4">{solved[t.id] ? '✅' : '○'}</span>
                  <span className="font-semibold">{t.title}</span>
                </button>
              ))}
            </div>
          ))}
        </Card>

        <div className="min-w-0 space-y-4">
          {task ? (
            <Card>
              <div className="flex flex-wrap items-center gap-2"><Badge tone="sky">{task.level}</Badge>{solved[task.id] && <Badge tone="green">решено</Badge>}</div>
              <h2 className="mt-2 text-xl font-extrabold">{task.title}</h2>
              <p className="mt-1 text-[15px] leading-relaxed" dangerouslySetInnerHTML={{ __html: task.prompt.replace(/`([^`]+)`/g, '<code class="rounded bg-[#ece8dc] px-1 font-mono text-[0.9em]">$1</code>') }} />
              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <button onClick={() => setShowHint((v) => !v)} className="font-semibold text-emerald-700 hover:underline">💡 {showHint ? 'Скрыть подсказку' : 'Подсказка'}</button>
                <button onClick={() => setShowSolution((v) => !v)} className="font-semibold text-slate-500 hover:underline">👀 {showSolution ? 'Скрыть решение' : 'Показать решение'}</button>
              </div>
              {showHint && <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm">{task.hint}</div>}
              {showSolution && <pre className="mt-2 overflow-x-auto rounded-lg bg-ink p-3 font-mono text-[13px] text-slate-100">{task.solution}</pre>}
            </Card>
          ) : (
            <Card><h2 className="text-xl font-extrabold">Свободный режим</h2><p className="mt-1 text-[15px] text-slate-600">Пишите любые запросы к учебной базе. Изменения (INSERT, UPDATE, CREATE) откатываются после каждого запуска.</p></Card>
          )}

          <Card className="p-0">
            <textarea
              value={query}
              onChange={(e) => setCode((c) => ({ ...c, [taskId]: e.target.value }))}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(!!task); }
                if (e.key === 'Tab') {
                  e.preventDefault();
                  const t = e.currentTarget; const st = t.selectionStart;
                  const v = t.value.slice(0, st) + '  ' + t.value.slice(t.selectionEnd);
                  setCode((c) => ({ ...c, [taskId]: v }));
                  requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = st + 2; });
                }
              }}
              spellCheck={false}
              rows={10}
              className="code block w-full resize-y rounded-t-2xl bg-ink p-4 text-[14px] leading-relaxed text-emerald-100 outline-none"
            />
            <div className="flex flex-wrap items-center gap-2 p-3">
              <Button variant="ghost" onClick={() => run(false)} disabled={busy || status !== 'ready'}>▶ Выполнить</Button>
              {task && <Button onClick={() => run(true)} disabled={busy || status !== 'ready'}>✓ Проверить</Button>}
              <span className="ml-auto text-xs text-slate-500">
                {status === 'loading' && '⏳ Загружаю PostgreSQL и генерирую базу…'}
                {status === 'ready' && '🟢 PostgreSQL готов'}
                {status === 'error' && '🔴 Не удалось загрузить базу — обновите страницу'}
              </span>
            </div>
          </Card>

          {msg && (
            <div className={`rounded-xl px-4 py-3 text-[15px] font-semibold ${msg.tone === 'ok' ? 'bg-emerald-100 text-emerald-900' : msg.tone === 'err' ? 'bg-rose-100 text-rose-900' : 'bg-slate-100'}`}>{msg.text}</div>
          )}
          {result && <ResultTable r={result} />}

          <Card>
            <button onClick={() => setShowSchema((v) => !v)} className="flex w-full items-center justify-between text-left text-lg font-extrabold">
              Схема базы <span className="text-sm text-slate-500">{showSchema ? 'свернуть' : 'развернуть'}</span>
            </button>
            {showSchema && (
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {SCHEMA.map((t) => (
                  <div key={t.table} className="rounded-xl border border-line p-3">
                    <div className="font-mono text-sm font-bold">{t.table}</div>
                    <div className="mb-1 text-xs text-slate-500">{t.desc}</div>
                    <ul className="space-y-0.5 text-[13px]">
                      {t.cols.map(([c, d]) => <li key={c}><span className="font-mono font-semibold">{c}</span> <span className="text-slate-500">— {d}</span></li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </Page>
  );
}
