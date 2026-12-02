import { Link, useParams } from 'react-router-dom';
import { WEEKS, MONTHS } from '../data/roadmap';
import { lessonById } from '../data/modules';
import { CERTS } from '../data/career';
import { QUIZZES } from '../data/quizzes';
import { LABS } from '../data/practice';
import { labStatus } from './Practice';
import { useStore, toggleDone, setState, currentWeek } from '../lib/store';
import { weekProgress } from '../lib/progress';
import { Card, Page, Progress, Check, ResourceList, Badge } from '../components/ui';

export function RoadmapList() {
  const s = useStore((x) => x);
  const cw = currentWeek(s);
  return (
    <Page title="Роадмап: 20 недель" subtitle="Каждая неделя — теория, практика и результат, который идёт в портфолио или бренд. Отмечай пункты — прогресс сохраняется в браузере.">
      <div className="space-y-8">
        {MONTHS.map((m) => (
          <section key={m.n}>
            <div className="mb-3 flex items-center gap-2">
              <span className={`h-3 w-3 rounded-full ${m.color}`} />
              <h2 className="text-lg font-extrabold">{m.n === 0 ? 'Старт' : `Месяц ${m.n}`} · {m.title}</h2>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {WEEKS.filter((w) => w.month === m.n).map((w) => {
                const p = weekProgress(s, w.n);
                return (
                  <Link key={w.n} to={`/roadmap/${w.n}`} className="block">
                    <Card className={`h-full transition hover:-translate-y-0.5 hover:shadow-md ${w.n === cw ? 'ring-2 ring-mint' : ''}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Неделя {w.n} {w.n === cw && <Badge tone="green">сейчас</Badge>}</div>
                          <div className="mt-1 text-[17px] font-extrabold leading-snug">{w.title}</div>
                        </div>
                        <div className="shrink-0 text-right text-sm font-bold tabular-nums text-slate-600">{p.pct}%</div>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm text-slate-600">{w.goal}</p>
                      <Progress value={p.pct} className="mt-3" />
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </Page>
  );
}

export function WeekPage() {
  const { n } = useParams();
  const idx = Math.max(0, Math.min(20, Number(n) || 0));
  const w = WEEKS[idx];
  const s = useStore((x) => x);
  const p = weekProgress(s, idx);
  const noteKey = `w${idx}`;
  const quiz = QUIZZES.find((q) => q.id === w.quiz);

  return (
    <Page
      title={`Неделя ${w.n}. ${w.title}`}
      subtitle={w.goal}
      actions={
        <div className="flex gap-2">
          {idx > 0 && <Link to={`/roadmap/${idx - 1}`} className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-bold hover:bg-slate-50">← {idx - 1}</Link>}
          {idx < 20 && <Link to={`/roadmap/${idx + 1}`} className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-bold hover:bg-slate-50">{idx + 1} →</Link>}
        </div>
      }
    >
      <div className="mb-5 flex items-center gap-3">
        <Progress value={p.pct} />
        <span className="shrink-0 text-sm font-bold tabular-nums">{p.done}/{p.total}</span>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <h3 className="mb-2 text-lg font-extrabold">📖 Теория</h3>
            {w.theory.map((t, i) => (
              <Check key={i} checked={!!s.done[`w${idx}:t:${i}`]} onChange={() => toggleDone(`w${idx}:t:${i}`)}>{t}</Check>
            ))}
          </Card>
          <Card>
            <h3 className="mb-2 text-lg font-extrabold">🛠 Практика</h3>
            {w.practice.map((t, i) => (
              <Check key={i} checked={!!s.done[`w${idx}:p:${i}`]} onChange={() => toggleDone(`w${idx}:p:${i}`)}>{t}</Check>
            ))}
          </Card>
          <Card className="border-emerald-200 bg-emerald-50/60">
            <h3 className="mb-2 text-lg font-extrabold">🎯 Результат недели</h3>
            <Check checked={!!s.done[`w${idx}:d`]} onChange={() => toggleDone(`w${idx}:d`)}>{w.deliverable}</Check>
          </Card>
          <Card>
            <h3 className="mb-2 text-lg font-extrabold">📝 Заметки недели</h3>
            <textarea
              value={s.notes[noteKey] ?? ''}
              onChange={(e) => setState((st) => ({ ...st, notes: { ...st.notes, [noteKey]: e.target.value } }))}
              rows={6}
              placeholder="Что понял, что было сложно, вопросы для повторения…"
              className="w-full rounded-xl border border-line p-3 text-[15px] outline-none focus:border-mint"
            />
          </Card>
        </div>
        <div className="space-y-5">
          {w.lessons.length > 0 && (
            <Card>
              <h3 className="mb-2 text-lg font-extrabold">Уроки платформы</h3>
              <ul className="space-y-1.5">
                {w.lessons.map((id) => {
                  const l = lessonById(id);
                  if (!l) return null;
                  return (
                    <li key={id}>
                      <Link to={`/learn/${id}`} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[15px] font-semibold hover:bg-emerald-50">
                        <span>{s.done[`lesson:${id}`] ? '✅' : '📄'}</span>
                        {l.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {quiz && (
                <Link to={`/quiz/${quiz.id}`} className="mt-2 flex items-center gap-2 rounded-lg px-2 py-1.5 text-[15px] font-semibold hover:bg-emerald-50">
                  <span>✅</span> Тест: {quiz.title}
                </Link>
              )}
            </Card>
          )}
          {w.labs && w.labs.length > 0 && (
            <Card className="border-emerald-200 bg-emerald-50/60">
              <h3 className="mb-2 text-lg font-extrabold">📂 Практикумы с проверкой</h3>
              <ul className="space-y-1.5">
                {w.labs.map((id) => {
                  const lab = LABS.find((l) => l.id === id);
                  if (!lab) return null;
                  const st = labStatus(s, lab);
                  return (
                    <li key={id}>
                      <Link to={`/practice/${id}`} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[15px] font-semibold hover:bg-white">
                        <span>{st.done ? '✅' : '📂'}</span>
                        {lab.title}
                        <span className="ml-auto text-xs tabular-nums text-slate-500">{st.got}/{st.total}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
          <Card>
            <h3 className="mb-2 text-lg font-extrabold">Ресурсы</h3>
            <ResourceList items={w.resources} />
          </Card>
          {w.certs && (
            <Card>
              <h3 className="mb-2 text-lg font-extrabold">Сертификаты</h3>
              <ul className="space-y-1.5">
                {w.certs.map((id) => {
                  const c = CERTS.find((x) => x.id === id);
                  return c ? (
                    <li key={id} className="text-[15px]">
                      🏅 <a href={c.url} target="_blank" rel="noreferrer" className="font-semibold hover:text-emerald-700">{c.name}</a>
                      <span className="block pl-6 text-xs text-slate-500">{c.provider} · {c.cost}</span>
                    </li>
                  ) : null;
                })}
              </ul>
              <Link to="/certs" className="mt-2 inline-block text-sm font-semibold text-emerald-700 hover:underline">отметить в трекере →</Link>
            </Card>
          )}
        </div>
      </div>
    </Page>
  );
}
