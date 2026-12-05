import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchProfile, type ProfileSnapshot } from '../lib/profile';
import { Badge, Card, Progress } from '../components/ui';
import { Mascot } from '../components/Mascot';
import { safeUrl, telegramUrl, mailtoUrl } from '../lib/safeUrl';

function Bar({ k, v }: { k: string; v: number }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-28 shrink-0 font-semibold">{k}</span>
      <Progress value={v} />
      <span className="w-10 shrink-0 text-right tabular-nums text-slate-500">{v}%</span>
    </div>
  );
}

/** Публичная страница «Мой путь» — для рекрутеров. Открывается без входа. */
export default function PublicProfile() {
  const { slug = '' } = useParams();
  const [p, setP] = useState<ProfileSnapshot | null | undefined>(undefined);
  const [err, setErr] = useState('');
  useEffect(() => {
    fetchProfile(slug).then(setP).catch((e) => setErr((e as Error).message));
  }, [slug]);
  useEffect(() => {
    if (p?.name) document.title = `${p.name} — Finance Data Analyst · путь обучения`;
  }, [p]);

  if (err) return <div className="mx-auto max-w-3xl p-10 text-rose-700">Не удалось загрузить профиль: {err}</div>;
  if (p === undefined) return <div className="mx-auto max-w-3xl p-10 text-slate-500">Загрузка…</div>;
  if (p === null)
    return (
      <div className="mx-auto max-w-xl p-10 text-center">
        <Mascot pose="oops" size={140} className="mx-auto" />
        <h1 className="mt-4 text-2xl font-extrabold">Профиль не найден</h1>
        <p className="mt-2 text-slate-600">Возможно, ссылка изменилась или владелец скрыл страницу.</p>
      </div>
    );

  const start = new Date(p.startDate);
  const days = Math.max(1, Math.round((Date.now() - start.getTime()) / 86400000));
  // Данные профиля пишет его владелец — доверять им нельзя: только http(s), t.me и mailto
  const links = [
    { label: 'LinkedIn', url: safeUrl(p.links?.linkedin) },
    { label: 'GitHub', url: safeUrl(p.links?.github) },
    { label: 'Telegram', url: telegramUrl(p.links?.telegram) },
    { label: 'Email', url: mailtoUrl(p.links?.email) },
  ].filter((l): l is { label: string; url: string } => !!l.url);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-8">
      <Card className="border-ink bg-ink text-white">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex-1">
            {p.openToWork && <Badge tone="green">Открыт к предложениям</Badge>}
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{p.name || 'Finance Data Analyst'}</h1>
            <p className="mt-1 text-lg text-emerald-300">{p.headline}</p>
            {p.city && <p className="mt-1 text-sm text-slate-400">📍 {p.city}</p>}
            {p.about && <p className="mt-3 max-w-2xl text-slate-200">{p.about}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {links.map((l) => (
                <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-white/10 px-4 py-2 text-sm font-bold hover:bg-white/20">{l.label} ↗</a>
              ))}
            </div>
          </div>
          <div className="text-center">
            <div className="text-5xl font-extrabold text-emerald-300">{p.roadmapPct}%</div>
            <div className="text-sm text-slate-400">программы пройдено</div>
            <div className="mt-1 text-xs text-slate-500">{days} дн. обучения · обновлено {new Date(p.updatedAt).toLocaleDateString('ru-RU')}</div>
          </div>
        </div>
      </Card>

      <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ['Часы практики', p.hours],
          ['Задач решено', p.tasks],
          ['Практикумов', `${p.labs.length}/${p.labsTotal}`],
          ['Сертификатов', p.certs.length],
        ].map(([l, v]) => (
          <Card key={String(l)} className="p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">{l}</div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums">{v}</div>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-lg font-extrabold">Навыки</h2>
          <div className="space-y-2">{p.skills.map((s) => <Bar key={s.k} k={s.k} v={s.v} />)}</div>
        </Card>
        <Card>
          <h2 className="mb-3 text-lg font-extrabold">🏅 Сертификаты</h2>
          {p.certs.length ? (
            <ul className="space-y-2">{p.certs.map((c) => <li key={c.name}><b>{c.name}</b> <span className="text-sm text-slate-500">· {c.provider}{c.date ? ` · ${c.date}` : ''}</span></li>)}</ul>
          ) : <p className="text-slate-500">В процессе получения.</p>}
        </Card>
      </div>

      {(p.bigProjects.length > 0 || p.projects.length > 0) && (
        <Card className="mt-5">
          <h2 className="mb-3 text-lg font-extrabold">💼 Проекты</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {p.bigProjects.map((b) => (
              <div key={b.title} className="rounded-xl border border-line p-3">
                <div className="font-bold">{b.title}</div>
                <div className="mt-1 flex items-center gap-2"><Progress value={b.pct} /><span className="text-xs tabular-nums">{b.pct}%</span></div>
                {safeUrl(b.repo) && <a href={safeUrl(b.repo)} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm font-semibold text-emerald-700 hover:underline">GitHub ↗</a>}
              </div>
            ))}
            {p.projects.map((b) => (
              <div key={b.title} className="rounded-xl border border-line p-3">
                <div className="font-bold">{b.title}</div>
                <div className="text-sm text-slate-500">{b.stack} · {b.status}</div>
                {safeUrl(b.repo) && <a href={safeUrl(b.repo)} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm font-semibold text-emerald-700 hover:underline">GitHub ↗</a>}
              </div>
            ))}
          </div>
        </Card>
      )}

      {p.labs.length > 0 && (
        <Card className="mt-5">
          <h2 className="mb-3 text-lg font-extrabold">📂 Выполненные практикумы на реальных данных</h2>
          <ul className="grid gap-2 md:grid-cols-2">{p.labs.map((l) => <li key={l.title} className="text-[15px]">✅ <b>{l.title}</b><div className="pl-6 text-xs text-slate-500">{l.tools}</div></li>)}</ul>
        </Card>
      )}

      <Card className="mt-5">
        <h2 className="mb-3 text-lg font-extrabold">🗺 Программа: 20 недель</h2>
        <div className="grid grid-cols-7 gap-1.5 md:grid-cols-[repeat(21,minmax(0,1fr))]">
          {p.weeks.map((w) => (
            <div key={w.n} title={`Неделя ${w.n}: ${w.title} — ${w.pct}%`} className="flex aspect-square items-center justify-center rounded-md text-[11px] font-bold" style={{ background: w.pct === 0 ? '#ece8dc' : `rgba(16,185,129,${0.2 + (w.pct / 100) * 0.8})`, color: w.pct > 60 ? 'white' : '#0f1b2d' }}>
              {w.n}
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">Excel и финансы → SQL (PostgreSQL, Oracle, ClickHouse) → Power BI и FP&A → Python и статистика → проекты и собеседования.</p>
      </Card>

      <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-500">
        <Mascot pose="hello" size={28} /> Страница обновляется автоматически по мере обучения · FinData Academy
      </p>
    </div>
  );
}
