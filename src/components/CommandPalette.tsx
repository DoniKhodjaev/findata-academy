import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LESSONS, moduleById } from '../data/modules';
import { COURSES } from '../data/courses';
import { LABS } from '../data/practice';
import { BIG_PROJECTS } from '../data/bigProjects';
import { REFERENCE, REF_GROUPS } from '../data/reference';
import { SQL_TASKS } from '../data/sqlTasks';
import { QUIZZES } from '../data/quizzes';
import { WEEKS } from '../data/roadmap';

interface Hit { kind: string; title: string; sub?: string; to: string; icon: string }

const PAGES: Hit[] = [
  ['Дашборд', '/', '🏠'], ['Роадмап', '/roadmap', '🗺️'], ['Курсы', '/courses', '🎓'], ['Уроки', '/learn', '📚'], ['Большие проекты', '/projects', '🏗️'],
  ['Практикумы', '/practice', '📂'], ['SQL-песочница', '/sql', '🗄️'], ['Excel и калькуляторы', '/excel', '📗'], ['Python-песочница', '/python', '🐍'],
  ['Тесты', '/quiz', '✅'], ['Справочник и карточки', '/reference', '🧠'], ['Презентации', '/present', '🎤'], ['Сертификаты', '/certs', '🏅'],
  ['Портфолио', '/portfolio', '💼'], ['Личный бренд', '/brand', '📣'], ['Тренажёр собеседования', '/interview', '⏱️'], ['Поиск работы', '/jobs', '🎯'],
  ['Дневник', '/journal', '📓'], ['Уровень и достижения', '/achievements', '⭐'], ['Настройки', '/settings', '⚙️'],
].map(([title, to, icon]) => ({ kind: 'Раздел', title, to, icon }));

function buildIndex(): Hit[] {
  return [
    ...PAGES,
    ...COURSES.map((c) => ({ kind: 'Курс', title: c.title, sub: c.desc, to: `/courses/${c.id}`, icon: c.icon })),
    ...LESSONS.map((l) => ({ kind: 'Урок', title: l.title, sub: moduleById(l.module)?.title, to: `/learn/${l.id}`, icon: '📖' })),
    ...LABS.map((l) => ({ kind: 'Практикум', title: l.title, sub: l.tools, to: `/practice/${l.id}`, icon: '📂' })),
    ...BIG_PROJECTS.map((p) => ({ kind: 'Проект', title: p.title, sub: p.stack.join(' · '), to: `/projects/${p.id}`, icon: p.emoji })),
    ...QUIZZES.map((q) => ({ kind: 'Тест', title: q.title, to: `/quiz/${q.id}`, icon: q.icon })),
    ...WEEKS.map((w) => ({ kind: 'Неделя', title: `Неделя ${w.n}. ${w.title}`, to: `/roadmap/${w.n}`, icon: '🗓️' })),
    ...SQL_TASKS.map((t) => ({ kind: 'SQL-задача', title: t.title, sub: t.level, to: '/sql', icon: '🗄️' })),
    ...REFERENCE.map((r) => ({ kind: REF_GROUPS.find((g) => g.id === r.group)?.title ?? 'Справочник', title: r.name, sub: r.desc, to: '/reference', icon: '🧠' })),
  ];
}

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е');

/** Быстрый поиск по всей платформе: Ctrl+K (или Cmd+K). */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const nav = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const index = useMemo(buildIndex, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); }
      if (e.key === 'Escape') setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('fda-search', onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('fda-search', onOpen); };
  }, []);
  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => input.current?.focus(), 0); } }, [open]);

  const hits = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return PAGES.slice(0, 8);
    return index
      .map((h) => {
        const t = norm(h.title), sub = norm(h.sub ?? '');
        if (!words.every((w) => t.includes(w) || sub.includes(w))) return null;
        const score = (t.startsWith(words[0]) ? 0 : 1) + (words.every((w) => t.includes(w)) ? 0 : 2) + (h.kind === 'Раздел' || h.kind === 'Курс' ? -0.5 : 0);
        return { h, score };
      })
      .filter((x): x is { h: Hit; score: number } => !!x)
      .sort((a, b) => a.score - b.score)
      .slice(0, 12)
      .map((x) => x.h);
  }, [q, index]);

  if (!open) return null;
  const go = (h: Hit) => { setOpen(false); nav(h.to); };
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/40 p-4 pt-[12vh] backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div className="animate-pop w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-white shadow-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Поиск">
        <div className="flex items-center gap-2 border-b border-line px-4">
          <span className="text-lg">🔎</span>
          <input
            ref={input}
            value={q}
            onChange={(e) => { setQ(e.target.value); setI(0); }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(hits.length - 1, x + 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
              if (e.key === 'Enter' && hits[i]) go(hits[i]);
            }}
            placeholder="Урок, курс, практикум, функция, метрика…"
            className="w-full bg-transparent py-4 text-[16px] outline-none"
          />
          <kbd className="rounded border border-line px-1.5 text-xs text-slate-500">Esc</kbd>
        </div>
        <ul className="max-h-[55vh] overflow-y-auto p-2 scrollbar-thin">
          {hits.length === 0 && <li className="px-3 py-6 text-center text-slate-500">Ничего не найдено. Попробуй «NPV», «когорты», «DAX»…</li>}
          {hits.map((h, k) => (
            <li key={h.kind + h.title + k}>
              <button onMouseEnter={() => setI(k)} onClick={() => go(h)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left ${k === i ? 'bg-emerald-50' : ''}`}>
                <span className="w-6 text-center text-lg">{h.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{h.title}</span>
                  {h.sub && <span className="block truncate text-xs text-slate-500">{h.sub}</span>}
                </span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">{h.kind}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="border-t border-line px-4 py-2 text-xs text-slate-500">↑↓ — выбор · Enter — открыть · Ctrl+K — поиск из любого места</div>
      </div>
    </div>
  );
}

export const openSearch = () => window.dispatchEvent(new Event('fda-search'));
