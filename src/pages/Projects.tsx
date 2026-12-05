import { useEffect, useState } from 'react';
import { celebrateOnce } from '../lib/confetti';
import { Link, useParams } from 'react-router-dom';
import { BIG_PROJECTS, type BigProject, type ProjectStep } from '../data/bigProjects';
import { PRACTICE_ANSWERS, fileUrl } from '../data/practice';
import { useStore, setState, type State } from '../lib/store';
import { isCorrect } from '../lib/answers';
import { Badge, Button, Card, Md, Page, Progress } from '../components/ui';
import { Mascot, MascotSay } from '../components/Mascot';

const stepKey = (p: BigProject, st: ProjectStep) => `${p.id}:${st.id}`;
const allSteps = (p: BigProject) => p.stages.flatMap((s) => s.steps);

export function projectProgress(s: State, p: BigProject) {
  const steps = allSteps(p);
  const done = steps.filter((st) => s.projectSteps?.[stepKey(p, st)]).length;
  return { done, total: steps.length, pct: Math.round((done / steps.length) * 100) };
}

/** Макет итогового дашборда: так должен выглядеть результат проекта. */
export function DashboardMock({ p }: { p: BigProject }) {
  const m = p.mock;
  const maxBar = Math.max(...m.bars.map((b) => Math.abs(b.value)));
  const lmin = Math.min(...m.line), lmax = Math.max(...m.line);
  const pts = m.line.map((v, i) => `${(i / (m.line.length - 1)) * 280 + 10},${90 - ((v - lmin) / (lmax - lmin || 1)) * 75}`).join(' ');
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#f8fafc] shadow-sm">
      <div className="flex items-center justify-between bg-ink px-4 py-2 text-white">
        <span className="text-sm font-bold">{m.title}</span>
        <span className="text-[11px] text-slate-400">Фильтры: период · категория · город</span>
      </div>
      <div className="grid grid-cols-2 gap-2 p-3 md:grid-cols-4">
        {m.kpis.map(([l, v, c]) => (
          <div key={l} className="rounded-lg bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{l}</div>
            <div className="text-lg font-extrabold text-ink">{v}</div>
            <div className="text-[10px] text-emerald-700">{c}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-2 px-3 pb-3 md:grid-cols-2">
        <div className="rounded-lg bg-white p-3">
          <div className="mb-1 text-xs font-bold text-slate-600">{m.lineTitle}</div>
          <svg viewBox="0 0 300 100" className="h-28 w-full">
            <polyline points={`10,95 ${pts} 290,95`} fill="rgba(16,185,129,0.12)" stroke="none" />
            <polyline points={pts} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="rounded-lg bg-white p-3">
          <div className="mb-2 text-xs font-bold text-slate-600">{m.barsTitle}</div>
          <div className="space-y-1.5">
            {m.bars.map((b, i) => (
              <div key={b.label} className="flex items-center gap-2 text-[11px]">
                <span className="w-16 shrink-0 truncate text-slate-600">{b.label}</span>
                <div className="h-3.5 flex-1 rounded bg-slate-100">
                  <div className={`h-full rounded ${b.value < 0 ? 'bg-rose-400' : i === 0 ? 'bg-mint' : 'bg-slate-300'}`} style={{ width: `${(Math.abs(b.value) / maxBar) * 100}%` }} />
                </div>
                <span className="w-10 text-right font-semibold tabular-nums">{b.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg bg-white p-3 md:col-span-2">
          <table className="w-full text-[11px]">
            <tbody>
              {m.table.map((r, i) => (
                <tr key={i} className={i === 0 ? 'font-bold text-slate-500' : 'border-t border-slate-100'}>
                  {r.map((c, j) => <td key={j} className={`py-1 ${j > 0 ? 'text-right tabular-nums' : ''}`}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ProjectsList() {
  const s = useStore((x) => x);
  return (
    <Page
      title="Большие проекты: с нуля до показа"
      subtitle="Пять проектов уровня портфолио под реальные роли в Uzum и банках. Каждый — пошаговые задачи на настоящих данных, контрольные ответы, макет результата, вдохновение для дизайна и готовая упаковка для рекрутеров."
      actions={<Mascot pose="teach" size={92} className="hidden md:block" />}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        {BIG_PROJECTS.map((p) => {
          const pr = projectProgress(s, p);
          return (
            <Link key={p.id} to={`/projects/${p.id}`}>
              <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start gap-3">
                  <div className="text-4xl">{p.emoji}</div>
                  <div className="flex-1">
                    <h2 className="text-lg font-extrabold leading-snug">{p.title}</h2>
                    <div className="mt-1 text-sm text-slate-500">{p.role}</div>
                  </div>
                </div>
                <p className="mt-3 text-[15px] text-slate-700">{p.pitch}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.stack.map((t) => <Badge key={t} tone="sky">{t}</Badge>)}
                  <Badge tone="amber">{p.level}</Badge>
                </div>
                <div className="mt-2 text-xs text-slate-500">{p.weeks} · {allSteps(p).length} шагов</div>
                <div className="mt-3 flex items-center gap-2">
                  <Progress value={pr.pct} />
                  <span className="shrink-0 text-xs font-bold tabular-nums">{pr.done}/{pr.total}</span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </Page>
  );
}

function StepCheck({ p, st }: { p: BigProject; st: ProjectStep }) {
  const c = st.check!;
  const key = `${c.lab}:${c.q}`;
  const saved = useStore((s) => s.practice?.[key] ?? '');
  const [draft, setDraft] = useState(saved);
  const q = { id: c.q, q: c.question, type: c.type ?? 'number', tol: c.tol, hint: '' } as const;
  const res = isCorrect(q, PRACTICE_ANSWERS[c.lab]?.[c.q], saved);
  const submit = () => {
    setState((s) => {
      const next = { ...s, practice: { ...(s.practice ?? {}), [key]: draft } };
      if (isCorrect(q, PRACTICE_ANSWERS[c.lab]?.[c.q], draft)) next.projectSteps = { ...(s.projectSteps ?? {}), [stepKey(p, st)]: true };
      return next;
    });
  };
  return (
    <div className={`mt-3 rounded-lg border p-3 ${res === true ? 'border-emerald-300 bg-emerald-50' : res === false ? 'border-rose-200 bg-rose-50' : 'border-line bg-paper/60'}`}>
      <div className="text-sm font-semibold">🎯 Контрольный ответ: {c.question}</div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} className="code w-56 rounded-lg border border-line bg-white px-3 py-1.5 text-sm outline-none focus:border-mint" placeholder={c.type === 'text' ? 'Ответ' : 'Число'} />
        {c.unit && <span className="text-sm text-slate-500">{c.unit}</span>}
        <Button variant="dark" onClick={submit}>Проверить</Button>
        {res === true && <span className="text-sm font-bold text-emerald-700">✓ Верно — шаг засчитан</span>}
        {res === false && <span className="text-sm font-bold text-rose-700">✗ Пока неверно</span>}
      </div>
      <p className="mt-1 text-xs text-slate-500">Этот же ответ засчитывается в практикуме «{c.lab}».</p>
    </div>
  );
}

function Copy({ text, label }: { text: string; label: string }) {
  const [ok, setOk] = useState(false);
  return (
    <Button variant="ghost" onClick={() => { navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500); }}>
      {ok ? 'Скопировано ✓' : label}
    </Button>
  );
}

export function ProjectPage() {
  const { id } = useParams();
  const p = BIG_PROJECTS.find((x) => x.id === id);
  const s = useStore((x) => x);
  const [open, setOpen] = useState<string | null>(null);
  const pct = p ? projectProgress(s, p).pct : 0;
  useEffect(() => { if (p && pct === 100) celebrateOnce(`project:${p.id}`); }, [pct, p]);
  if (!p) return <Page title="Проект не найден"><Link to="/projects">← ко всем проектам</Link></Page>;
  const pr = projectProgress(s, p);
  const repoKey = `bp-repo:${p.id}`;
  const toggle = (st: ProjectStep) => setState((x) => ({ ...x, projectSteps: { ...(x.projectSteps ?? {}), [stepKey(p, st)]: !x.projectSteps?.[stepKey(p, st)] } }));

  return (
    <Page title={`${p.emoji} ${p.title}`} subtitle={p.business} actions={<Link to="/projects" className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-bold hover:bg-slate-50">← Все проекты</Link>}>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {p.stack.map((t) => <Badge key={t} tone="sky">{t}</Badge>)}
        <Badge tone="amber">{p.level}</Badge>
        <span className="text-sm text-slate-500">{p.weeks} · роль: {p.role}</span>
      </div>
      <div className="mb-6 flex items-center gap-3">
        <Progress value={pr.pct} />
        <span className="shrink-0 text-sm font-bold tabular-nums">{pr.done}/{pr.total} шагов{pr.pct === 100 && ' 🏆'}</span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <Card className="border-emerald-200 bg-emerald-50/60">
            <MascotSay pose={pr.pct === 100 ? 'celebrate' : 'cheer'} size={80}>
              {pr.pct === 100 ? <><b>Проект готов!</b> Опубликуй пост и добавь ссылку на страницу «Мой путь».</> : <>Фраза для резюме, к которой мы идём: <i>«{p.pitch}»</i></>}
            </MascotSay>
          </Card>

          {p.stages.map((stage) => (
            <div key={stage.title}>
              <h2 className="mb-3 text-lg font-extrabold">{stage.title}</h2>
              <div className="space-y-3">
                {stage.steps.map((st) => {
                  const done = !!s.projectSteps?.[stepKey(p, st)];
                  const k = stepKey(p, st);
                  const isOpen = open === k || (!done && open === null && allSteps(p).find((x) => !s.projectSteps?.[stepKey(p, x)])?.id === st.id);
                  return (
                    <Card key={st.id} className={`p-4 ${done ? 'bg-emerald-50/40' : ''}`}>
                      <div className="flex items-start gap-3">
                        <input type="checkbox" checked={done} onChange={() => toggle(st)} className="mt-1 h-5 w-5 shrink-0 accent-emerald-600" aria-label={`Шаг выполнен: ${st.title}`} />
                        <div className="min-w-0 flex-1">
                          <button onClick={() => setOpen(isOpen ? '' : k)} className="w-full text-left">
                            <div className={`font-bold ${done ? 'text-slate-500 line-through' : ''}`}>{st.title}</div>
                            {!isOpen && <div className="text-sm text-slate-500">Результат: {st.output.replace(/`/g, '')}</div>}
                          </button>
                          {isOpen && (
                            <div className="mt-2">
                              <Md>{st.task}</Md>
                              {st.example && <pre className="mt-2 overflow-x-auto rounded-lg bg-ink p-3 font-mono text-[13px] text-emerald-100">{st.example}</pre>}
                              <div className="mt-2 text-sm"><b>Результат шага:</b> <span className="inline-block align-top"><Md>{st.output}</Md></span></div>
                              {st.check && <StepCheck p={p} st={st} />}
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}

          <Card>
            <h2 className="text-lg font-extrabold">💬 Что спросят на собеседовании про этот проект</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px]">{p.questions.map((q) => <li key={q}>{q}</li>)}</ul>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <h3 className="mb-2 font-extrabold">🖼 Как должен выглядеть результат</h3>
            <DashboardMock p={p} />
            <p className="mt-2 text-xs text-slate-500">Макет-ориентир. Ваши цифры посчитаются из данных; структура — KPI сверху, тренд, разрез, таблица деталей.</p>
          </Card>
          <Card>
            <h3 className="mb-2 font-extrabold">✨ Вдохновение для дизайна</h3>
            <ul className="space-y-1.5 text-sm">
              {p.inspiration.map((i) => (
                <li key={i.url}><a href={i.url} target="_blank" rel="noreferrer" className="font-semibold hover:text-emerald-700">↗ {i.label}</a></li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-slate-500">Собери доску из 10–15 примеров, выпиши 3 приёма (сетка, цвет, KPI-карточки) и примени в своём дашборде. Не копируй чужие работы целиком.</p>
          </Card>
          {p.files.length > 0 && (
            <Card>
              <h3 className="mb-2 font-extrabold">📁 Данные</h3>
              <ul className="space-y-1 text-sm">
                {p.files.map((f) => <li key={f}><a href={fileUrl(f)} download className="font-mono hover:text-emerald-700">⬇ {f}</a></li>)}
              </ul>
            </Card>
          )}
          <Card>
            <h3 className="mb-2 font-extrabold">🔗 Репозиторий проекта</h3>
            <input
              value={s.notes[repoKey] ?? ''}
              onChange={(e) => setState((x) => ({ ...x, notes: { ...x.notes, [repoKey]: e.target.value } }))}
              placeholder="https://github.com/…"
              className="w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-mint"
            />
            <p className="mt-1 text-xs text-slate-500">Ссылка появится на публичной странице «Мой путь».</p>
          </Card>
          <Card>
            <h3 className="mb-2 font-extrabold">📦 Упаковка для рекрутеров</h3>
            <div className="flex flex-wrap gap-2">
              <Copy text={p.readme} label="Копировать README" />
              <Copy text={p.post} label="Копировать пост" />
            </div>
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-semibold text-emerald-700">Посмотреть шаблон README</summary>
              <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-paper p-3 text-xs">{p.readme}</pre>
            </details>
          </Card>
        </div>
      </div>
    </Page>
  );
}
