import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../lib/store';
import { ACHIEVEMENTS, levelOf, unlocked, xpOf, LEVELS, XP_RULES, type Achievement } from '../lib/gamification';
import { celebrate } from '../lib/confetti';
import { Mascot } from './Mascot';
import { Card, Page, Progress } from './ui';
import { safeSet } from '../lib/safeStorage';

const SEEN_KEY = 'fda-ach-seen';

/** Следит за прогрессом и показывает тост при новом достижении или уровне. */
export function AchievementWatcher() {
  const s = useStore((x) => x);
  const ids = useMemo(() => unlocked(s).map((a) => a.id), [s]);
  const level = levelOf(xpOf(s)).n;
  const [queue, setQueue] = useState<{ icon: string; title: string; desc: string }[]>([]);
  const prevLevel = useRef<number | null>(null);

  useEffect(() => {
    let raw: string | null = null;
    try { raw = localStorage.getItem(SEEN_KEY); } catch { /* нет доступа */ }
    if (raw === null) {
      // Первый запуск: всё уже открытое считаем показанным, без лавины уведомлений
      safeSet(SEEN_KEY, JSON.stringify(ids));
      return;
    }
    const seen = new Set<string>(JSON.parse(raw));
    const fresh = ids.filter((id) => !seen.has(id));
    if (fresh.length) {
      fresh.forEach((id) => seen.add(id));
      safeSet(SEEN_KEY, JSON.stringify([...seen]));
      const items = fresh.map((id) => ACHIEVEMENTS.find((a) => a.id === id)!).map((a) => ({ icon: a.icon, title: `Достижение: ${a.title}`, desc: a.desc }));
      setQueue((q) => [...q, ...items]);
      celebrate(60);
    }
  }, [ids]);

  useEffect(() => {
    if (prevLevel.current !== null && level > prevLevel.current) {
      setQueue((q) => [...q, { icon: '⭐', title: `Новый уровень ${level}: ${LEVELS[level - 1].title}`, desc: 'Так держать — Бари гордится тобой!' }]);
      celebrate();
    }
    prevLevel.current = level;
  }, [level]);

  useEffect(() => {
    if (!queue.length) return;
    const t = setTimeout(() => setQueue((q) => q.slice(1)), 4200);
    return () => clearTimeout(t);
  }, [queue]);

  const cur = queue[0];
  if (!cur) return null;
  return (
    <div key={cur.title} role="status" aria-live="polite" className="toast-in fixed bottom-20 right-3 z-50 flex max-w-sm lg:bottom-5 lg:right-5 items-center gap-3 rounded-2xl border border-emerald-200 bg-white/95 p-3 pr-5 shadow-[0_20px_50px_-15px_rgba(16,185,129,0.45)] backdrop-blur">
      <Mascot pose="celebrate" size={64} className="shrink-0" />
      <div>
        <div className="font-extrabold">{cur.icon} {cur.title}</div>
        <div className="text-sm text-slate-600">{cur.desc}</div>
      </div>
      <button onClick={() => setQueue((q) => q.slice(1))} className="absolute right-2 top-1 text-slate-400 hover:text-slate-700" aria-label="Закрыть">×</button>
    </div>
  );
}

/** Уровень и опыт в меню. */
export function LevelBadge() {
  const s = useStore((x) => x);
  const lv = levelOf(xpOf(s));
  return (
    <Link to="/achievements" className="block rounded-xl bg-white/5 px-3 py-2 hover:bg-white/10">
      <div className="flex items-center justify-between text-[12px]">
        <span className="font-bold text-white">⭐ Ур. {lv.n} · {lv.title}</span>
        <span className="tabular-nums text-slate-400">{lv.xp} XP</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="shine h-full rounded-full bg-mint transition-all duration-700" style={{ width: `${lv.pct}%` }} />
      </div>
    </Link>
  );
}

function Badge({ a, got }: { a: Achievement; got: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 text-center transition ${got ? 'border-emerald-200 bg-white shadow-sm hover:-translate-y-0.5' : 'border-dashed border-line bg-paper/60 opacity-60'}`}>
      <div className={`text-4xl ${got ? '' : 'grayscale'}`}>{got ? a.icon : '🔒'}</div>
      <div className="mt-2 font-extrabold leading-tight">{a.title}</div>
      <div className="mt-1 text-xs text-slate-500">{a.desc}</div>
    </div>
  );
}

export default function AchievementsPage() {
  const s = useStore((x) => x);
  const xp = xpOf(s);
  const lv = levelOf(xp);
  const got = new Set(unlocked(s).map((a) => a.id));
  return (
    <Page title="Уровень и достижения" subtitle="Опыт начисляется за уроки, задачи, практикумы, тесты, шаги проектов, часы в дневнике, собеседования, сертификаты и курсы.">
      <Card className="border-ink bg-ink text-white">
        <div className="flex flex-wrap items-center gap-6">
          <Mascot pose={lv.n >= 3 ? 'celebrate' : 'cheer'} size={110} className="animate-float" />
          <div className="flex-1">
            <div className="text-sm font-semibold text-emerald-300">Уровень {lv.n}</div>
            <div className="text-3xl font-extrabold">{lv.title}</div>
            <div className="mt-3 flex items-center gap-3">
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/15"><div className="shine h-full rounded-full bg-mint transition-all duration-700" style={{ width: `${lv.pct}%` }} /></div>
              <span className="shrink-0 text-sm font-bold tabular-nums">{xp}{lv.next ? ` / ${lv.next}` : ''} XP</span>
            </div>
            {lv.next && <div className="mt-1 text-sm text-slate-400">До уровня «{LEVELS[lv.n].title}» — {lv.next - xp} XP</div>}
          </div>
        </div>
      </Card>
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <div className="mb-3 flex items-center gap-3"><h2 className="text-lg font-extrabold">Достижения</h2><span className="text-sm text-slate-500">{got.size}/{ACHIEVEMENTS.length}</span></div>
          <Progress value={(got.size / ACHIEVEMENTS.length) * 100} className="mb-4" />
          <div className="stagger grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {ACHIEVEMENTS.map((a) => <Badge key={a.id} a={a} got={got.has(a.id)} />)}
          </div>
        </div>
        <Card className="h-fit">
          <h3 className="mb-2 font-extrabold">Как получить опыт</h3>
          <ul className="space-y-1.5 text-sm">
            <li>📖 Урок — <b>{XP_RULES.lesson} XP</b></li>
            <li>🧩 Задача (SQL, Excel, Python) — <b>{XP_RULES.task} XP</b></li>
            <li>📂 Практикум — <b>{XP_RULES.lab} XP</b></li>
            <li>✅ Тест на 80%+ — <b>{XP_RULES.quizAce} XP</b></li>
            <li>🏗️ Шаг большого проекта — <b>{XP_RULES.projectStep} XP</b></li>
            <li>⏱️ Час в дневнике — <b>{XP_RULES.hour} XP</b></li>
            <li>🎯 Раунд собеседования — <b>{XP_RULES.interview} XP</b></li>
            <li>🏅 Сертификат — <b>{XP_RULES.cert} XP</b></li>
            <li>🎓 Курс на 100% — <b>{XP_RULES.course} XP</b></li>
          </ul>
        </Card>
      </div>
    </Page>
  );
}
