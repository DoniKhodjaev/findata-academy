import { useEffect, useMemo, useRef, useState } from 'react';
import { SQL_TASKS } from '../data/sqlTasks';
import { QUIZZES } from '../data/quizzes';
import { useStore, setState, today, uid } from '../lib/store';
import { getDb, runQuery, compareResults } from '../lib/sqlEngine';
import { Badge, Button, Card, Page, Tabs } from '../components/ui';
import { Mascot, MascotSay } from '../components/Mascot';

type Mode = 'sql' | 'case' | 'blitz';

const CASES = [
  {
    id: 'gmv-drop',
    title: 'GMV упал на 15% за неделю',
    prompt: 'Вы аналитик маркетплейса. В понедельник утром руководитель пишет: «GMV за прошлую неделю упал на 15% к позапрошлой. Что случилось?» У вас 10 минут, чтобы изложить план разбора.',
    model: [
      'Уточнить: по сравнению с чем (неделя к неделе, год к году), везде или в сегменте, резко (день) или постепенно.',
      'Проверить данные: не сломался ли трекинг или ETL, не изменилось ли определение GMV, не было ли переноса заказов.',
      'Декомпозиция: GMV = покупатели × частота × средний чек; срезы — города, категории, платформы (iOS/Android/web), каналы, новые/старые клиенты, крупные продавцы.',
      'Гипотезы: внешние (праздник, погода, акция конкурента, курс) и внутренние (релиз, сбой оплаты, закончился промо-бюджет, ушёл крупный продавец, проблемы доставки).',
      'Действие: проверить гипотезы от самой вероятной и дешёвой, оценить потерю в деньгах, дать рекомендацию и срок.',
    ],
  },
  {
    id: 'approval-risk',
    title: 'Одобрения выросли — через 3 месяца выросла просрочка',
    prompt: 'В рассрочке подняли approval rate с 55% до 65%. Через 3 месяца доля DPD > 30 выросла с 6% до 9%. Риск-директор спрашивает: это из-за новых одобрений или портфель ухудшился в целом?',
    model: [
      'Уточнить: как изменился порог скоринга, какие сегменты/каналы получили больше одобрений, когда изменение вступило в силу.',
      'Разделить портфель: винтажи до и после изменения; внутри новых винтажей — заявки, которые одобрили бы и по старому порогу, против «новых» одобрений.',
      'Сравнить винтажные кривые на одинаковом MOB, а не общий портфель (иначе смешиваем возраст кредитов).',
      'Проверить внешние факторы: сезонность, ставка ЦБ, курс, изменения в коллекшне (roll rates).',
      'Вывод в деньгах: дополнительная маржа от новых одобрений против ожидаемых потерь (PD × LGD × EAD); рекомендация по порогу.',
    ],
  },
  {
    id: 'free-delivery',
    title: 'Оценить эффект бесплатной доставки',
    prompt: 'Маркетинг предлагает сделать бесплатную доставку для заказов от 150 тыс. сум. Как вы оцените, стоит ли это делать?',
    model: [
      'Цель и метрики: GMV, число заказов, средний чек, contribution margin на заказ; guardrail — доля возвратов, маржа.',
      'Экономика до теста: доля заказов около порога, сколько «дотянут» чек, стоимость доставки, которую берём на себя.',
      'Дизайн A/B-теста: рандомизация по пользователям, MDE, размер выборки, длительность ≥ 2 недели, SRM-проверка.',
      'Риски: каннибализация (и так заказали бы), эффект новизны, сетевые эффекты для курьеров.',
      'Решение по деньгам: прирост CM в месяц против затрат; раскатка по сегментам, если эффект неоднородный.',
    ],
  },
  {
    id: 'cfo-metrics',
    title: 'Пять метрик для дашборда CFO',
    prompt: 'CFO маркетплейса просит дашборд на одну страницу. Какие 5 метрик вы вынесете и почему? Как будет устроен экран?',
    model: [
      'Выручка и take rate (не только GMV) — то, что реально зарабатывает компания.',
      'Contribution margin на заказ и в сумме — зарабатываем ли на каждом заказе.',
      'CAC и LTV/CAC или payback — эффективность роста.',
      'EBITDA и cash burn / runway — сколько денег сжигаем и на сколько хватит.',
      'Структура экрана: KPI сверху с план-фактом и YoY, тренд под ними, разрез по бизнесам/категориям, фильтры по периоду.',
    ],
  },
  {
    id: 'pnl-variance',
    title: 'Выручка ниже плана на 8%',
    prompt: 'На закрытии месяца выручка маркетплейса на 8% ниже бюджета. Финансовый директор просит объяснить отклонение на встрече через час.',
    model: [
      'Разложить выручку на драйверы: GMV × take rate (+ реклама, логистика).',
      'Факторный анализ: эффект объёма = ΔGMV × плановый take rate; эффект ставки = фактический GMV × Δtake rate; проверить, что сумма = общее отклонение.',
      'Углубиться в главный фактор по категориям/продавцам: где отклонение сосредоточено.',
      'Отделить разовые эффекты (праздник, сбой, перенос) от трендовых.',
      'Подготовить waterfall «план → факторы → факт» и прогноз до конца квартала.',
    ],
  },
];

function useTimer(seconds: number, running: boolean) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => setLeft(seconds), [seconds]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);
  return left;
}

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function Timer({ left, total }: { left: number; total: number }) {
  const danger = left < total * 0.2;
  return (
    <div className={`rounded-xl px-4 py-2 font-mono text-2xl font-extrabold tabular-nums ${danger ? 'bg-rose-100 text-rose-700' : 'bg-ink text-white'}`}>
      ⏱ {mmss(left)}
    </div>
  );
}

function saveSession(mode: string, score: number, total: number, minutes: number) {
  setState((s) => ({ ...s, interviews: [{ id: uid(), date: today(), mode, score, total, minutes }, ...(s.interviews ?? [])].slice(0, 50) }));
}

function SqlRound({ onExit }: { onExit: () => void }) {
  const tasks = useMemo(() => {
    const pool = SQL_TASKS.filter((t) => ['JOIN и CTE', 'Окна', 'Паттерны', 'Финансы и риск'].includes(t.level));
    return [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
  }, []);
  const TOTAL = 20 * 60;
  const [i, setI] = useState(0);
  const [code, setCode] = useState<string[]>(tasks.map(() => 'SELECT '));
  const [solved, setSolved] = useState<boolean[]>(tasks.map(() => false));
  const [msg, setMsg] = useState('');
  const [finished, setFinished] = useState(false);
  const left = useTimer(TOTAL, !finished);
  const [ready, setReady] = useState(false);
  useEffect(() => { getDb().then(() => setReady(true)); }, []);
  useEffect(() => { if (left === 0 && !finished) finish(); }); // eslint-disable-line

  function finish() {
    setFinished(true);
    saveSession('SQL live', solved.filter(Boolean).length, tasks.length, Math.round((TOTAL - left) / 60));
  }
  async function check() {
    try {
      const r = await runQuery(code[i]);
      const e = await runQuery(tasks[i].solution);
      const c = compareResults(r, e, !!tasks[i].ordered);
      if (c.ok) {
        setSolved((s) => s.map((x, k) => (k === i ? true : x)));
        setMsg('✓ Верно!');
      } else setMsg('✗ ' + c.reason);
    } catch (e) {
      setMsg('Ошибка: ' + (e as Error).message);
    }
  }

  if (finished) {
    const n = solved.filter(Boolean).length;
    return (
      <Card className="mx-auto max-w-xl p-8 text-center">
        <MascotSay pose={n === 3 ? 'celebrate' : n > 0 ? 'cheer' : 'oops'} size={96}>
          <b>{n} из 3 задач</b> за {mmss(TOTAL - left)}. {n === 3 ? 'Уровень собеседования!' : 'Разбери решения в SQL-песочнице и попробуй ещё раз.'}
        </MascotSay>
        <ul className="mt-4 space-y-1 text-left text-sm">{tasks.map((t, k) => <li key={t.id}>{solved[k] ? '✅' : '❌'} {t.title}</li>)}</ul>
        <Button className="mt-5" onClick={onExit}>Готово</Button>
      </Card>
    );
  }
  const t = tasks[i];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Timer left={left} total={TOTAL} />
        {tasks.map((x, k) => (
          <button key={x.id} onClick={() => { setI(k); setMsg(''); }} className={`rounded-lg px-3 py-2 text-sm font-bold ${k === i ? 'bg-ink text-white' : 'border border-line bg-white'}`}>
            {solved[k] ? '✅' : `${k + 1}`} {x.title}
          </button>
        ))}
        <Button variant="ghost" className="ml-auto" onClick={finish}>Завершить</Button>
      </div>
      <Card>
        <Badge tone="sky">{t.level}</Badge>
        <p className="mt-2 text-[15px]" dangerouslySetInnerHTML={{ __html: t.prompt.replace(/`([^`]+)`/g, '<code class="rounded bg-[#ece8dc] px-1 font-mono text-[0.9em]">$1</code>') }} />
        <p className="mt-1 text-xs text-slate-500">Подсказок и решений нет — как на настоящем собеседовании. Таблицы: customers, sellers, products, orders, order_items, loans, budget.</p>
      </Card>
      <textarea value={code[i]} onChange={(e) => setCode((c) => c.map((x, k) => (k === i ? e.target.value : x)))} onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); void check(); } }} rows={10} spellCheck={false} className="code block w-full rounded-2xl bg-ink p-4 text-[14px] text-emerald-100 outline-none" />
      <div className="flex items-center gap-3">
        <Button onClick={() => void check()} disabled={!ready}>{ready ? '✓ Проверить (Ctrl+Enter)' : '⏳ Загружаю базу…'}</Button>
        {msg && <span className={`font-semibold ${msg.startsWith('✓') ? 'text-emerald-700' : 'text-rose-700'}`}>{msg}</span>}
      </div>
    </div>
  );
}

function CaseRound({ onExit }: { onExit: () => void }) {
  const [c] = useState(() => CASES[Math.floor(Math.random() * CASES.length)]);
  const TOTAL = 10 * 60;
  const [phase, setPhase] = useState<'answer' | 'review'>('answer');
  const left = useTimer(TOTAL, phase === 'answer');
  const [text, setText] = useState('');
  const [marks, setMarks] = useState<boolean[]>(c.model.map(() => false));
  useEffect(() => { if (left === 0) setPhase('review'); }, [left]);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3"><Timer left={left} total={TOTAL} /><h2 className="text-xl font-extrabold">{c.title}</h2></div>
      <Card><p className="text-[15px]">{c.prompt}</p></Card>
      {phase === 'answer' ? (
        <>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={12} placeholder={'1. Уточнения…\n2. Проверка данных…\n3. Декомпозиция…\n4. Гипотезы…\n5. Вывод и действие…'} className="w-full rounded-2xl border border-line p-4 text-[15px] outline-none focus:border-mint" />
          <Button onClick={() => setPhase('review')}>Сдать ответ и открыть эталон</Button>
        </>
      ) : (
        <Card>
          <h3 className="font-extrabold">Эталон: отметь, что ты упомянул</h3>
          <div className="mt-2 space-y-2">
            {c.model.map((m, k) => (
              <label key={k} className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-slate-50">
                <input type="checkbox" checked={marks[k]} onChange={() => setMarks((x) => x.map((v, j) => (j === k ? !v : v)))} className="mt-1 h-4 w-4 accent-emerald-600" />
                <span className="text-[15px]">{m}</span>
              </label>
            ))}
          </div>
          {text && <details className="mt-3"><summary className="cursor-pointer text-sm font-semibold text-emerald-700">Твой ответ</summary><pre className="mt-2 whitespace-pre-wrap text-sm">{text}</pre></details>}
          <Button className="mt-4" onClick={() => { saveSession('Кейс: ' + c.title, marks.filter(Boolean).length, c.model.length, Math.round((TOTAL - left) / 60)); onExit(); }}>Сохранить результат ({marks.filter(Boolean).length}/{c.model.length})</Button>
        </Card>
      )}
    </div>
  );
}

function BlitzRound({ onExit }: { onExit: () => void }) {
  const qs = useMemo(() => QUIZZES.flatMap((q) => q.questions.map((x) => ({ ...x, topic: q.title }))).sort(() => Math.random() - 0.5).slice(0, 12), []);
  const PER = 30;
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [left, setLeft] = useState(PER);
  const started = useRef(Date.now());
  useEffect(() => {
    if (done || picked !== null) return;
    const t = setInterval(() => setLeft((x) => {
      if (x <= 1) { setPicked(-1); return 0; }
      return x - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [i, picked, done]);
  const q = qs[i];
  function next() {
    const s = score + (picked === q.answer ? 1 : 0);
    setScore(s);
    if (i + 1 >= qs.length) {
      setDone(true);
      saveSession('Блиц', s, qs.length, Math.round((Date.now() - started.current) / 60000));
    } else { setI(i + 1); setPicked(null); setLeft(PER); }
  }
  if (done) {
    return (
      <Card className="mx-auto max-w-xl p-8 text-center">
        <MascotSay pose={score >= 10 ? 'celebrate' : 'cheer'} size={96}><b>{score} из {qs.length}</b>. {score >= 10 ? 'Отличная скорость мышления!' : 'Повтори темы, где ошибся, — и снова в блиц.'}</MascotSay>
        <Button className="mt-5" onClick={onExit}>Готово</Button>
      </Card>
    );
  }
  return (
    <Card className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <Badge tone="violet">{q.topic}</Badge>
        <span className="text-sm text-slate-500">{i + 1} / {qs.length}</span>
        <span className={`font-mono text-xl font-extrabold ${left <= 5 ? 'text-rose-600' : ''}`}>{left}s</span>
      </div>
      <div className="mt-2 h-1.5 rounded bg-slate-100"><div className="h-full rounded bg-mint transition-all" style={{ width: `${(left / PER) * 100}%` }} /></div>
      <h2 className="mt-4 text-lg font-extrabold">{q.q}</h2>
      <div className="mt-3 space-y-2">
        {q.options.map((o, k) => (
          <button key={k} disabled={picked !== null} onClick={() => setPicked(k)} className={`block w-full rounded-xl border px-4 py-3 text-left text-[15px] ${picked === null ? 'border-line hover:border-slate-400' : k === q.answer ? 'border-emerald-500 bg-emerald-50' : k === picked ? 'border-rose-400 bg-rose-50' : 'border-line opacity-60'}`}>{o}</button>
        ))}
      </div>
      {picked !== null && (
        <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
          <b>{picked === q.answer ? '✅ Верно' : picked === -1 ? '⏰ Время вышло' : '❌ Неверно'}</b> — {q.why}
          <div><Button className="mt-2" onClick={next}>Дальше →</Button></div>
        </div>
      )}
    </Card>
  );
}

export default function Interview() {
  const history = useStore((s) => s.interviews ?? []);
  const [mode, setMode] = useState<Mode>('sql');
  const [running, setRunning] = useState(false);
  const desc: Record<Mode, { title: string; text: string; time: string }> = {
    sql: { title: 'SQL live-coding', text: '3 случайные задачи уровня собеседования (JOIN, окна, когорты, риск) без подсказок. Настоящий PostgreSQL в браузере.', time: '20 минут' },
    case: { title: 'Кейс-интервью', text: 'Бизнес-кейс как на финальном этапе: «GMV упал», «выросла просрочка», «план-факт». Пишешь план разбора, затем сверяешься с эталоном.', time: '10 минут' },
    blitz: { title: 'Блиц по теории', text: '12 случайных вопросов из всех модулей — статистика, финансы, SQL, DAX, метрики. 30 секунд на вопрос.', time: '≈ 6 минут' },
  };
  if (running) {
    const exit = () => setRunning(false);
    return (
      <Page title={`🎯 ${desc[mode].title}`}>
        {mode === 'sql' ? <SqlRound onExit={exit} /> : mode === 'case' ? <CaseRound onExit={exit} /> : <BlitzRound onExit={exit} />}
      </Page>
    );
  }
  return (
    <Page title="Тренажёр собеседования" subtitle="Тренируйся в условиях, близких к реальным: таймер, без подсказок, случайные задачи. Каждый раунд сохраняется в историю." actions={<Mascot pose="think" size={92} className="hidden md:block" />}>
      <Tabs value={mode} onChange={setMode} tabs={[{ id: 'sql', label: '🗄️ SQL live' }, { id: 'case', label: '💼 Кейс' }, { id: 'blitz', label: '⚡ Блиц' }]} />
      <Card className="max-w-2xl">
        <h2 className="text-xl font-extrabold">{desc[mode].title}</h2>
        <p className="mt-1 text-[15px] text-slate-700">{desc[mode].text}</p>
        <div className="mt-2 text-sm text-slate-500">⏱ {desc[mode].time}</div>
        <Button className="mt-4" onClick={() => setRunning(true)}>Начать раунд</Button>
      </Card>
      <h2 className="mb-2 mt-8 text-lg font-extrabold">История раундов</h2>
      {history.length === 0 ? (
        <p className="text-slate-500">Пока пусто. Цель на недели 19–20: минимум 2 раунда в день.</p>
      ) : (
        <Card className="p-0">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-slate-500"><th className="px-4 py-2">Дата</th><th>Режим</th><th>Результат</th><th>Время</th></tr></thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id} className="border-t border-line">
                  <td className="px-4 py-2 font-mono">{h.date}</td><td>{h.mode}</td>
                  <td className="font-bold">{h.score}/{h.total}</td><td>{h.minutes} мин</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </Page>
  );
}
