import { useEffect, useState } from 'react';
import { PY_LEVELS, PY_TASKS } from '../data/pyTasks';
import { useStore, setState } from '../lib/store';
import { getPy, runPython, type PyRun } from '../lib/pyEngine';
import { Badge, Button, Card, Page, Progress } from '../components/ui';

const FREE_STARTER = `# Свободный режим: доступен DataFrame orders (600 заказов)
print(orders.head())
print(orders.groupby("city")["amount"].sum())
`;

export default function PyLab() {
  const solved = useStore((s) => s.py);
  const [id, setId] = useState('py1');
  const task = PY_TASKS.find((t) => t.id === id);
  const [code, setCode] = useState<Record<string, string>>({});
  const src = code[id] ?? solved[id] ?? (task ? task.starter : FREE_STARTER);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [run, setRun] = useState<PyRun | null>(null);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    setStatus('loading');
    getPy().then(() => setStatus('ready')).catch(() => setStatus('error'));
  }, []);
  useEffect(() => { setRun(null); setHint(false); }, [id]);

  async function exec(check: boolean) {
    setBusy(true);
    try {
      const r = await runPython(src, check && task ? task.check : undefined);
      setRun(r);
      if (check && task && r.ok && !r.error) setState((s) => ({ ...s, py: { ...s.py, [task.id]: src } }));
    } finally {
      setBusy(false);
    }
  }

  const solvedCount = Object.keys(solved).length;
  return (
    <Page title="Python-песочница" subtitle="Python 3 + pandas + numpy прямо в браузере (Pyodide). В каждой задаче уже есть DataFrame orders; ответ записывайте в переменную result. Ctrl+Enter — запустить.">
      <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
        <Card className="h-fit p-3">
          <div className="px-2 pb-2">
            <div className="flex justify-between text-sm font-bold"><span>Решено</span><span>{solvedCount}/{PY_TASKS.length}</span></div>
            <Progress value={(solvedCount / PY_TASKS.length) * 100} className="mt-1" />
          </div>
          <button onClick={() => setId('free')} className={`mb-2 w-full rounded-lg px-2 py-1.5 text-left text-sm font-bold ${id === 'free' ? 'bg-ink text-white' : 'hover:bg-slate-100'}`}>✍️ Свободный режим</button>
          {PY_LEVELS.map((lv) => (
            <div key={lv} className="mb-2">
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-widest text-slate-500">{lv}</div>
              {PY_TASKS.filter((t) => t.level === lv).map((t) => (
                <button key={t.id} onClick={() => setId(t.id)} className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm ${id === t.id ? 'bg-ink text-white' : 'hover:bg-slate-100'}`}>
                  <span className="w-4">{solved[t.id] ? '✅' : '○'}</span><span className="font-semibold">{t.title}</span>
                </button>
              ))}
            </div>
          ))}
        </Card>
        <div className="min-w-0 space-y-4">
          {task ? (
            <Card>
              <div className="flex gap-2"><Badge tone="violet">{task.level}</Badge>{solved[id] && <Badge tone="green">решено</Badge>}</div>
              <h2 className="mt-2 text-xl font-extrabold">{task.title}</h2>
              <p className="mt-1 text-[15px]" dangerouslySetInnerHTML={{ __html: task.prompt.replace(/`([^`]+)`/g, '<code class="rounded bg-[#ece8dc] px-1 font-mono text-[0.9em]">$1</code>') }} />
              <button onClick={() => setHint((v) => !v)} className="mt-2 text-sm font-semibold text-emerald-700 hover:underline">💡 {hint ? 'Скрыть' : 'Подсказка'}</button>
              {hint && <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2 font-mono text-sm">{task.hint}</div>}
            </Card>
          ) : (
            <Card><h2 className="text-xl font-extrabold">Свободный режим</h2><p className="mt-1 text-[15px] text-slate-600">Экспериментируйте с pandas. Столбцы orders: order_id, customer_id, city, category, order_date, amount, status.</p></Card>
          )}
          <Card className="p-0">
            <textarea
              value={src}
              onChange={(e) => setCode((c) => ({ ...c, [id]: e.target.value }))}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); exec(!!task); }
                if (e.key === 'Tab') {
                  e.preventDefault();
                  const t = e.currentTarget; const st = t.selectionStart;
                  const v = t.value.slice(0, st) + '    ' + t.value.slice(t.selectionEnd);
                  setCode((c) => ({ ...c, [id]: v }));
                  requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = st + 4; });
                }
              }}
              spellCheck={false}
              rows={12}
              className="code block w-full resize-y rounded-t-2xl bg-ink p-4 text-[14px] leading-relaxed text-sky-100 outline-none"
            />
            <div className="flex flex-wrap items-center gap-2 p-3">
              <Button variant="ghost" onClick={() => exec(false)} disabled={busy || status !== 'ready'}>▶ Запустить</Button>
              {task && <Button onClick={() => exec(true)} disabled={busy || status !== 'ready'}>✓ Проверить</Button>}
              {task && <Button variant="ghost" onClick={() => setCode((c) => ({ ...c, [id]: task.starter }))}>↺ Сбросить код</Button>}
              <span className="ml-auto text-xs text-slate-500">
                {status === 'loading' && '⏳ Загружаю Python и pandas (первый раз ~20–40 сек)…'}
                {status === 'ready' && (busy ? '⏳ Выполняю…' : '🟢 Python готов')}
                {status === 'error' && '🔴 Не удалось загрузить Python (нужен интернет) — обновите страницу'}
              </span>
            </div>
          </Card>
          {run && (
            <div className="space-y-3">
              {task && !run.error && (
                <div className={`rounded-xl px-4 py-3 text-[15px] font-semibold ${run.ok ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>
                  {run.ok ? 'Верно! Задача засчитана ✅' : `Пока не так: ${run.checkError}`}
                </div>
              )}
              {run.error && <pre className="overflow-x-auto rounded-xl bg-rose-50 p-4 font-mono text-[13px] text-rose-900">{run.error}</pre>}
              {(run.output || run.result) && (
                <pre className="max-h-96 overflow-auto rounded-xl border border-line bg-white p-4 font-mono text-[13px] scrollbar-thin">
                  {run.output}
                  {run.result !== undefined && `${run.output ? '\n' : ''}result = ${run.result}`}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
