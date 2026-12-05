import { useEffect, useRef, useState } from 'react';
import { celebrate, celebrateOnce } from '../lib/confetti';
import { Link, useParams } from 'react-router-dom';
import { LABS, PRACTICE_ANSWERS, CLEAN_EXPECT, PNL_EXPECT, LOAN_EXPECT, fileUrl, type Lab, type PracticeQuestion } from '../data/practice';
import { useStore, setState, today, type State } from '../lib/store';
import { isCorrect } from '../lib/answers';
import { checkCleanSales, checkDeck, checkPnl, checkLoan, checkDag, readTable, type CheckItem, type DeckReport } from '../lib/fileCheck';
import { Mascot, MascotSay } from '../components/Mascot';
import { Badge, Button, Card, Page, Progress, Md } from '../components/ui';

const MODULE_LABEL: Record<Lab['module'], { title: string; icon: string }> = {
  excel: { title: 'Excel', icon: '📗' },
  sql: { title: 'SQL', icon: '🗄️' },
  powerbi: { title: 'Power BI', icon: '📊' },
  python: { title: 'Python', icon: '🐍' },
  stats: { title: 'Статистика', icon: '📐' },
  present: { title: 'Презентации', icon: '🎤' },
  cases: { title: 'Бизнес-кейс', icon: '💼' },
};

export function labStatus(s: State, lab: Lab) {
  const ans = PRACTICE_ANSWERS[lab.id] ?? {};
  const correct = lab.questions.filter((q) => isCorrect(q, ans[q.id], s.practice?.[`${lab.id}:${q.id}`]) === true).length;
  const uploadOk = lab.upload ? !!s.uploads?.[lab.id]?.ok : true;
  const total = lab.questions.length + (lab.upload ? 1 : 0);
  const got = correct + (lab.upload && uploadOk ? 1 : 0);
  return { correct, uploadOk, total, got, done: got === total };
}

export function PracticeList() {
  const s = useStore((x) => x);
  const done = LABS.filter((l) => labStatus(s, l).done).length;
  return (
    <Page
      actions={<Mascot pose="teach" size={88} className="hidden md:block" />}
      title="Практикумы на реальных файлах"
      subtitle="Скачай файл, выполни задание в Excel, PostgreSQL, Power BI, Python или PowerPoint — и введи ответы или загрузи результат. Платформа проверит каждый пункт."
    >
      <div className="mb-5 flex items-center gap-3">
        <Progress value={(done / LABS.length) * 100} />
        <span className="shrink-0 text-sm font-bold tabular-nums">{done}/{LABS.length} выполнено</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {LABS.map((lab) => {
          const st = labStatus(s, lab);
          const m = MODULE_LABEL[lab.module];
          return (
            <Link key={lab.id} to={`/practice/${lab.id}`}>
              <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="sky">{m.icon} {m.title}</Badge>
                  <Badge tone={lab.level === 'Базовый' ? 'green' : lab.level === 'Средний' ? 'amber' : 'rose'}>{lab.level}</Badge>
                  <span className="text-xs text-slate-500">Неделя {lab.week} · ~{lab.minutes} мин</span>
                  {st.done && <Badge tone="green">✓ выполнено</Badge>}
                </div>
                <h2 className="mt-2 text-lg font-extrabold">{lab.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{lab.story}</p>
                <div className="mt-3 flex items-center gap-2">
                  <Progress value={(st.got / st.total) * 100} />
                  <span className="shrink-0 text-xs font-bold tabular-nums">{st.got}/{st.total}</span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </Page>
  );
}

function Question({ lab, q, n }: { lab: Lab; q: PracticeQuestion; n: number }) {
  const key = `${lab.id}:${q.id}`;
  const saved = useStore((s) => s.practice?.[key] ?? '');
  const [draft, setDraft] = useState(saved);
  const [hint, setHint] = useState(false);
  const expected = PRACTICE_ANSWERS[lab.id]?.[q.id];
  const result = isCorrect(q, expected, saved);
  const submit = (v = draft) => setState((s) => ({ ...s, practice: { ...(s.practice ?? {}), [key]: v } }));

  return (
    <div className={`rounded-xl border p-4 ${result === true ? 'border-emerald-300 bg-emerald-50/60' : result === false ? 'border-rose-200 bg-rose-50/50' : 'border-line bg-white'}`}>
      <div className="flex items-start gap-2">
        <span className="mt-0.5 text-sm font-bold text-slate-400">{n}.</span>
        <div className="flex-1">
          <div className="font-semibold">{q.q}</div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {q.type === 'choice' ? (
              <select
                value={saved}
                onChange={(e) => { setDraft(e.target.value); submit(e.target.value); }}
                className="rounded-lg border border-line bg-white px-3 py-2 text-[15px]"
              >
                <option value="">— выберите —</option>
                {q.options!.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <>
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submit()}
                  placeholder={q.type === 'number' ? 'Число, например 1 234 567' : 'Ответ'}
                  className="code w-64 rounded-lg border border-line bg-white px-3 py-2 text-[15px] outline-none focus:border-mint"
                />
                {q.unit && <span className="text-sm text-slate-500">{q.unit}</span>}
                <Button variant="dark" onClick={() => submit()}>Проверить</Button>
              </>
            )}
            {result === true && <span className="animate-pop font-bold text-emerald-700">✓ Верно</span>}
            {result === false && <span className="sr-only">неверно</span>}
            {result === false && <span className="animate-wiggle inline-block font-bold text-rose-700">✗ Пока неверно</span>}
            <button onClick={() => setHint((h) => !h)} className="text-sm font-semibold text-emerald-700 hover:underline">💡 Подсказка</button>
          </div>
          {hint && <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm"><Md>{q.hint}</Md></div>}
        </div>
      </div>
    </div>
  );
}

function CheckList({ items }: { items: CheckItem[] }) {
  return (
    <ul className="mt-3 space-y-1.5">
      {items.map((it, i) => (
        <li key={i} className={`rounded-lg px-3 py-2 text-[15px] ${it.ok ? 'bg-emerald-50' : 'bg-rose-50'}`}>
          <span className="font-semibold">{it.ok ? '✅' : '❌'} {it.label}</span>
          {it.detail && <div className="pl-7 text-sm text-slate-600">{it.detail}</div>}
        </li>
      ))}
    </ul>
  );
}

function Upload({ lab }: { lab: Lab }) {
  const up = lab.upload!;
  const saved = useStore((s) => s.uploads?.[lab.id]);
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<CheckItem[] | null>(null);
  const [deck, setDeck] = useState<DeckReport | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function handle(file: File) {
    setErr('');
    setBusy(true);
    try {
      let res: CheckItem[];
      setDeck(null);
      if (up.kind === 'clean-sales') {
        res = checkCleanSales(await readTable(file), CLEAN_EXPECT, /\.csv$/i.test(file.name));
      } else if (up.kind === 'pnl') {
        res = await checkPnl(file, PNL_EXPECT);
      } else if (up.kind === 'loan') {
        res = await checkLoan(file, LOAN_EXPECT);
      } else if (up.kind === 'dag') {
        res = await checkDag(file);
      } else {
        const rep = await checkDeck(file);
        setDeck(rep);
        res = rep.items;
      }
      setItems(res);
      const passed = res.filter((x) => x.ok).length;
      if (passed === res.length) celebrate();
      setState((s) => ({ ...s, uploads: { ...(s.uploads ?? {}), [lab.id]: { ok: passed === res.length, passed, total: res.length, date: today() } } }));
    } catch (e) {
      setErr(`Не удалось прочитать файл: ${(e as Error).message}. Проверьте, что это ${up.accept}.`);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <Card>
      <h3 className="text-lg font-extrabold">📤 {up.title}</h3>
      <p className="mt-1 text-[15px] text-slate-600">{up.desc} Файл не уходит в интернет — проверка идёт прямо в браузере.</p>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) void handle(f); }}
        onClick={() => input.current?.click()}
        className="mt-3 cursor-pointer rounded-xl border-2 border-dashed border-line bg-paper/60 px-4 py-8 text-center text-[15px] hover:border-mint"
      >
        {busy ? '⏳ Проверяю…' : <>Перетащите файл сюда или <span className="font-bold text-emerald-700">выберите на компьютере</span></>}
        <input ref={input} type="file" accept={up.accept} className="hidden" onChange={(e) => e.target.files?.[0] && void handle(e.target.files[0])} />
      </div>
      {err && <p className="mt-2 text-sm text-rose-700">{err}</p>}
      {!items && saved && (
        <p className="mt-3 text-sm">
          Последняя проверка ({saved.date}): {saved.passed}/{saved.total} {saved.ok ? '— всё верно ✅' : '— есть что исправить'}
        </p>
      )}
      {items && (
        <>
          <div className="mt-3">
            <MascotSay pose={items.every((x) => x.ok) ? 'celebrate' : 'oops'} size={72}>
              <b>{items.every((x) => x.ok) ? 'Отлично! Все проверки пройдены ✅' : `Пройдено ${items.filter((x) => x.ok).length} из ${items.length}.`}</b>
              {!items.every((x) => x.ok) && <> Исправь отмеченное и загрузи снова — так и учатся.</>}
            </MascotSay>
          </div>
          <CheckList items={items} />
        </>
      )}
      {deck && (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-semibold text-emerald-700">Разбор по слайдам</summary>
          <table className="mt-2 w-full text-sm">
            <thead><tr className="text-left text-slate-500"><th>№</th><th>Заголовок</th><th>Слов</th><th>Графики</th></tr></thead>
            <tbody>
              {deck.slides.map((s) => (
                <tr key={s.n} className="border-t border-line"><td className="py-1">{s.n}</td><td>{s.title || <i className="text-rose-600">нет заголовка</i>}</td><td className={s.words > 60 ? 'font-bold text-rose-600' : ''}>{s.words}</td><td>{s.charts + s.pictures}</td></tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </Card>
  );
}

export function LabPage() {
  const { id } = useParams();
  const lab = LABS.find((l) => l.id === id);
  const s = useStore((x) => x);
  const labDone = lab ? labStatus(s, lab).done : false;
  useEffect(() => { if (lab && labDone) celebrateOnce(`lab:${lab.id}`); }, [labDone, lab]);
  if (!lab) return <Page title="Практикум не найден"><Link to="/practice">← ко всем практикумам</Link></Page>;
  const st = labStatus(s, lab);
  const m = MODULE_LABEL[lab.module];
  return (
    <Page title={lab.title} subtitle={lab.story} actions={<Link to="/practice" className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-bold hover:bg-slate-50">← Все практикумы</Link>}>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Badge tone="sky">{m.icon} {m.title}</Badge>
        <Badge tone="slate">Неделя {lab.week}</Badge>
        <Badge tone="slate">~{lab.minutes} мин</Badge>
        <span className="text-sm text-slate-600">🧰 {lab.tools}</span>
      </div>
      <div className="mb-5 flex items-center gap-3">
        <Progress value={(st.got / st.total) * 100} />
        <span className="shrink-0 text-sm font-bold tabular-nums">{st.got}/{st.total}{st.done && ' 🎉'}</span>
      </div>
      {st.done && (
        <Card className="mb-5 border-emerald-200 bg-emerald-50/70">
          <MascotSay pose="celebrate" size={84}>
            <b>Практикум выполнен!</b> Сохрани файл в GitHub и добавь строку в README портфолио — рекрутеры любят реальные кейсы.
          </MascotSay>
        </Card>
      )}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <h3 className="mb-2 text-lg font-extrabold">🪜 Шаги</h3>
            <ol className="space-y-2">
              {lab.steps.map((step, i) => (
                <li key={i} className="flex gap-3 text-[15px]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">{i + 1}</span>
                  <div className="flex-1"><Md>{step}</Md></div>
                </li>
              ))}
            </ol>
          </Card>
          {lab.questions.length > 0 && (
            <Card>
              <h3 className="mb-3 text-lg font-extrabold">✅ Вопросы с проверкой</h3>
              <div className="space-y-3">
                {lab.questions.map((q, i) => <Question key={q.id} lab={lab} q={q} n={i + 1} />)}
              </div>
              <p className="mt-3 text-xs text-slate-500">Числа можно вводить с пробелами и запятой: «1 234 567,89». Проценты — числом без знака: 12,5.</p>
            </Card>
          )}
          {lab.upload && <Upload lab={lab} />}
        </div>
        <div className="space-y-5">
          <Card>
            <h3 className="mb-2 text-lg font-extrabold">📁 Файлы</h3>
            <ul className="space-y-2">
              {lab.files.map((f) => (
                <li key={f.name}>
                  <a href={fileUrl(f.name)} download className="group flex items-start gap-2 rounded-lg px-2 py-1.5 hover:bg-emerald-50">
                    <span>⬇</span>
                    <span>
                      <span className="font-mono text-sm font-bold group-hover:text-emerald-700">{f.name}</span>
                      <span className="block text-xs text-slate-500">{f.desc}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="border-amber-200 bg-amber-50/60">
            <h3 className="mb-1 font-extrabold">Как работать</h3>
            <p className="text-sm text-slate-700">Делай задание в настоящем инструменте, а не в голове. Сохрани свой файл в GitHub — это готовый кусок портфолио. Если ответ не сходится — открой подсказку, но сначала поищи ошибку сам: так и учатся.</p>
          </Card>
        </div>
      </div>
    </Page>
  );
}
