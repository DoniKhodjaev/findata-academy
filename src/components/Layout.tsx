import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { SyncBadge } from './SyncCard';
import { AchievementWatcher, LevelBadge } from './Gamification';
import { CommandPalette, openSearch } from './CommandPalette';
import { Onboarding } from './Onboarding';
import { useStorageFull } from '../lib/safeStorage';

const NAV: { group: string; items: { to: string; label: string; icon: string }[] }[] = [
  {
    group: 'Путь',
    items: [
      { to: '/', label: 'Дашборд', icon: '🏠' },
      { to: '/roadmap', label: 'Роадмап 20 недель', icon: '🗺️' },
      { to: '/courses', label: 'Курсы', icon: '🎓' },
      { to: '/learn', label: 'Уроки', icon: '📚' },
      { to: '/projects', label: 'Большие проекты', icon: '🏗️' },
    ],
  },
  {
    group: 'Практика',
    items: [
      { to: '/practice', label: 'Практикумы с файлами', icon: '📂' },
      { to: '/sql', label: 'SQL-песочница', icon: '🗄️' },
      { to: '/excel', label: 'Excel и калькуляторы', icon: '📗' },
      { to: '/python', label: 'Python-песочница', icon: '🐍' },
      { to: '/quiz', label: 'Тесты', icon: '✅' },
      { to: '/reference', label: 'Справочник и карточки', icon: '🧠' },
      { to: '/present', label: 'Презентации', icon: '🎤' },
    ],
  },
  {
    group: 'Карьера',
    items: [
      { to: '/certs', label: 'Сертификаты', icon: '🏅' },
      { to: '/portfolio', label: 'Портфолио', icon: '💼' },
      { to: '/resume', label: 'Резюме', icon: '📄' },
      { to: '/brand', label: 'Личный бренд', icon: '📣' },
      { to: '/interview', label: 'Тренажёр собеседования', icon: '⏱️' },
      { to: '/jobs', label: 'Поиск работы', icon: '🎯' },
      { to: '/journal', label: 'Дневник', icon: '📓' },
    ],
  },
];

export function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [loc.pathname]);

  const nav = (
    <nav className="flex h-full flex-col gap-5 overflow-y-auto px-3 py-5 scrollbar-thin">
      <NavLink to="/" className="flex items-center gap-2.5 px-2">
        <img src={`${import.meta.env.BASE_URL}icons/favicon-64.png`} alt="Бари" className="h-9 w-9 rounded-lg shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_6px_18px_-6px_rgba(52,211,153,0.6)] transition-transform duration-300 hover:rotate-[-6deg] hover:scale-110" />
        <div>
          <div className="text-[15px] font-extrabold leading-tight text-white">FinData Academy</div>
          <div className="text-[11px] font-medium text-slate-400">Finance Data Analyst · 20 недель</div>
        </div>
      </NavLink>
      <button onClick={openSearch} className="mx-1 flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left text-[13px] text-slate-400 hover:bg-white/10 hover:text-white">
        🔎 <span className="flex-1">Поиск…</span><kbd className="rounded border border-white/20 px-1 text-[10px]">Ctrl K</kbd>
      </button>
      <div className="mx-1"><LevelBadge /></div>
      {NAV.map((g) => (
        <div key={g.group}>
          <div className="mb-1 px-2 text-[11px] font-bold uppercase tracking-widest text-slate-500">{g.group}</div>
          {g.items.map((i) => (
            <NavLink
              key={i.to}
              to={i.to}
              end={i.to === '/'}
              className={({ isActive }) =>
                `nav-item flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[14px] font-semibold ${
                  isActive ? 'active' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <span className="w-5 text-center">{i.icon}</span>
              {i.label}
            </NavLink>
          ))}
        </div>
      ))}
      <div className="mt-auto space-y-2">
        <NavLink to="/settings" className="block px-2"><SyncBadge /></NavLink>
        <NavLink to="/settings" className={({ isActive }) => `flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[14px] font-semibold ${isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}>
          <span className="w-5 text-center">⚙️</span>Настройки и бэкап
        </NavLink>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-full">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-ink bg-[radial-gradient(400px_260px_at_0%_0%,rgba(16,185,129,0.14),transparent_70%)] lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 animate-[fade-in_0.2s_ease-out] bg-black/40 backdrop-blur-[2px]" />
          <aside className="animate-[slide-in_0.25s_ease-out] absolute inset-y-0 left-0 w-72 bg-ink" onClick={(e) => e.stopPropagation()}>
            {nav}
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-bold" aria-label="Меню">
            ☰
          </button>
          <span className="flex-1 font-extrabold">FinData Academy</span>
          <button onClick={openSearch} className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm" aria-label="Поиск">🔎</button>
        </header>
        <StorageWarning />
        <main key={loc.pathname} className="page-enter flex-1 pb-20 lg:pb-0">{children}</main>
        <nav className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Нижнее меню">
          {[
            { to: '/', icon: '🏠', label: 'Сегодня' },
            { to: '/courses', icon: '🎓', label: 'Курсы' },
            { to: '/practice', icon: '📂', label: 'Практика' },
            { to: '/reference', icon: '🧠', label: 'Карточки' },
          ].map((i) => (
            <NavLink key={i.to} to={i.to} end={i.to === '/'} className={({ isActive }) => `group relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold transition-colors ${isActive ? 'text-emerald-700' : 'text-slate-500'}`}>
              {({ isActive }) => (<><span className={`text-lg leading-none transition-transform duration-300 ${isActive ? '-translate-y-0.5 scale-110' : 'group-active:scale-90'}`}>{i.icon}</span>{i.label}{isActive && <span className="animate-pop absolute bottom-0.5 h-1 w-1 rounded-full bg-emerald-600" />}</>)}
            </NavLink>
          ))}
          <button onClick={() => setOpen(true)} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold text-slate-500"><span className="text-lg leading-none">☰</span>Ещё</button>
        </nav>
        <AchievementWatcher />
        <CommandPalette />
        <Onboarding />
      </div>
    </div>
  );
}

function StorageWarning() {
  const full = useStorageFull();
  if (!full) return null;
  return (
    <div className="no-print border-b border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900">
      ⚠️ Память браузера для этого сайта переполнена — изменения не сохраняются на этом устройстве (если ты вошёл, они сохраняются в облаке).{' '}
      <NavLink to="/settings" className="font-bold underline">Что занимает место →</NavLink>
    </div>
  );
}
