import { useEffect, useState } from 'react';
import { celebrateOnce } from '../lib/confetti';
import { Link } from 'react-router-dom';
import { WEEKS, MONTHS, weekKeys } from '../data/roadmap';
import { CERTS } from '../data/career';
import { lessonById } from '../data/modules';
import { useStore, currentWeek, toggleDone, journalStreak } from '../lib/store';
import { overall, skills, weekProgress } from '../lib/progress';
import { Card, Page, Progress, Stat, Check, Badge, fmt } from '../components/ui';
import { Mascot, MascotSay } from '../components/Mascot';
import { todayPlan } from '../lib/today';
import { pace } from '../lib/pace';

function Radar({ data }: { data: { k: string; v: number }[] }) {
  const size = 260;
  const c = size / 2;
  const r = 90;
  const pt = (i: number, val: number) => {
    const a = (Math.PI * 2 * i) / data.length - Math.PI / 2;
    return [c + Math.cos(a) * r * val, c + Math.sin(a) * r * val];
  };
  const poly = data.map((d, i) => pt(i, Math.max(0.03, d.v / 100)).join(',')).join(' ');
  return (
    <svg viewBox={`-40 -10 ${size + 80} ${size + 20}`} className="mx-auto w-full max-w-[320px]">
      {[0.25, 0.5, 0.75, 1].map((s) => (
        <polygon key={s} points={data.map((_, i) => pt(i, s).join(',')).join(' ')} fill="none" stroke="#e4e0d5" />
      ))}
      {data.map((_, i) => {
        const [x, y] = pt(i, 1);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="#e4e0d5" />;
      })}
      <defs>
        <radialGradient id="radar-fill" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.18" />
        </radialGradient>
      </defs>
      <g className="radar-shape">
        <polygon points={poly} fill="url(#radar-fill)" stroke="#10b981" strokeWidth={2} strokeLinejoin="round" />
        {data.map((d, i) => {
          const [x, y] = pt(i, Math.max(0.03, d.v / 100));
          return <circle key={d.k} cx={x} cy={y} r={3.5} fill="white" stroke="#10b981" strokeWidth={2} />;
        })}
      </g>
      {data.map((d, i) => {
        const [x, y] = pt(i, 1.22);
        return (
          <text key={d.k} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="15" fontWeight="700" fill="#334155">
            {d.k} {Math.round(d.v)}%
          </text>
        );
      })}
    </svg>
  );
}

export default function Dashboard() {
  const s = useStore((x) => x);
  const wk = currentWeek(s);
  const week = WEEKS[wk];
  const wp = weekProgress(s, wk);
  const o = overall(s);
  const streak = journalStreak(s.journal);
  const keys = weekKeys(week);
  const labels = [...week.theory, ...week.practice, week.deliverable];
  // Список фиксируется при открытии: отмеченный пункт остаётся на экране с галочкой, а не исчезает
  const [shown] = useState(() => ({ week: wk, keys: keys.filter((k) => !s.done[k]).slice(0, 6) }));
  const visible = shown.week === wk ? shown.keys : keys.filter((k) => !s.done[k]).slice(0, 6);
  const todo = visible.map((k) => ({ k, label: labels[keys.indexOf(k)] }));
  const nextCerts = CERTS.filter((c) => c.priority === 3 && s.certs[c.id]?.status !== 'done').slice(0, 4);
  const month = MONTHS[week.month];
  const plan = todayPlan(s, wk);
  const planDone = plan.filter((x) => s.done[x.key]).length;
  const planMin = plan.reduce((a, x) => a + x.minutes, 0);
  const greet = planDone === plan.length ? 'День закрыт! Ты молодец — серия продолжается 🔥' : streak >= 3 ? `Серия ${streak} дней подряд — не прерывай её! Вот план на сегодня.` : 'Привет! Я Бари. Собрал тебе план на сегодня — начни с первого пункта.';
  useEffect(() => { if (plan.length && planDone === plan.length) celebrateOnce(`plan:${new Date().toDateString()}`); }, [planDone, plan.length]);
  const daysLeft = Math.max(0, Math.ceil((new Date(s.startDate).getTime() + (s.track === 'intensive' ? 16 : 20) * 7 * 86400000 - Date.now()) / 86400000));

  return (
    <Page title="Привет! Продолжаем путь 👋" subtitle={`Старт: ${new Date(s.startDate).toLocaleDateString('ru-RU')} · трек «${s.track === 'intensive' ? 'Интенсив 16 нед.' : 'Стандарт 20 нед.'}» · до финиша ${daysLeft} дн.`}>
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="hero lg:col-span-2 bg-ink text-white border-ink">
          <span aria-hidden className="blob -right-10 -top-16 h-56 w-56 bg-emerald-500/35" />
          <span aria-hidden className="blob -bottom-20 left-1/3 h-52 w-72 bg-sky-500/20 [animation-delay:-5s]" />
          <Mascot pose="teach" size={150} className="pointer-events-none absolute -bottom-3 right-2 hidden opacity-95 drop-shadow-[0_10px_25px_rgba(0,0,0,0.35)] xl:block" />
          <div className="relative xl:pr-36">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${month.color}`} />
            <span className="text-sm font-semibold text-slate-300">Месяц {week.month} · {month.title}</span>
          </div>
          <h2 className="mt-2 text-2xl font-extrabold">Неделя {week.n}. {week.title}</h2>
          <p className="mt-2 text-slate-300">{week.goal}</p>
          <div className="mt-4 flex items-center gap-3">
            <Progress value={wp.pct} className="bg-white/15" />
            <span className="shrink-0 text-sm font-bold tabular-nums">{wp.done}/{wp.total}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to={`/roadmap/${week.n}`} className="btn group rounded-xl bg-mint px-4 py-2 text-sm font-bold text-ink shadow-[0_8px_24px_-8px_rgba(16,185,129,0.8)] hover:bg-emerald-400">Открыть неделю <span className="inline-block transition-transform group-hover:translate-x-1">→</span></Link>
            {week.lessons.slice(0, 2).map((id) => {
              const l = lessonById(id);
              return l ? (
                <Link key={id} to={`/learn/${id}`} className="btn rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/10 backdrop-blur hover:bg-white/20">
                  📖 {l.title}
                </Link>
              ) : null;
            })}
          </div>
          </div>
        </Card>
        <Card>
          <div className="text-sm font-bold text-slate-500">Карта навыков</div>
          <Radar data={skills(s)} />
        </Card>
      </div>

      <Card className="mt-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <MascotSay pose={planDone === plan.length ? 'celebrate' : 'hello'} size={92}>{greet}</MascotSay>
          <div className="text-right">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">План на сегодня</div>
            <div className="text-2xl font-extrabold tabular-nums">{planDone}/{plan.length}</div>
            <div className="text-xs text-slate-500">≈ {Math.round(planMin / 60 * 10) / 10} ч</div>
          </div>
        </div>
        <div className="mt-3 grid gap-1 md:grid-cols-2">
          {plan.map((it) => (
            <div key={it.key} className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-slate-50">
              <input type="checkbox" checked={!!s.done[it.key]} onChange={() => toggleDone(it.key)} className="h-4 w-4 shrink-0 accent-emerald-600" aria-label={it.title} />
              <Link to={it.to} className={`flex-1 text-[15px] hover:text-emerald-700 ${s.done[it.key] ? 'text-slate-400 line-through' : ''}`}>{it.icon} {it.title}</Link>
              <span className="shrink-0 text-xs text-slate-400">{it.minutes} мин</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="stagger mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Роадмап" value={`${o.roadmapPct}%`} sub={`${o.roadmapDone} из ${o.roadmapTotal} пунктов`} />
        <Stat label="Задачи и практикумы" value={o.sql + o.excel + o.py} sub={`SQL ${o.sql}/${o.sqlTotal} · Excel ${o.excel}/${o.excelTotal} · Py ${o.py}/${o.pyTotal} · 📂 ${o.labs}/${o.labsTotal}`} />
        <Stat label="Часы обучения" value={fmt(o.hours, 1)} sub={`цель 400–500 ч · серия ${streak} дн. 🔥`} />
        <Stat label="Сертификаты" value={o.certs} sub="цель: 6+, PL-300 обязательно" />
      </div>

      <PaceCard />

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-lg font-extrabold">Задачи недели</h3>
            <Link to={`/roadmap/${week.n}`} className="text-sm font-semibold text-emerald-700 hover:underline">все пункты →</Link>
          </div>
          {todo.length === 0 ? (
            <p className="text-slate-500">Неделя закрыта 🎉 Переходи к следующей или повтори карточки.</p>
          ) : (
            todo.map((t) => (
              <Check key={t.k} checked={!!s.done[t.k]} onChange={() => toggleDone(t.k)}>
                {t.label}
              </Check>
            ))
          )}
        </Card>
        <Card>
          <h3 className="mb-2 text-lg font-extrabold">Ключевые сертификаты</h3>
          <ul className="space-y-2">
            {nextCerts.map((c) => (
              <li key={c.id} className="flex items-start justify-between gap-2 text-[15px]">
                <span>
                  <span className="font-semibold">{c.name}</span>
                  <span className="block text-xs text-slate-500">{c.provider} · {c.week}</span>
                </span>
                <Badge tone={s.certs[c.id]?.status === 'progress' ? 'amber' : 'slate'}>{s.certs[c.id]?.status === 'progress' ? 'в процессе' : 'впереди'}</Badge>
              </li>
            ))}
          </ul>
          <Link to="/certs" className="mt-3 inline-block text-sm font-semibold text-emerald-700 hover:underline">трекер сертификатов →</Link>
        </Card>
      </div>

      <Card className="mt-5">
        <h3 className="mb-3 text-lg font-extrabold">Прогресс по неделям</h3>
        <div className="tiles grid grid-cols-7 gap-2 sm:grid-cols-11 md:grid-cols-[repeat(21,minmax(0,1fr))]">
          {WEEKS.map((w, i) => {
            const p = weekProgress(s, w.n).pct;
            return (
              <Link
                key={w.n}
                to={`/roadmap/${w.n}`}
                title={`Неделя ${w.n}: ${w.title} — ${p}%`}
                className={`flex aspect-square items-center justify-center rounded-lg text-xs font-bold transition-transform hover:-translate-y-0.5 hover:scale-110 ${w.n === wk ? 'ring-2 ring-ink ring-offset-2' : ''}`}
                style={{ ['--i' as string]: i, background: p === 0 ? '#ece8dc' : `rgba(16,185,129,${0.2 + (p / 100) * 0.8})`, color: p > 60 ? 'white' : '#0f1b2d' }}
              >
                {w.n}
              </Link>
            );
          })}
        </div>
      </Card>
    </Page>
  );
}

function PaceCard() {
  const s = useStore((x) => x);
  const p = pace(s);
  const max = Math.max(p.target, ...p.weeks.map((w) => w.hours), 1);
  const ahead = p.deltaDays !== null && p.deltaDays >= 0;
  return (
    <Card className="mt-5">
      <div className="grid gap-5 md:grid-cols-[1fr_1.3fr]">
        <div>
          <h3 className="text-lg font-extrabold">📈 Темп и прогноз</h3>
          <div className="mt-3 space-y-2 text-[15px]">
            <div className="flex items-center gap-3"><span className="w-28 text-sm text-slate-500">Пройдено</span><Progress value={p.pct} /><span className="w-10 text-right text-sm font-bold tabular-nums">{p.pct}%</span></div>
            <div className="flex items-center gap-3"><span className="w-28 text-sm text-slate-500">По графику</span><Progress value={p.expectedPct} color="bg-slate-400" /><span className="w-10 text-right text-sm font-bold tabular-nums">{p.expectedPct}%</span></div>
          </div>
          <p className="mt-3 text-sm">
            {p.forecast === null ? (
              <>Отметь первые пункты роадмапа — и я посчитаю прогноз даты финиша.</>
            ) : (
              <>
                Прогноз финиша: <b>{p.forecast.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}</b>{' '}
                <span className={ahead ? 'font-semibold text-emerald-700' : 'font-semibold text-amber-700'}>
                  ({ahead ? `раньше плана на ${p.deltaDays} дн.` : `позже плана на ${-p.deltaDays!} дн.`})
                </span>
              </>
            )}
          </p>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-sm"><span className="font-bold text-slate-600">Часы по неделям</span><span className="text-xs text-slate-500">цель {p.target} ч</span></div>
          <div className="relative flex h-28 items-stretch gap-1.5">
            <div className="absolute inset-x-0 border-t border-dashed border-amber-400" style={{ bottom: `${(p.target / max) * 100}%` }} />
            {p.weeks.map((w, i) => (
              <div key={i} className="flex flex-1 flex-col items-center justify-end" title={`Неделя с ${w.label}: ${w.hours} ч`}>
                <span className="mb-0.5 text-[10px] tabular-nums text-slate-500">{w.hours || ''}</span>
                <div className={`w-full rounded-t transition-all duration-700 ${w.hours >= p.target ? 'bg-mint' : 'bg-slate-300'}`} style={{ height: `${Math.max(2, (w.hours / max) * 100)}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-1 flex gap-1.5">{p.weeks.map((w, i) => <span key={i} className="flex-1 text-center text-[10px] text-slate-400">{w.label}</span>)}</div>
        </div>
      </div>
    </Card>
  );
}
