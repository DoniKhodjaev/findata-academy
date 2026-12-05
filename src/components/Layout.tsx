import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { SyncBadge } from './SyncCard';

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
        <img src={`${import.meta.env.BASE_URL}icons/favicon-64.png`} alt="Бари" className="h-9 w-9 rounded-lg" />
        <div>
          <div className="text-[15px] font-extrabold leading-tight text-white">FinData Academy</div>
          <div className="text-[11px] font-medium text-slate-400">Finance Data Analyst · 20 недель</div>
        </div>
      </NavLink>
      {NAV.map((g) => (
        <div key={g.group}>
          <div className="mb-1 px-2 text-[11px] font-bold uppercase tracking-widest text-slate-500">{g.group}</div>
          {g.items.map((i) => (
            <NavLink
              key={i.to}
              to={i.to}
              end={i.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[14px] font-semibold transition ${
                  isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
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
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-ink lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <aside className="absolute inset-y-0 left-0 w-72 bg-ink" onClick={(e) => e.stopPropagation()}>
            {nav}
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-bold" aria-label="Меню">
            ☰
          </button>
          <span className="font-extrabold">FinData Academy</span>
        </header>
        <main key={loc.pathname} className="page-enter flex-1">{children}</main>
      </div>
    </div>
  );
}
