import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { COURSES, type Course, type CourseItem } from '../data/courses';
import { lessonById } from '../data/modules';
import { SQL_TASKS } from '../data/sqlTasks';
import { EXCEL_TASKS } from '../data/excelTasks';
import { PY_TASKS } from '../data/pyTasks';
import { LABS } from '../data/practice';
import { QUIZZES } from '../data/quizzes';
import { BIG_PROJECTS } from '../data/bigProjects';
import { useStore, type State } from '../lib/store';
import { labStatus } from './Practice';
import { projectProgress } from './Projects';
import { celebrateOnce } from '../lib/confetti';
import { Badge, Button, Card, Page, Progress } from '../components/ui';
import { Mascot, MascotSay } from '../components/Mascot';

interface ItemView { title: string; to: string; icon: string; done: boolean; sub?: string }

function itemView(s: State, it: CourseItem): ItemView {
  switch (it.kind) {
    case 'lesson': {
      const l = lessonById(it.id);
      return { title: l?.title ?? it.id, to: `/learn/${it.id}`, icon: '📖', done: !!s.done[`lesson:${it.id}`], sub: l ? `${l.minutes} мин` : undefined };
    }
    case 'sql':
    case 'excel':
    case 'py': {
      const pool = it.kind === 'sql' ? SQL_TASKS : it.kind === 'excel' ? EXCEL_TASKS : PY_TASKS;
      const solved = it.kind === 'sql' ? s.sql : it.kind === 'excel' ? s.excel : s.py;
      const tasks = pool.filter((t) => t.level === it.level);
      const d = tasks.filter((t) => solved[t.id]).length;
      return { title: it.title, to: it.kind === 'sql' ? '/sql' : it.kind === 'excel' ? '/excel' : '/python', icon: it.kind === 'sql' ? '🗄️' : it.kind === 'excel' ? '📗' : '🐍', done: tasks.length > 0 && d === tasks.length, sub: `${d}/${tasks.length} задач` };
    }
    case 'lab': {
      const lab = LABS.find((l) => l.id === it.id)!;
      const st = labStatus(s, lab);
      return { title: `Практикум: ${lab.title}`, to: `/practice/${lab.id}`, icon: '📂', done: st.done, sub: `${st.got}/${st.total}` };
    }
    case 'quiz': {
      const q = QUIZZES.find((x) => x.id === it.id)!;
      const sc = s.quiz[it.id];
      const p = sc ? Math.round((sc.best / sc.total) * 100) : 0;
      return { title: `Итоговый тест: ${q.title}`, to: `/quiz/${it.id}`, icon: '✅', done: p >= 80, sub: sc ? `лучший результат ${p}% · нужно 80%` : 'нужно 80%' };
    }
    case 'project': {
      const bp = BIG_PROJECTS.find((x) => x.id === it.id)!;
      const pr = projectProgress(s, bp);
      return { title: it.title, to: `/projects/${it.id}`, icon: '🏗️', done: pr.pct >= 50, sub: `${pr.pct}%` };
    }
  }
}

export function courseProgress(s: State, c: Course) {
  const items = c.modules.flatMap((m) => m.items).map((it) => itemView(s, it));
  const done = items.filter((x) => x.done).length;
  return { done, total: items.length, pct: Math.round((done / items.length) * 100) };
}

export function CoursesList() {
  const s = useStore((x) => x);
  const finished = COURSES.filter((c) => courseProgress(s, c).pct === 100).length;
  return (
    <Page
      title="Курсы"
      subtitle="Восемь законченных курсов: уроки, задачи с автопроверкой, практикумы на файлах и итоговый тест. Пройди курс на 100% — получишь сертификат о прохождении для портфолио."
      actions={<Mascot pose="teach" size={92} className="hidden animate-float md:block" />}
    >
      <div className="mb-5 flex items-center gap-3">
        <Progress value={(finished / COURSES.length) * 100} />
        <span className="shrink-0 text-sm font-bold tabular-nums">{finished}/{COURSES.length} курсов пройдено</span>
      </div>
      <div className="stagger grid gap-4 md:grid-cols-2">
        {COURSES.map((c) => {
          const pr = courseProgress(s, c);
          return (
            <Link key={c.id} to={`/courses/${c.id}`}>
              <Card className="h-full transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-start gap-3">
                  <div className="text-4xl transition-transform duration-300 group-hover:scale-110">{c.icon}</div>
                  <div className="flex-1">
                    <h2 className="text-lg font-extrabold leading-snug">{c.title}</h2>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <Badge tone="sky">{c.level}</Badge>
                      <Badge tone="slate">≈ {c.hours} ч</Badge>
                      {pr.pct === 100 && <Badge tone="green">🏅 сертификат</Badge>}
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-600">{c.desc}</p>
                <div className="mt-3 flex items-center gap-2">
                  <Progress value={pr.pct} />
                  <span className="shrink-0 text-xs font-bold tabular-nums">{pr.pct}%</span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </Page>
  );
}

export function CoursePage() {
  const { id } = useParams();
  const c = COURSES.find((x) => x.id === id);
  const s = useStore((x) => x);
  const pr = c ? courseProgress(s, c) : null;
  useEffect(() => {
    if (c && pr?.pct === 100) celebrateOnce(`course:${c.id}`);
  }, [c, pr?.pct]);
  if (!c || !pr) return <Page title="Курс не найден"><Link to="/courses">← ко всем курсам</Link></Page>;
  const next = c.modules.flatMap((m) => m.items).map((it) => itemView(s, it)).find((x) => !x.done);

  return (
    <Page title={`${c.icon} ${c.title}`} subtitle={c.desc} actions={<Link to="/courses" className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-bold hover:bg-slate-50">← Все курсы</Link>}>
      <div className="mb-5 flex items-center gap-3">
        <Progress value={pr.pct} />
        <span className="shrink-0 text-sm font-bold tabular-nums">{pr.done}/{pr.total} · {pr.pct}%</span>
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-5">
          {pr.pct === 100 ? (
            <Card className="border-emerald-200 bg-emerald-50/70">
              <MascotSay pose="celebrate" size={96}>
                <b>Курс пройден!</b> Забери сертификат о прохождении и добавь его в портфолио и на страницу «Мой путь».
                <div className="mt-2"><Link to={`/courses/${c.id}/certificate`} className="inline-block rounded-xl bg-mint px-4 py-2 text-sm font-bold text-white hover:bg-emerald-600">🏅 Открыть сертификат</Link></div>
              </MascotSay>
            </Card>
          ) : next ? (
            <Card>
              <MascotSay pose="cheer" size={80}>
                Следующий шаг: <Link to={next.to} className="font-bold text-emerald-700 hover:underline">{next.icon} {next.title}</Link>
              </MascotSay>
            </Card>
          ) : null}
          {c.modules.map((m, mi) => (
            <Card key={m.title}>
              <h2 className="mb-2 text-lg font-extrabold">Модуль {mi + 1}. {m.title}</h2>
              <ul className="stagger space-y-1">
                {m.items.map((it, k) => {
                  const v = itemView(s, it);
                  return (
                    <li key={k}>
                      <Link to={v.to} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-emerald-50">
                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm ${v.done ? 'animate-pop bg-mint text-white' : 'bg-slate-100'}`}>{v.done ? '✓' : v.icon}</span>
                        <span className={`flex-1 text-[15px] font-semibold ${v.done ? 'text-slate-500' : ''}`}>{v.title}</span>
                        {v.sub && <span className="shrink-0 text-xs text-slate-400">{v.sub}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ))}
        </div>
        <div className="space-y-5">
          <Card>
            <h3 className="mb-2 font-extrabold">🎯 Чему научишься</h3>
            <ul className="space-y-1.5 text-[15px]">{c.outcomes.map((o) => <li key={o}>✔ {o}</li>)}</ul>
          </Card>
          <Card>
            <h3 className="mb-1 font-extrabold">🏅 Сертификат о прохождении</h3>
            <p className="text-sm text-slate-600">Откроется после выполнения всех пунктов и итогового теста на 80%+. Сертификат подтверждает выполненные задания на платформе — это не официальная квалификация, но хороший артефакт для портфолио.</p>
          </Card>
        </div>
      </div>
    </Page>
  );
}

export function Certificate() {
  const { id } = useParams();
  const c = COURSES.find((x) => x.id === id);
  const s = useStore((x) => x);
  if (!c) return <Page title="Курс не найден"><Link to="/courses">← ко всем курсам</Link></Page>;
  const pr = courseProgress(s, c);
  if (pr.pct < 100) return <Page title="Сертификат пока недоступен"><p>Выполни все пункты курса ({pr.done}/{pr.total}).</p><Link to={`/courses/${c.id}`} className="font-semibold text-emerald-700">← к курсу</Link></Page>;
  const name = s.profile?.name?.trim() || 'Имя Фамилия';
  const serial = `FDA-${c.id.replace('c-', '').toUpperCase()}-${Array.from(name + c.id).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36).toUpperCase().slice(0, 6)}`;
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print mb-4 flex flex-wrap items-center gap-2">
        <Link to={`/courses/${c.id}`} className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-bold">← к курсу</Link>
        <Button onClick={() => window.print()}>🖨 Сохранить в PDF / печать</Button>
        {!s.profile?.name && <span className="text-sm text-slate-500">Имя берётся из «Настройки → Мой путь».</span>}
      </div>
      <div className="print-sheet page-enter relative overflow-hidden rounded-3xl border-[10px] border-ink bg-white p-10 shadow-xl">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-100" />
        <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-amber-50" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-700">FinData Academy</div>
            <Mascot pose="celebrate" size={110} />
          </div>
          <div className="mt-2 text-4xl font-extrabold tracking-tight">Сертификат о прохождении курса</div>
          <div className="mt-8 text-sm uppercase tracking-widest text-slate-500">Подтверждает, что</div>
          <div className="mt-1 border-b-2 border-ink pb-2 text-3xl font-extrabold">{name}</div>
          <div className="mt-6 text-sm uppercase tracking-widest text-slate-500">успешно завершил(а) курс</div>
          <div className="mt-1 text-2xl font-extrabold text-ink">{c.icon} {c.title}</div>
          <p className="mt-2 text-[15px] text-slate-600">≈ {c.hours} часов · {pr.total} заданий, включая практикумы на реальных данных и итоговый тест (80%+)</p>
          <ul className="mt-4 grid gap-1 text-sm md:grid-cols-2">{c.outcomes.map((o) => <li key={o}>✔ {o}</li>)}</ul>
          <div className="mt-10 flex items-end justify-between text-sm">
            <div><div className="font-bold">{new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}</div><div className="text-slate-500">дата выдачи</div></div>
            <div className="text-right"><div className="font-mono font-bold">{serial}</div><div className="text-slate-500">номер сертификата</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}
