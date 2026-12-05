import { useState } from 'react';
import { CERTS, TIER_LABEL, PROJECTS, POST_IDEAS, TEMPLATES, INTERVIEW, JOB_STAGES, type Cert } from '../data/career';
import { useStore, setState, uid, today, type CertStatus, type JobStage, type State } from '../lib/store';
import { Badge, Button, Card, Page, Progress, Check, Stat, Tabs, pct } from '../components/ui';
import { WeeklyPost } from '../components/WeeklyPost';

const STATUS: { id: CertStatus; label: string; tone: 'slate' | 'amber' | 'green' | 'rose' }[] = [
  { id: 'todo', label: 'Впереди', tone: 'slate' },
  { id: 'progress', label: 'В процессе', tone: 'amber' },
  { id: 'done', label: 'Получен ✓', tone: 'green' },
  { id: 'skip', label: 'Пропускаю', tone: 'rose' },
];

export function Certs() {
  const certs = useStore((s) => s.certs);
  const done = CERTS.filter((c) => certs[c.id]?.status === 'done').length;
  const setStatus = (id: string, status: CertStatus) =>
    setState((s) => ({ ...s, certs: { ...s.certs, [id]: { ...s.certs[id], status, date: status === 'done' ? today() : s.certs[id]?.date } } }));
  return (
    <Page title="Сертификаты" subtitle="Набор к концу 5-го месяца: PL-300, Google Data Analytics, HackerRank SQL Advanced, Kaggle, freeCodeCamp. Цены — ориентир, проверяй на официальных страницах.">
      <div className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Получено" value={`${done}/${CERTS.length}`} />
        <Stat label="В процессе" value={CERTS.filter((c) => certs[c.id]?.status === 'progress').length} />
        <Stat label="PL-300" value={certs['pl-300']?.status === 'done' ? '✅' : '⏳'} sub="главный сертификат" />
        <Stat label="Financial Aid" value="Coursera" sub="подай заявки в неделю 0" />
      </div>
      {(Object.keys(TIER_LABEL) as Cert['tier'][]).map((tier) => (
        <section key={tier} className="mb-6">
          <h2 className="mb-2 text-lg font-extrabold">{TIER_LABEL[tier]}</h2>
          <Card className="divide-y divide-line p-0">
            {CERTS.filter((c) => c.tier === tier).map((c) => {
              const st = certs[c.id]?.status ?? 'todo';
              return (
                <div key={c.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <a href={c.url} target="_blank" rel="noreferrer" className="font-bold hover:text-emerald-700">{c.name} ↗</a>
                      <span className="text-amber-500">{'★'.repeat(c.priority)}<span className="text-slate-300">{'★'.repeat(3 - c.priority)}</span></span>
                    </div>
                    <div className="text-sm text-slate-500">{c.provider} · {c.cost} · {c.week}{c.note && ` · ${c.note}`}</div>
                  </div>
                  <select value={st} onChange={(e) => setStatus(c.id, e.target.value as CertStatus)} className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm font-semibold">
                    {STATUS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </div>
              );
            })}
          </Card>
        </section>
      ))}
    </Page>
  );
}

export function Portfolio() {
  const projects = useStore((s) => s.projects);
  const get = (id: string) => projects[id] ?? { status: 'todo' as const, checks: {} };
  const update = (id: string, fn: (p: State['projects'][string]) => State['projects'][string]) =>
    setState((s) => ({ ...s, projects: { ...s.projects, [id]: fn(s.projects[id] ?? { status: 'todo', checks: {} }) } }));
  return (
    <Page title="Портфолио" subtitle="8 проектов под бизнесы Uzum: маркетплейс, рассрочка, доставка, банк. Каждый — отдельный репозиторий с README: вопрос → данные → метод → выводы.">
      <div className="grid gap-5 lg:grid-cols-2">
        {PROJECTS.map((p) => {
          const st = get(p.id);
          const d = p.checklist.filter((_, i) => st.checks[i]).length;
          return (
            <Card key={p.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Проект {p.n} · {p.week}</div>
                  <h2 className="mt-1 text-lg font-extrabold">{p.title}</h2>
                  <div className="mt-1 flex flex-wrap gap-1.5"><Badge tone="sky">{p.stack}</Badge>{d === p.checklist.length && <Badge tone="green">готово</Badge>}</div>
                </div>
                <span className="text-sm font-bold tabular-nums">{pct(d, p.checklist.length)}%</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{p.goal}</p>
              <Progress value={pct(d, p.checklist.length)} className="mt-3" />
              <div className="mt-2">
                {p.checklist.map((c, i) => (
                  <Check key={i} checked={!!st.checks[i]} onChange={() => update(p.id, (x) => ({ ...x, checks: { ...x.checks, [i]: !x.checks[i] } }))}>{c}</Check>
                ))}
              </div>
              <input
                value={st.repo ?? ''}
                onChange={(e) => update(p.id, (x) => ({ ...x, repo: e.target.value }))}
                placeholder="Ссылка на репозиторий GitHub"
                className="mt-3 w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-mint"
              />
            </Card>
          );
        })}
      </div>
    </Page>
  );
}

export function Brand() {
  const brand = useStore((s) => s.brand);
  const done = useStore((s) => s.done);
  const [copied, setCopied] = useState<number | null>(null);
  const goals = { posts: 40, connections: 500, followers: 300, commits: 150, inbound: 10 };
  const labels: Record<keyof typeof goals, string> = { posts: 'Постов в LinkedIn', connections: 'Контактов LinkedIn', followers: 'Подписчиков Telegram', commits: 'Коммитов GitHub', inbound: 'Входящих от рекрутеров' };
  const linkedin = [
    'Деловое фото на светлом фоне',
    'Обложка: свой дашборд + «Finance Data Analyst»',
    'Headline: Finance Data Analyst | SQL · Power BI · Python · Excel | Fintech & E-commerce',
    'About: кто ты → что умеешь (с цифрами) → что ищешь',
    'Featured: 3 проекта + платформа',
    'Все сертификаты в Licenses & certifications',
    'Open to Work — только для рекрутеров',
    'Профиль-README на GitHub и 6 закреплённых репозиториев',
    'Резюме на hh.uz (рус.) и в LinkedIn (англ.)',
    'Свой Telegram-канал создан',
  ];
  return (
    <Page title="Личный бренд" subtitle="Чтобы компания вышла на тебя сама: LinkedIn, Telegram, GitHub и офлайн-нетворкинг. Правило: каждый день 5 содержательных комментариев под постами людей из целевых компаний.">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {(Object.keys(goals) as (keyof typeof goals)[]).map((k) => (
          <Card key={k} className="p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">{labels[k]}</div>
            <input
              type="number"
              value={brand[k]}
              onChange={(e) => setState((s) => ({ ...s, brand: { ...s.brand, [k]: Math.max(0, Number(e.target.value)) } }))}
              className="mt-1 w-full bg-transparent text-2xl font-extrabold tabular-nums outline-none"
            />
            <Progress value={pct(brand[k], goals[k])} className="mt-1" />
            <div className="mt-1 text-xs text-slate-500">цель {goals[k]}</div>
          </Card>
        ))}
      </div>
      <WeeklyPost />
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="mb-2 text-lg font-extrabold">Чек-лист профилей</h3>
          {linkedin.map((t, i) => (
            <Check key={i} checked={!!done[`brand:${i}`]} onChange={() => setState((s) => ({ ...s, done: { ...s.done, [`brand:${i}`]: !s.done[`brand:${i}`] } }))}>{t}</Check>
          ))}
        </Card>
        <Card>
          <h3 className="mb-2 text-lg font-extrabold">Банк идей для постов</h3>
          {POST_IDEAS.map((t, i) => (
            <Check key={i} checked={!!done[`post:${i}`]} onChange={() => setState((s) => ({ ...s, done: { ...s.done, [`post:${i}`]: !s.done[`post:${i}`] } }))}>{t}</Check>
          ))}
        </Card>
      </div>
      <h2 className="mb-3 mt-8 text-lg font-extrabold">Шаблоны сообщений</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {TEMPLATES.map((t, i) => (
          <Card key={i}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-extrabold">{t.title}</h3>
              <Button variant="ghost" onClick={() => { navigator.clipboard.writeText(t.text); setCopied(i); setTimeout(() => setCopied(null), 1500); }}>{copied === i ? 'Скопировано ✓' : 'Копировать'}</Button>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-[14.5px] text-slate-700">{t.text}</p>
          </Card>
        ))}
      </div>
    </Page>
  );
}

export function Jobs() {
  const jobs = useStore((s) => s.jobs);
  const [tab, setTab] = useState<'crm' | 'questions'>('crm');
  const [form, setForm] = useState({ company: '', role: '', link: '', contact: '' });
  const [reveal, setReveal] = useState<Record<number, boolean>>({});
  const add = () => {
    if (!form.company.trim()) return;
    setState((s) => ({ ...s, jobs: [...s.jobs, { id: uid(), ...form, stage: 'wishlist', date: today() }] }));
    setForm({ company: '', role: '', link: '', contact: '' });
  };
  const move = (id: string, stage: JobStage) => setState((s) => ({ ...s, jobs: s.jobs.map((j) => (j.id === id ? { ...j, stage, date: today() } : j)) }));
  const remove = (id: string) => setState((s) => ({ ...s, jobs: s.jobs.filter((j) => j.id !== id) }));
  const applied = jobs.filter((j) => j.stage !== 'wishlist').length;
  const interviews = jobs.filter((j) => ['interview', 'offer'].includes(j.stage)).length;

  return (
    <Page title="Поиск работы" subtitle="CRM откликов и банк вопросов для собеседований. Цель недель 19–20: 10–15 откликов и 5 персональных сообщений в неделю.">
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'crm', label: '🎯 Отклики' }, { id: 'questions', label: '💬 Вопросы собеседований' }]} />
      {tab === 'crm' ? (
        <>
          <div className="mb-4 grid grid-cols-3 gap-4">
            <Stat label="Компаний в списке" value={jobs.length} />
            <Stat label="Откликов" value={applied} sub="цель 40+" />
            <Stat label="Интервью" value={interviews} sub="цель 2+" />
          </div>
          <Card className="mb-5">
            <div className="grid gap-2 md:grid-cols-[1fr_1fr_1fr_1fr_auto]">
              <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Компания (Uzum Bank…)" className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-mint" />
              <input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Позиция" className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-mint" />
              <input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="Ссылка на вакансию" className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-mint" />
              <input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="Контакт (рекрутер)" className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-mint" />
              <Button onClick={add}>+ Добавить</Button>
            </div>
          </Card>
          <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-thin">
            {JOB_STAGES.map((st) => {
              const list = jobs.filter((j) => j.stage === st.id);
              return (
                <div key={st.id} className="w-64 shrink-0 rounded-2xl bg-[#ece8dc]/60 p-2">
                  <div className="flex items-center justify-between px-2 py-1 text-sm font-extrabold"><span>{st.title}</span><span className="text-slate-500">{list.length}</span></div>
                  <div className="space-y-2">
                    {list.map((j) => (
                      <div key={j.id} className="rounded-xl border border-line bg-white p-3 text-sm">
                        <div className="font-bold">{j.company}</div>
                        {j.role && <div className="text-slate-600">{j.role}</div>}
                        {j.contact && <div className="text-xs text-slate-500">👤 {j.contact}</div>}
                        <div className="mt-1 text-xs text-slate-400">{j.date}{j.link && <> · <a href={j.link} target="_blank" rel="noreferrer" className="text-emerald-700 hover:underline">вакансия</a></>}</div>
                        <div className="mt-2 flex items-center gap-1">
                          <select value={j.stage} onChange={(e) => move(j.id, e.target.value as JobStage)} className="flex-1 rounded-lg border border-line px-1 py-1 text-xs">
                            {JOB_STAGES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                          </select>
                          <button onClick={() => remove(j.id)} className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Удалить">✕</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          {INTERVIEW.map((x, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-start gap-3">
                <Badge tone={x.cat === 'SQL' ? 'sky' : x.cat === 'Финансы' ? 'amber' : x.cat === 'Статистика' ? 'violet' : x.cat === 'Кейс' ? 'green' : 'rose'}>{x.cat}</Badge>
                <div className="flex-1">
                  <div className="font-bold">{x.q}</div>
                  {reveal[i] ? <p className="mt-1 text-[15px] text-slate-700">{x.a}</p> : <button onClick={() => setReveal({ ...reveal, [i]: true })} className="mt-1 text-sm font-semibold text-emerald-700 hover:underline">Ответь вслух, потом открой эталон →</button>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Page>
  );
}
