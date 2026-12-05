import { useMemo, useState } from 'react';
import { REFERENCE, REF_GROUPS, type RefItem } from '../data/reference';
import { useStore, setState, today, toISO } from '../lib/store';
import { Badge, Button, Card, Page, Tabs } from '../components/ui';
import { Mascot } from '../components/Mascot';

const INTERVALS = [0, 1, 3, 7, 14, 30]; // дни для коробок Лейтнера 0..5

function addDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toISO(d);
}

function Flashcards() {
  const cards = useStore((s) => s.cards);
  const [group, setGroup] = useState<string>('all');
  const [flipped, setFlipped] = useState(false);
  const pool = REFERENCE.filter((r) => group === 'all' || r.group === group);
  const due = pool.filter((r) => !cards[r.id] || cards[r.id].due <= today());
  const card = due[0];
  const learned = pool.filter((r) => (cards[r.id]?.box ?? 0) >= 4).length;

  function answer(good: boolean) {
    if (!card) return;
    const box = good ? Math.min(5, (cards[card.id]?.box ?? 0) + 1) : 0;
    setState((s) => ({ ...s, cards: { ...s.cards, [card.id]: { box, due: addDays(good ? INTERVALS[box] : 0) } } }));
    setFlipped(false);
  }

  function exportAnki() {
    const lines = pool.map((r) => [r.name, `${r.desc}${r.syntax ? `<br><code>${r.syntax}</code>` : ''}${r.example ? `<br>${r.example}` : ''}`].map((x) => x.replace(/\t/g, ' ')).join('\t'));
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `findata-cards-${group}.txt`;
    a.click();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select value={group} onChange={(e) => { setGroup(e.target.value); setFlipped(false); }} className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold">
          <option value="all">Все темы</option>
          {REF_GROUPS.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
        </select>
        <Badge tone="amber">к повторению: {due.length}</Badge>
        <Badge tone="green">выучено: {learned}/{pool.length}</Badge>
        <Button variant="ghost" className="ml-auto" onClick={exportAnki}>⬇ Экспорт в Anki</Button>
      </div>
      {card ? (
        <Card className="min-h-64 cursor-pointer select-none p-8 text-center" >
          <div onClick={() => setFlipped((f) => !f)}>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400">{REF_GROUPS.find((g) => g.id === card.group)?.title} · {card.cat}</div>
            <div className="mt-4 font-mono text-2xl font-extrabold">{card.name}</div>
            {flipped ? (
              <div className="mt-5 space-y-2 text-[15px]">
                <p>{card.desc}</p>
                {card.syntax && <p className="font-mono text-sm text-emerald-800">{card.syntax}</p>}
                {card.example && <p className="font-mono text-sm text-slate-500">{card.example}</p>}
              </div>
            ) : (
              <p className="mt-6 text-sm text-slate-400">Вспомни, что это и как записывается. Нажми, чтобы перевернуть.</p>
            )}
          </div>
          {flipped && (
            <div className="mt-6 flex justify-center gap-3">
              <Button variant="danger" onClick={() => answer(false)}>Не помню</Button>
              <Button onClick={() => answer(true)}>Помню</Button>
            </div>
          )}
        </Card>
      ) : (
        <Card className="p-8 text-center"><Mascot pose="celebrate" size={120} className="mx-auto" /><p className="mt-2 font-semibold">На сегодня всё повторено. Возвращайся завтра!</p></Card>
      )}
      <p className="mt-3 text-center text-xs text-slate-500">Интервальное повторение (система Лейтнера): «помню» — карточка вернётся через 1 → 3 → 7 → 14 → 30 дней, «не помню» — сегодня ещё раз.</p>
    </div>
  );
}

function Item({ r }: { r: RefItem }) {
  return (
    <div className="border-b border-line py-3 last:border-0">
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="font-mono text-[15px] font-bold">{r.name}</span>
        <span className="text-xs text-slate-400">{r.cat}</span>
      </div>
      <p className="mt-0.5 text-[14.5px] text-slate-700">{r.desc}</p>
      {r.syntax && <p className="mt-1 font-mono text-[13px] text-emerald-800">{r.syntax}</p>}
      {r.example && <p className="mt-0.5 font-mono text-[13px] text-slate-500">{r.example}</p>}
    </div>
  );
}

export default function Reference() {
  const [tab, setTab] = useState<'ref' | 'cards'>('ref');
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('excel');
  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    return REFERENCE.filter((r) => (s ? `${r.name} ${r.desc} ${r.syntax ?? ''} ${r.cat}`.toLowerCase().includes(s) : r.group === group));
  }, [q, group]);
  return (
    <Page title="Справочник и карточки" subtitle={`${REFERENCE.length} формул, функций и метрик: Excel, финансы, кредитный риск, SQL, DAX, pandas, статистика.`}>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'ref', label: '📖 Справочник' }, { id: 'cards', label: '🧠 Карточки' }]} />
      {tab === 'cards' ? <Flashcards /> : (
        <>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск: XLOOKUP, NPV, LTV, оконные…" className="mb-4 w-full rounded-xl border border-line bg-white px-4 py-2.5 text-[15px] outline-none focus:border-mint" />
          {!q && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {REF_GROUPS.map((g) => (
                <button key={g.id} onClick={() => setGroup(g.id)} className={`rounded-full px-3 py-1 text-sm font-semibold ${group === g.id ? 'bg-ink text-white' : 'border border-line bg-white hover:bg-slate-50'}`}>{g.title}</button>
              ))}
            </div>
          )}
          <Card className="py-1">{items.length ? items.map((r) => <Item key={r.id} r={r} />) : <p className="py-4 text-slate-500">Ничего не найдено.</p>}</Card>
        </>
      )}
    </Page>
  );
}
