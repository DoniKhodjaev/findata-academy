import { useState } from 'react';
import { useStore, setState, uid, today, toISO, journalStreak } from '../lib/store';
import { Button, Card, Page, Stat, fmt } from '../components/ui';

export default function Journal() {
  const journal = useStore((s) => s.journal);
  const [form, setForm] = useState({ date: today(), hours: 3, topics: '', note: '' });
  const byDay = new Map<string, number>();
  journal.forEach((e) => byDay.set(e.date, (byDay.get(e.date) ?? 0) + e.hours));
  const total = journal.reduce((a, e) => a + e.hours, 0);
  const week = (() => {
    let s = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      s += byDay.get(toISO(d)) ?? 0;
    }
    return s;
  })();

  // Тепловая карта: 21 неделя × 7 дней
  const start = new Date();
  start.setDate(start.getDate() - 20 * 7 - ((start.getDay() + 6) % 7));
  const weeks = Array.from({ length: 21 }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const dt = new Date(start);
      dt.setDate(start.getDate() + w * 7 + d);
      return toISO(dt);
    }),
  );

  const add = () => {
    if (!form.hours && !form.topics) return;
    setState((s) => ({ ...s, journal: [{ id: uid(), ...form }, ...s.journal].sort((a, b) => b.date.localeCompare(a.date)) }));
    setForm({ date: today(), hours: 3, topics: '', note: '' });
  };

  return (
    <Page title="Дневник обучения" subtitle="Честный учёт часов и короткая запись «что изучил» каждый день. Цель — 400–500 часов за программу.">
      <div className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Всего часов" value={fmt(total, 1)} sub="цель 400–500" />
        <Stat label="За 7 дней" value={fmt(week, 1)} sub="цель 20–25 ч (стандарт)" />
        <Stat label="Серия" value={`${journalStreak(journal)} дн. 🔥`} />
        <Stat label="Записей" value={journal.length} />
      </div>
      <Card className="mb-5 overflow-x-auto scrollbar-thin">
        <div className="mb-2 text-sm font-bold text-slate-500">Активность за 21 неделю</div>
        <div className="flex gap-1">
          {weeks.map((w, i) => (
            <div key={i} className="flex flex-col gap-1">
              {w.map((d) => {
                const h = byDay.get(d) ?? 0;
                const a = h === 0 ? 0 : Math.min(1, 0.25 + h / 6);
                return <div key={d} title={`${d}: ${h} ч`} className="h-4 w-4 rounded-[4px]" style={{ background: h ? `rgba(16,185,129,${a})` : '#ece8dc' }} />;
              })}
            </div>
          ))}
        </div>
      </Card>
      <Card className="mb-5">
        <h3 className="mb-3 text-lg font-extrabold">Новая запись</h3>
        <div className="grid gap-3 md:grid-cols-[160px_120px_1fr]">
          <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="rounded-xl border border-line px-3 py-2 text-sm" />
          <input type="number" step={0.5} min={0} value={form.hours} onChange={(e) => setForm({ ...form, hours: Number(e.target.value) })} className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Часы" />
          <input value={form.topics} onChange={(e) => setForm({ ...form, topics: e.target.value })} className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Темы: оконные функции, 5 задач DataLemur…" />
        </div>
        <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={3} className="mt-3 w-full rounded-xl border border-line px-3 py-2 text-sm" placeholder="Что понял, что было сложно, что повторить" />
        <Button className="mt-2" onClick={add}>Сохранить запись</Button>
      </Card>
      <div className="space-y-2">
        {journal.map((e) => (
          <Card key={e.id} className="p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-sm font-bold">{e.date}</span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">{e.hours} ч</span>
              <span className="font-semibold">{e.topics}</span>
              <button onClick={() => setState((s) => ({ ...s, journal: s.journal.filter((x) => x.id !== e.id) }))} className="ml-auto text-xs text-slate-400 hover:text-rose-600">удалить</button>
            </div>
            {e.note && <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{e.note}</p>}
          </Card>
        ))}
      </div>
    </Page>
  );
}
