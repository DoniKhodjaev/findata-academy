import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, setState } from '../lib/store';
import { BIG_PROJECTS } from '../data/bigProjects';
import { LABS } from '../data/practice';
import { CERTS } from '../data/career';
import { COURSES } from '../data/courses';
import { skills } from '../lib/progress';
import { labsDone } from '../lib/progress';
import { counters } from '../lib/gamification';
import { safeUrl, telegramUrl } from '../lib/safeUrl';
import { courseProgress } from './Courses';
import { labStatus } from './Practice';
import { projectProgress } from './Projects';
import { Button, Card, Page, Tabs } from '../components/ui';
import { MascotSay } from '../components/Mascot';
import { plural } from '../lib/plural';

type Lang = 'ru' | 'en';

const EN_PROJECTS: Record<string, { title: string; pitch: string }> = {
  'bp-marketplace': { title: 'Marketplace analytics: from raw data to a CFO report', pitch: 'Built end-to-end marketplace analytics: SQL marts, cohort retention, half-year P&L and a CFO dashboard with recommendations worth ~UZS 18M per month.' },
  'bp-risk': { title: 'BNPL risk: scoring, vintages and collection efficiency', pitch: 'Analyzed a 5,000-loan installment portfolio: identified the worst vintage and channel, built a scoring model with a profit-based cut-off and evaluated collection channels.' },
  'bp-delivery': { title: 'Quick-commerce dark store unit economics', pitch: 'Calculated unit economics on 8,200 orders: contribution margin per order, courier cost, break-even volume and scenarios to reach profitability.' },
  'bp-macro': { title: 'Uzbekistan macro radar: automated data pipeline', pitch: 'Built a daily Airflow pipeline loading Central Bank FX rates into PostgreSQL and a public volatility dashboard.' },
  'bp-valuation': { title: 'Fintech DCF valuation and investment memo', pitch: 'Built a 5-year DCF model with WACC × g sensitivity and a 6-slide investment memo.' },
};

const T = {
  ru: { summary: 'О себе', skills: 'Навыки', projects: 'Проекты', certs: 'Сертификаты', courses: 'Обучение', labs: 'Практикумы на реальных данных', edu: 'Образование', langs: 'Языки', stack: 'Стек' },
  en: { summary: 'Summary', skills: 'Skills', projects: 'Projects', certs: 'Certifications', courses: 'Training', labs: 'Hands-on case studies', edu: 'Education', langs: 'Languages', stack: 'Stack' },
};

const SKILL_LINES = {
  ru: ['SQL (PostgreSQL, ClickHouse, Oracle): CTE, оконные функции, когорты, финансовая отчётность', 'Power BI: Power Query, модель «звезда», DAX, time intelligence', 'Excel: финансовые модели, Power Query, сводные, сценарии', 'Python: pandas, numpy, matplotlib, scikit-learn, Airflow', 'Статистика: A/B-тесты, проверка гипотез, регрессия', 'Финансы: P&L, FP&A, юнит-экономика, кредитный риск, DCF, МСФО'],
  en: ['SQL (PostgreSQL, ClickHouse, Oracle): CTEs, window functions, cohorts, financial reporting', 'Power BI: Power Query, star schema, DAX, time intelligence', 'Excel: financial modeling, Power Query, pivot tables, scenarios', 'Python: pandas, numpy, matplotlib, scikit-learn, Airflow', 'Statistics: A/B testing, hypothesis testing, regression', 'Finance: P&L, FP&A, unit economics, credit risk, DCF, IFRS'],
};

function Field({ k, label, placeholder, area }: { k: string; label: string; placeholder: string; area?: boolean }) {
  const v = useStore((s) => s.notes[k] ?? '');
  const set = (val: string) => setState((s) => ({ ...s, notes: { ...s.notes, [k]: val } }));
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</span>
      {area ? <textarea value={v} onChange={(e) => set(e.target.value)} rows={3} placeholder={placeholder} className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-sm" /> : <input value={v} onChange={(e) => set(e.target.value)} placeholder={placeholder} className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-sm" />}
    </label>
  );
}

/** Резюме собирается из профиля и реального прогресса на платформе. */
export default function Resume() {
  const s = useStore((x) => x);
  const [lang, setLang] = useState<Lang>('ru');
  const t = T[lang];
  const p = s.profile;
  const c = counters(s);
  const sk = skills(s);
  const strong = sk.filter((x) => x.v >= 30).map((x) => x.k);

  const projects = BIG_PROJECTS.map((bp) => ({ bp, pr: projectProgress(s, bp), repo: safeUrl(s.notes[`bp-repo:${bp.id}`]) })).filter((x) => x.pr.pct > 0).sort((a, b) => b.pr.pct - a.pr.pct);
  const labs = LABS.filter((l) => labStatus(s, l).done);
  const certs = CERTS.filter((x) => s.certs[x.id]?.status === 'done');
  const courses = COURSES.filter((x) => courseProgress(s, x).pct === 100);
  const contacts = [p.city, p.email, safeUrl(p.linkedin), safeUrl(p.github), telegramUrl(p.telegram)].filter(Boolean) as string[];

  const autoSummary =
    lang === 'ru'
      ? `Финансовый аналитик данных: SQL, Power BI, Excel, Python.${(() => { const parts = [c.hours >= 1 && `${plural(c.hours, ['час', 'часа', 'часов'])} практики`, c.tasks && plural(c.tasks, ['решённая задача', 'решённые задачи', 'решённых задач']), labsDone(s) && plural(labsDone(s), ['практикум', 'практикума', 'практикумов']) + ' на реальных данных', projects.length && plural(projects.length, ['проект', 'проекта', 'проектов']) + ' в портфолио'].filter(Boolean); return parts.length ? ' ' + parts.join(', ') + '.' : ''; })()} Фокус — финтех и e-commerce: P&L, юнит-экономика, кредитный риск.`
      : `Finance data analyst skilled in SQL, Power BI, Excel and Python.${(() => { const parts = [c.hours >= 1 && `${Math.round(c.hours)} hours of hands-on practice`, c.tasks && `${c.tasks} solved tasks`, labsDone(s) && `${labsDone(s)} real-data case studies`, projects.length && `${projects.length} portfolio project${projects.length > 1 ? 's' : ''}`].filter(Boolean); return parts.length ? ' ' + parts.join(', ') + '.' : ''; })()} Focus: fintech and e-commerce — P&L, unit economics, credit risk.`;
  const summary = (lang === 'ru' ? s.notes['resume-about'] : s.notes['resume-about-en'])?.trim() || autoSummary;

  return (
    <Page title="Резюме" subtitle="Собирается автоматически из профиля и реального прогресса: проекты, практикумы, сертификаты, курсы. Сохрани в PDF и отправляй — обновляй перед каждым откликом.">
      <div className="no-print grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Tabs value={lang} onChange={setLang} tabs={[{ id: 'ru', label: '🇷🇺 Русский' }, { id: 'en', label: '🇬🇧 English' }]} />
            <Button className="mb-5" onClick={() => window.print()}>🖨 Сохранить в PDF</Button>
          </div>
        </div>
        <Card className="mb-5 h-fit">
          <MascotSay pose="teach" size={56}>Имя и контакты — в <Link to="/settings" className="font-semibold text-emerald-700 underline">Настройках → «Мой путь»</Link>. Ниже — образование и языки.</MascotSay>
          <div className="mt-3 space-y-2">
            <Field k="resume-edu" label={lang === 'ru' ? 'Образование' : 'Education'} placeholder={lang === 'ru' ? 'ТГЭУ, экономика, 2026' : 'TSUE, Economics, 2026'} />
            <Field k="resume-langs" label={lang === 'ru' ? 'Языки' : 'Languages'} placeholder={lang === 'ru' ? 'Узбекский, русский — родные; английский — B2' : 'Uzbek, Russian — native; English — B2'} />
            <Field k={lang === 'ru' ? 'resume-about' : 'resume-about-en'} label={lang === 'ru' ? 'О себе (необязательно)' : 'Summary (optional)'} placeholder={autoSummary} area />
          </div>
        </Card>
      </div>

      <div className="print-sheet mx-auto max-w-[820px] rounded-2xl border border-line bg-white p-8 text-[14px] leading-relaxed text-ink shadow-sm">
        <h1 className="text-3xl font-extrabold">{p.name || (lang === 'ru' ? 'Имя Фамилия' : 'Your Name')}</h1>
        <div className="mt-1 text-[15px] font-semibold text-emerald-700">{lang === 'ru' ? p.headline : 'Finance Data Analyst | SQL · Power BI · Python · Excel'}</div>
        <div className="mt-1 flex flex-wrap gap-x-3 text-[13px] text-slate-600">{contacts.map((x) => <span key={x}>{x}</span>)}</div>

        <h2 className="mt-5 border-b border-line pb-1 text-sm font-extrabold uppercase tracking-wider">{t.summary}</h2>
        <p className="mt-2">{summary}</p>

        <h2 className="mt-5 border-b border-line pb-1 text-sm font-extrabold uppercase tracking-wider">{t.skills}</h2>
        <ul className="mt-2 list-disc space-y-0.5 pl-5">{SKILL_LINES[lang].map((x) => <li key={x}>{x}</li>)}</ul>
        {strong.length > 0 && lang === 'ru' && <p className="mt-1 text-[12px] text-slate-500">Сильнее всего по прогрессу на платформе: {strong.join(', ')}</p>}

        {projects.length > 0 && (
          <>
            <h2 className="mt-5 border-b border-line pb-1 text-sm font-extrabold uppercase tracking-wider">{t.projects}</h2>
            <div className="mt-2 space-y-3">
              {projects.map(({ bp, pr, repo }) => (
                <div key={bp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <b>{lang === 'ru' ? bp.title : EN_PROJECTS[bp.id].title}</b>
                    <span className="text-[12px] text-slate-500">{bp.stack.join(' · ')}{pr.pct < 100 ? (lang === 'ru' ? ' · в работе' : ' · in progress') : ''}</span>
                  </div>
                  <p>{lang === 'ru' ? bp.pitch : EN_PROJECTS[bp.id].pitch}</p>
                  {repo && <div className="text-[12px] text-emerald-700">{repo}</div>}
                </div>
              ))}
            </div>
          </>
        )}

        {labs.length > 0 && (
          <>
            <h2 className="mt-5 border-b border-line pb-1 text-sm font-extrabold uppercase tracking-wider">{t.labs}</h2>
            <ul className="mt-2 list-disc space-y-0.5 pl-5">{labs.map((l) => <li key={l.id}><b>{l.title}</b> — {l.tools}</li>)}</ul>
          </>
        )}

        {certs.length > 0 && (
          <>
            <h2 className="mt-5 border-b border-line pb-1 text-sm font-extrabold uppercase tracking-wider">{t.certs}</h2>
            <ul className="mt-2 list-disc space-y-0.5 pl-5">{certs.map((x) => <li key={x.id}>{x.name} — {x.provider}{s.certs[x.id]?.date ? `, ${s.certs[x.id]!.date!.slice(0, 7)}` : ''}</li>)}</ul>
          </>
        )}

        {courses.length > 0 && (
          <>
            <h2 className="mt-5 border-b border-line pb-1 text-sm font-extrabold uppercase tracking-wider">{t.courses}</h2>
            <ul className="mt-2 list-disc space-y-0.5 pl-5">{courses.map((x) => <li key={x.id}>FinData Academy — {x.title} (≈ {x.hours} {lang === 'ru' ? 'ч' : 'h'})</li>)}</ul>
          </>
        )}

        {(s.notes['resume-edu'] || s.notes['resume-langs']) && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {s.notes['resume-edu'] && <div><h2 className="border-b border-line pb-1 text-sm font-extrabold uppercase tracking-wider">{t.edu}</h2><p className="mt-2">{s.notes['resume-edu']}</p></div>}
            {s.notes['resume-langs'] && <div><h2 className="border-b border-line pb-1 text-sm font-extrabold uppercase tracking-wider">{t.langs}</h2><p className="mt-2">{s.notes['resume-langs']}</p></div>}
          </div>
        )}
      </div>
      <p className="no-print mt-3 text-center text-xs text-slate-500">Пустые разделы скрываются. Выполняй практикумы, проекты и курсы — резюме будет расти вместе с прогрессом.</p>
    </Page>
  );
}
