import { useEffect, useState } from 'react';
import { botInfo, myReminder, connectTelegram, updateReminder, disconnectTelegram, type BotInfo, type ReminderRow } from '../lib/telegram';
import { useStore, setState, getState, type PublicProfileSettings } from '../lib/store';
import { publishProfile, profileUrl, slugify } from '../lib/profile';
import { useSync } from '../lib/sync';
import { reminderIcs } from '../lib/today';
import { useInstall } from '../lib/pwa';
import { Button, Card } from './ui';
import { Mascot } from './Mascot';

function Field({ label, k, placeholder, area }: { label: string; k: keyof PublicProfileSettings; placeholder?: string; area?: boolean }) {
  const v = useStore((s) => s.profile?.[k]);
  const set = (val: string) => setState((s) => ({ ...s, profile: { ...s.profile, [k]: val } }));
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</span>
      {area ? (
        <textarea value={String(v ?? '')} onChange={(e) => set(e.target.value)} rows={3} placeholder={placeholder} className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-[15px] outline-none focus:border-mint" />
      ) : (
        <input value={String(v ?? '')} onChange={(e) => set(e.target.value)} placeholder={placeholder} className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-[15px] outline-none focus:border-mint" />
      )}
    </label>
  );
}

export function ProfileCard() {
  const profile = useStore((s) => s.profile);
  const sync = useSync();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const url = profile?.slug ? profileUrl(profile.slug) : '';

  async function publish(enabled: boolean) {
    setBusy(true);
    setMsg(null);
    setState((s) => ({ ...s, profile: { ...s.profile, enabled, slug: slugify(s.profile.slug) } }));
    try {
      await publishProfile(getState());
      setMsg({ ok: true, text: enabled ? 'Страница опубликована и будет обновляться сама при синхронизации ✅' : 'Страница скрыта.' });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="md:col-span-2">
      <div className="flex items-start gap-4">
        <Mascot pose="cheer" size={80} className="hidden shrink-0 sm:block" />
        <div className="flex-1">
          <h3 className="text-lg font-extrabold">🌐 Публичная страница «Мой путь» для рекрутеров</h3>
          <p className="mt-1 text-[15px] text-slate-600">
            Ссылка, на которой видно прогресс программы, навыки, сертификаты, выполненные практикумы и проекты. Ставь её в резюме, LinkedIn и Telegram — она обновляется сама при каждой синхронизации. Личные заметки, дневник и отклики на неё не попадают.
          </p>
        </div>
      </div>
      {!sync.email && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm">Сначала войдите в аккаунт в блоке «Синхронизация» — страница хранится в облаке.</p>}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <Field label="Имя и фамилия" k="name" placeholder="Имя Фамилия" />
        <Field label="Заголовок" k="headline" />
        <Field label="Адрес страницы (латиница)" k="slug" placeholder="name-analyst" />
        <Field label="Город" k="city" />
        <Field label="LinkedIn" k="linkedin" placeholder="https://linkedin.com/in/…" />
        <Field label="GitHub" k="github" placeholder="https://github.com/…" />
        <Field label="Telegram" k="telegram" placeholder="@username" />
        <Field label="Email для связи (необязательно)" k="email" placeholder="видят все, у кого есть ссылка" />
        <div className="md:col-span-2"><Field label="О себе (2–3 предложения)" k="about" area placeholder="Изучаю финансовую аналитику: SQL, Power BI, Python. Делаю проекты на данных маркетплейса и рассрочки…" /></div>
      </div>
      <label className="mt-3 flex items-center gap-2 text-[15px]">
        <input type="checkbox" checked={!!profile?.openToWork} onChange={() => setState((s) => ({ ...s, profile: { ...s.profile, openToWork: !s.profile.openToWork } }))} className="h-4 w-4 accent-emerald-600" />
        Показывать «Открыт к предложениям»
      </label>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button onClick={() => void publish(true)} disabled={busy || !sync.email}>{profile?.enabled ? '↻ Обновить страницу' : 'Опубликовать страницу'}</Button>
        {profile?.enabled && <Button variant="ghost" onClick={() => void publish(false)} disabled={busy}>Скрыть</Button>}
        {profile?.enabled && url && (
          <>
            <a href={url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-emerald-700 hover:underline">Открыть ↗</a>
            <Button variant="ghost" onClick={() => navigator.clipboard.writeText(url)}>Копировать ссылку</Button>
          </>
        )}
      </div>
      {url && <p className="mt-2 break-all font-mono text-xs text-slate-500">{url}</p>}
      {msg && <p className={`mt-2 text-sm font-semibold ${msg.ok ? 'text-emerald-700' : 'text-rose-700'}`}>{msg.text}</p>}
    </Card>
  );
}

export function ReminderCard() {
  const [time, setTime] = useState('19:00');
  function download() {
    const url = `${window.location.origin}${window.location.pathname}#/`;
    const blob = new Blob([reminderIcs(time, url)], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'findata-reminder.ics';
    a.click();
  }
  return (
    <Card>
      <h3 className="mb-1 text-lg font-extrabold">⏰ Ежедневное напоминание</h3>
      <p className="text-sm text-slate-600">Скачай файл календаря и открой его — напоминание появится в Google Календаре, на iPhone или Android каждый день, за 10 минут до начала, со ссылкой на план.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="rounded-xl border border-line px-3 py-2" />
        <Button onClick={download}>⬇ Скачать напоминание (.ics)</Button>
      </div>
      <p className="mt-2 text-xs text-slate-500">Google Календарь на компьютере: Настройки → Импорт и экспорт → Импорт.</p>
    </Card>
  );
}

export function InstallCard() {
  const inst = useInstall();
  const [done, setDone] = useState(false);
  return (
    <Card>
      <h3 className="mb-1 text-lg font-extrabold">📱 Приложение на телефон</h3>
      {inst.installed ? (
        <p className="text-sm text-emerald-700">Уже установлено — ты открыл платформу как приложение ✅</p>
      ) : (
        <>
          <p className="text-sm text-slate-600">Установи FinData на главный экран: иконка с Бари, полноэкранный режим, уроки и карточки работают без интернета.</p>
          {inst.canPrompt ? (
            <Button className="mt-3" onClick={async () => setDone(await inst.install())}>{done ? 'Установлено ✓' : 'Установить приложение'}</Button>
          ) : inst.ios ? (
            <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">iPhone: открой сайт в Safari → кнопка «Поделиться» → «На экран Домой».</p>
          ) : (
            <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">Android / Chrome: меню ⋮ → «Установить приложение» (или «Добавить на главный экран»). На компьютере — значок установки в адресной строке.</p>
          )}
        </>
      )}
    </Card>
  );
}

export function TelegramCard() {
  const sync = useSync();
  const [info, setInfo] = useState<BotInfo | null>(null);
  const [row, setRow] = useState<ReminderRow | null>(null);
  const [hour, setHour] = useState(19);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);

  const refresh = async () => {
    const r = await myReminder();
    setRow(r);
    if (r) setHour(r.hour);
    return r;
  };
  useEffect(() => { botInfo().then(setInfo); }, []);
  useEffect(() => { if (sync.email) void refresh(); }, [sync.email]);
  // После перехода в Telegram ждём, пока бот привяжет чат
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(async () => { const r = await refresh(); if (r?.chat_id) { setWaiting(false); setMsg('Telegram подключён ✅ Бари напишет в выбранный час.'); } }, 3000);
    return () => clearInterval(t);
  }, [waiting]);

  async function connect() {
    if (!info?.username) return;
    setBusy(true); setMsg('');
    try {
      const link = await connectTelegram(hour, info.username);
      window.open(link, '_blank', 'noopener');
      setWaiting(true);
      setMsg('Открылся Telegram — нажми там «Запустить» (Start). Подключение подтвердится здесь автоматически.');
    } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  }

  const connected = !!row?.chat_id;
  return (
    <Card>
      <div className="flex items-start gap-3">
        <Mascot pose="hello" size={64} className="shrink-0 animate-float" />
        <div>
          <h3 className="text-lg font-extrabold">💬 Напоминания в Telegram</h3>
          <p className="text-sm text-slate-600">Бари будет каждый день в выбранный час присылать план на сегодня, серию дней и число карточек к повторению. Команды бота: /today, /stop, /start.</p>
        </div>
      </div>
      {!info ? <p className="mt-3 text-sm text-slate-500">Проверяю бота…</p> : !info.configured ? (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm">Бот ещё не настроен: нужен токен от @BotFather в секретах Supabase (инструкция — в README, раздел «Telegram-бот»).</p>
      ) : !sync.email ? (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm">Войдите в аккаунт в блоке «Синхронизация» — напоминания привязываются к аккаунту.</p>
      ) : (
        <div className="mt-3 space-y-3">
          <label className="flex items-center gap-2 text-sm">
            <span className="font-semibold">Время (Ташкент):</span>
            <select value={hour} onChange={async (e) => { const h = Number(e.target.value); setHour(h); if (row) { await updateReminder({ hour: h }); await refresh(); } }} className="rounded-lg border border-line px-2 py-1.5">
              {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}
            </select>
          </label>
          {connected ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">{row!.enabled ? '✅ Подключён' : '⏸ На паузе'} · @{info.username}</span>
              <Button variant="ghost" onClick={async () => { await updateReminder({ enabled: !row!.enabled }); await refresh(); }}>{row!.enabled ? 'Пауза' : 'Включить'}</Button>
              <Button variant="ghost" onClick={async () => { await disconnectTelegram(); await refresh(); setMsg('Отключено.'); }}>Отключить</Button>
            </div>
          ) : (
            <Button onClick={() => void connect()} disabled={busy}>{waiting ? '⏳ Жду подтверждения из Telegram…' : 'Подключить Telegram'}</Button>
          )}
        </div>
      )}
      {msg && <p className="mt-2 text-sm font-semibold">{msg}</p>}
    </Card>
  );
}
