import { useState } from 'react';
import { useSync, signIn, signOut, syncNow, verifyCode } from '../lib/sync';
import { Button, Card } from './ui';
import { safeSet } from '../lib/safeStorage';

export const STATUS_TEXT: Record<string, string> = {
  off: 'Синхронизация выключена',
  syncing: 'Синхронизирую…',
  saved: 'Сохранено в облаке',
  offline: 'Нет интернета — сохраню позже',
  error: 'Ошибка синхронизации',
};

export function SyncCard() {
  const sync = useSync();
  const PENDING = 'fda-pending-email';
  const [email, setEmail] = useState(() => localStorage.getItem(PENDING) ?? '');
  const [sent, setSent] = useState(() => !!localStorage.getItem(PENDING));
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function send() {
    setErr('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Введите корректный email');
    setBusy(true);
    try {
      await signIn(email.trim());
      safeSet(PENDING, email.trim());
      setSent(true);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    setErr('');
    if (!/^\d{6,8}$/.test(code.replace(/\s/g, ''))) return setErr('Код — 6 цифр из письма');
    setBusy(true);
    try {
      await verifyCode(email.trim(), code);
      localStorage.removeItem(PENDING);
      setSent(false);
      setCode('');
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="md:col-span-2">
      <h3 className="mb-1 text-lg font-extrabold">☁️ Синхронизация между устройствами</h3>
      {sync.email ? (
        <>
          <p className="text-[15px]">
            Вход выполнен: <b>{sync.email}</b>. Прогресс автоматически сохраняется в облаке и подтягивается на всех устройствах, где ты вошёл.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${sync.status === 'saved' ? 'bg-emerald-100 text-emerald-800' : sync.status === 'error' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'}`}>
              {STATUS_TEXT[sync.status]}
              {sync.status === 'saved' && sync.lastSync && ` · ${new Date(sync.lastSync).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`}
            </span>
            <Button variant="ghost" onClick={() => void syncNow()}>↻ Синхронизировать сейчас</Button>
            <Button variant="ghost" onClick={() => void signOut()}>Выйти</Button>
          </div>
          {sync.error && <p className="mt-2 text-sm text-rose-700">{sync.error}</p>}
        </>
      ) : sent ? (
        <>
          <p className="text-[15px]">
            📬 Письмо отправлено на <b>{email}</b> (проверь «Спам»). Введи <b>код из письма</b> — так вход работает на любом устройстве. Ссылка из письма тоже сработает, если открыть её в этом же браузере.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void confirm()}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              className="code w-40 rounded-xl border border-line px-3 py-2 text-lg tracking-widest outline-none focus:border-mint"
            />
            <Button onClick={() => void confirm()} disabled={busy}>{busy ? 'Проверяю…' : 'Войти'}</Button>
            <Button variant="ghost" onClick={() => void send()} disabled={busy}>Отправить ещё раз</Button>
            <Button variant="ghost" onClick={() => { localStorage.removeItem(PENDING); setSent(false); setCode(''); setErr(''); }}>Другой email</Button>
          </div>
          {(err || sync.error) && <p className="mt-2 text-sm text-rose-700">{err || sync.error}</p>}
        </>
      ) : (
        <>
          <p className="text-[15px] text-slate-600">
            Войди по email один раз на каждом устройстве — дальше прогресс, дневник, отклики и заметки синхронизируются сами. Пароль не нужен: придёт письмо с кодом для входа.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void send()}
              placeholder="you@example.com"
              className="min-w-64 flex-1 rounded-xl border border-line px-3 py-2 outline-none focus:border-mint"
            />
            <Button onClick={() => void send()} disabled={busy}>{busy ? 'Отправляю…' : 'Получить код для входа'}</Button>
          </div>
          {(err || sync.error) && <p className="mt-2 text-sm text-rose-700">{err || sync.error}</p>}
        </>
      )}
    </Card>
  );
}

export function SyncBadge() {
  const sync = useSync();
  const dot = { off: 'bg-slate-500', syncing: 'bg-amber-400 animate-pulse', saved: 'bg-emerald-400', offline: 'bg-amber-500', error: 'bg-rose-500' }[sync.status];
  return (
    <span className="flex items-center gap-2 text-[12px] text-slate-400">
      <span className={`h-2 w-2 rounded-full ${dot}`} />
      {sync.email ? STATUS_TEXT[sync.status] : 'Облако: войти для синхронизации'}
    </span>
  );
}
