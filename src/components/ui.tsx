import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Resource } from '../data/types';

export function Page({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 max-w-2xl text-[15px] text-slate-600">{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  const bg = /(^|\s)bg-/.test(className) ? '' : 'bg-white';
  const border = /(^|\s)border-(?!0)/.test(className) ? '' : 'border-line';
  return <div className={`rounded-2xl border ${border} ${bg} p-5 shadow-[0_1px_0_rgba(15,27,45,0.04)] ${className}`}>{children}</div>;
}

export function Progress({ value, className = '', color = 'bg-mint' }: { value: number; className?: string; color?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-200/70 ${className}`}>
      <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${v}%` }} />
    </div>
  );
}

export function Badge({ children, tone = 'slate' }: { children: ReactNode; tone?: 'slate' | 'green' | 'amber' | 'sky' | 'rose' | 'violet' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700',
    green: 'bg-emerald-100 text-emerald-800',
    amber: 'bg-amber-100 text-amber-800',
    sky: 'bg-sky-100 text-sky-800',
    rose: 'bg-rose-100 text-rose-800',
    violet: 'bg-violet-100 text-violet-800',
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled,
  className = '',
  type = 'button',
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'ghost' | 'dark' | 'danger';
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
}) {
  const v = {
    primary: 'bg-mint text-white hover:bg-emerald-600',
    dark: 'bg-ink text-white hover:bg-ink-2',
    ghost: 'bg-white border border-line text-ink hover:bg-slate-50',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${v[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="group flex cursor-pointer items-start gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-50">
      <input type="checkbox" checked={checked} onChange={onChange} className="mt-1 h-4 w-4 shrink-0 accent-emerald-600" />
      <span className={`text-[15px] ${checked ? 'text-slate-400 line-through' : ''}`}>{children}</span>
    </label>
  );
}

export function Md({ children }: { children: string }) {
  return (
    <div className="md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer">{children}</a> }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

const KIND: Record<string, string> = { course: '🎓', video: '📺', practice: '🛠', doc: '📖', book: '📚', tool: '🧰' };

export function ResourceList({ items }: { items: Resource[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((r) => (
        <li key={r.u + r.t}>
          <a href={r.u} target="_blank" rel="noreferrer" className="group flex items-center gap-2 rounded-lg px-2 py-1.5 text-[15px] hover:bg-emerald-50">
            <span>{KIND[r.k]}</span>
            <span className="font-medium group-hover:text-emerald-700">{r.t}</span>
            {r.ru && <Badge tone="sky">RU</Badge>}
            <span className="ml-auto text-slate-400 group-hover:text-emerald-600">↗</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <Card className="p-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-extrabold tabular-nums">{value}</div>
      {sub && <div className="mt-1 text-sm text-slate-500">{sub}</div>}
    </Card>
  );
}

export function Tabs<T extends string>({ value, onChange, tabs }: { value: T; onChange: (v: T) => void; tabs: { id: T; label: string }[] }) {
  return (
    <div className="mb-5 flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${value === t.id ? 'bg-ink text-white' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export const fmt = (n: number, d = 0) => n.toLocaleString('ru-RU', { maximumFractionDigits: d, minimumFractionDigits: d });
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
