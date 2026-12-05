import { useRef, useState } from 'react';
import { useStore, setState, getState, replaceState, resetState, type State } from '../lib/store';
import { Button, Card, Page } from '../components/ui';
import { SyncCard } from '../components/SyncCard';
import { ProfileCard, ReminderCard, InstallCard, TelegramCard, StorageCard } from '../components/SettingsCards';

export default function Settings() {
  const s = useStore((x) => x);
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `findata-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  const importJson = async (f: File) => {
    try {
      const data = JSON.parse(await f.text()) as State;
      if (data.version !== 1) throw new Error('неизвестный формат');
      replaceState(data);
      setMsg('Прогресс восстановлен ✓');
    } catch (e) {
      setMsg('Не удалось импортировать: ' + (e as Error).message);
    }
  };

  return (
    <Page title="Настройки и бэкап" subtitle="Войди по email, чтобы прогресс автоматически синхронизировался между всеми устройствами. Экспорт JSON — дополнительный бэкап.">
      <div className="grid gap-5 md:grid-cols-2">
        <SyncCard />
        <ProfileCard />
        <InstallCard />
        <TelegramCard />
        <ReminderCard />
        <StorageCard />
        <Card>
          <h3 className="mb-3 text-lg font-extrabold">Программа</h3>
          <label className="block text-sm font-semibold">Дата старта</label>
          <input type="date" value={s.startDate} onChange={(e) => setState((x) => ({ ...x, startDate: e.target.value }))} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
          <label className="mt-4 block text-sm font-semibold">Трек</label>
          <div className="mt-1 flex rounded-xl border border-line p-1">
            {(['standard', 'intensive'] as const).map((t) => (
              <button key={t} onClick={() => setState((x) => ({ ...x, track: t }))} className={`flex-1 rounded-lg py-2 text-sm font-bold ${s.track === t ? 'bg-ink text-white' : ''}`}>
                {t === 'standard' ? 'Стандарт · 20 нед. · 20–25 ч' : 'Интенсив · 16 нед. · 35–40 ч'}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-slate-500">Текущая неделя на дашборде считается от даты старта.</p>
        </Card>
        <Card>
          <h3 className="mb-3 text-lg font-extrabold">Бэкап прогресса</h3>
          <div className="flex flex-wrap gap-2">
            <Button onClick={exportJson}>⬇ Экспорт JSON</Button>
            <Button variant="ghost" onClick={() => file.current?.click()}>⬆ Импорт JSON</Button>
            <input ref={file} type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
          </div>
          {msg && <p className="mt-2 text-sm font-semibold">{msg}</p>}
          <hr className="my-5 border-line" />
          <h3 className="mb-2 font-extrabold text-rose-700">Сбросить всё</h3>
          <p className="mb-2 text-sm text-slate-600">Удалит весь прогресс, дневник, отклики и заметки в этом браузере. Сначала сделай экспорт.</p>
          <Button variant="danger" onClick={() => { if (confirm('Точно удалить весь прогресс? Это нельзя отменить.')) { resetState(); setMsg('Прогресс сброшен'); } }}>Сбросить прогресс</Button>
        </Card>
      </div>
    </Page>
  );
}
