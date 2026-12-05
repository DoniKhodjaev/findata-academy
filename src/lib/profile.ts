import { supabase } from './supabase';
import type { State } from './store';
import { WEEKS, weekKeys } from '../data/roadmap';
import { CERTS, PROJECTS } from '../data/career';
import { LABS } from '../data/practice';
import { BIG_PROJECTS } from '../data/bigProjects';
import { overall, skills, labsDone } from './progress';
import { journalStreak } from './store';
import { isCorrect } from './answers';
import { PRACTICE_ANSWERS } from '../data/practice';
import { safeUrl, telegramUrl, mailtoUrl } from './safeUrl';

/** Снимок прогресса для публичной страницы «Мой путь». Только то, что не жалко показать рекрутеру. */
export interface ProfileSnapshot {
  name: string;
  headline: string;
  about: string;
  city: string;
  links: { linkedin?: string; github?: string; telegram?: string; email?: string };
  openToWork: boolean;
  startDate: string;
  roadmapPct: number;
  weeks: { n: number; title: string; pct: number }[];
  hours: number;
  streak: number;
  tasks: number;
  labs: { title: string; tools: string }[];
  labsTotal: number;
  certs: { name: string; provider: string; date?: string }[];
  projects: { title: string; stack: string; repo?: string; status: string }[];
  bigProjects: { title: string; pct: number; repo?: string }[];
  skills: { k: string; v: number }[];
  updatedAt: string;
}

export function buildSnapshot(s: State): ProfileSnapshot {
  const o = overall(s);
  const p = s.profile;
  const labsList = LABS.filter((lab) => {
    const ok = lab.questions.every((q) => isCorrect(q, PRACTICE_ANSWERS[lab.id]?.[q.id], s.practice?.[`${lab.id}:${q.id}`]) === true);
    return ok && (!lab.upload || !!s.uploads?.[lab.id]?.ok);
  });
  return {
    name: p.name.trim(),
    headline: p.headline.trim(),
    about: p.about.trim(),
    city: p.city.trim(),
    links: {
      linkedin: safeUrl(p.linkedin),
      github: safeUrl(p.github),
      telegram: telegramUrl(p.telegram) ? p.telegram.trim() : undefined,
      email: mailtoUrl(p.email) ? p.email.trim() : undefined,
    },
    openToWork: p.openToWork,
    startDate: s.startDate,
    roadmapPct: o.roadmapPct,
    weeks: WEEKS.map((w) => {
      const keys = weekKeys(w);
      return { n: w.n, title: w.title, pct: Math.round((keys.filter((k) => s.done[k]).length / keys.length) * 100) };
    }),
    hours: Math.round(o.hours),
    streak: journalStreak(s.journal),
    tasks: o.sql + o.excel + o.py,
    labs: labsList.map((l) => ({ title: l.title, tools: l.tools })),
    labsTotal: labsDone(s) >= 0 ? LABS.length : 0,
    certs: CERTS.filter((c) => s.certs[c.id]?.status === 'done').map((c) => ({ name: c.name, provider: c.provider, date: s.certs[c.id]?.date })),
    projects: PROJECTS.filter((pr) => s.projects[pr.id]?.status !== undefined || Object.values(s.projects[pr.id]?.checks ?? {}).some(Boolean)).map((pr) => {
      const st = s.projects[pr.id];
      const d = pr.checklist.filter((_, i) => st?.checks?.[i]).length;
      return { title: pr.title, stack: pr.stack, repo: safeUrl(st?.repo), status: d === pr.checklist.length ? 'готов' : `${Math.round((d / pr.checklist.length) * 100)}%` };
    }),
    bigProjects: BIG_PROJECTS.map((bp) => {
      const steps = bp.stages.flatMap((st) => st.steps);
      const d = steps.filter((x) => s.projectSteps?.[`${bp.id}:${x.id}`]).length;
      return { title: bp.title, pct: Math.round((d / steps.length) * 100), repo: safeUrl(s.notes[`bp-repo:${bp.id}`]) };
    }).filter((x) => x.pct > 0),
    skills: skills(s).map((x) => ({ k: x.k, v: Math.round(x.v) })),
    updatedAt: new Date().toISOString(),
  };
}

export const slugify = (v: string) =>
  v
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

export async function publishProfile(s: State): Promise<void> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error('Сначала войдите в аккаунт (синхронизация выше) — профиль хранится в облаке.');
  const slug = slugify(s.profile.slug);
  if (slug.length < 3) throw new Error('Адрес страницы: минимум 3 латинские буквы или цифры, например doniyor-analyst');
  const { error } = await supabase
    .from('findata_public_profiles')
    .upsert({ user_id: data.session.user.id, slug, is_public: s.profile.enabled, data: buildSnapshot(s) }, { onConflict: 'user_id' });
  if (error) {
    if (error.code === '23505') throw new Error('Этот адрес уже занят — выберите другой.');
    throw new Error(error.message);
  }
}

export async function fetchProfile(slug: string): Promise<ProfileSnapshot | null> {
  const { data, error } = await supabase.from('findata_public_profiles').select('data').eq('slug', slug).eq('is_public', true).maybeSingle();
  if (error) throw new Error(error.message);
  return (data?.data as ProfileSnapshot) ?? null;
}

export const profileUrl = (slug: string) => `${window.location.origin}${window.location.pathname}#/u/${slugify(slug)}`;
