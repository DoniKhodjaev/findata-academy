import { useSyncExternalStore } from 'react';
import { safeSet } from './safeStorage';

/** Весь прогресс хранится в localStorage браузера. Экспорт/импорт — на странице «Настройки». */

export type CertStatus = 'todo' | 'progress' | 'done' | 'skip';
export type ProjectStatus = 'todo' | 'progress' | 'done';
export type JobStage = 'wishlist' | 'applied' | 'screening' | 'test' | 'interview' | 'offer' | 'rejected';

export interface Job {
  id: string;
  company: string;
  role: string;
  link?: string;
  contact?: string;
  stage: JobStage;
  next?: string;
  date: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  hours: number;
  topics: string;
  note: string;
}

export interface CardState {
  box: number; // 0..5 (система Лейтнера)
  due: string; // YYYY-MM-DD
}

export interface PublicProfileSettings {
  enabled: boolean;
  slug: string;
  name: string;
  headline: string;
  about: string;
  city: string;
  linkedin: string;
  github: string;
  telegram: string;
  email: string;
  openToWork: boolean;
}

export const emptyProfile = (): PublicProfileSettings => ({
  enabled: false,
  slug: '',
  name: '',
  headline: 'Finance Data Analyst | SQL · Power BI · Python · Excel',
  about: '',
  city: 'Ташкент',
  linkedin: '',
  github: '',
  telegram: '',
  email: '',
  openToWork: true,
});

export interface State {
  version: 1;
  startDate: string;
  track: 'standard' | 'intensive';
  done: Record<string, boolean>; // чек-листы роадмапа, уроки
  sql: Record<string, string>; // id задачи -> решение пользователя (если решено)
  excel: Record<string, string>;
  py: Record<string, string>;
  quiz: Record<string, { best: number; total: number; date: string }>;
  certs: Record<string, { status: CertStatus; date?: string; note?: string }>;
  projects: Record<string, { status: ProjectStatus; repo?: string; checks: Record<number, boolean> }>;
  jobs: Job[];
  journal: JournalEntry[];
  cards: Record<string, CardState>;
  notes: Record<string, string>;
  practice: Record<string, string>; // 'labId:qId' -> ответ пользователя
  uploads: Record<string, { ok: boolean; passed: number; total: number; date: string }>;
  profile: PublicProfileSettings;
  interviews: { id: string; date: string; mode: string; score: number; total: number; minutes: number }[];
  projectSteps: Record<string, boolean>; // 'projectId:stepId' -> выполнено
  onboarded: boolean;
  brand: { posts: number; connections: number; followers: number; commits: number; inbound: number };
}

const KEY = 'fda-state-v1';

export const today = () => toISO(new Date());
export function toISO(d: Date) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

function initial(): State {
  return {
    version: 1,
    startDate: today(),
    track: 'standard',
    done: {},
    sql: {},
    excel: {},
    py: {},
    quiz: {},
    certs: {},
    projects: {},
    jobs: [],
    journal: [],
    cards: {},
    notes: {},
    practice: {},
    uploads: {},
    profile: emptyProfile(),
    interviews: [],
    projectSteps: {},
    onboarded: false,
    brand: { posts: 0, connections: 0, followers: 0, commits: 0, inbound: 0 },
  };
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial();
    return { ...initial(), ...JSON.parse(raw) };
  } catch {
    return initial();
  }
}

let state: State = load();
const listeners = new Set<() => void>();
const localListeners = new Set<() => void>();

export function getState() {
  return state;
}

/** opts.remote = true — изменение пришло из облака, повторно отправлять его не нужно. */
export function setState(fn: (s: State) => State, opts: { remote?: boolean } = {}) {
  state = fn(state);
  safeSet(KEY, JSON.stringify(state)); // при переполнении данные остаются в памяти и уходят в облако
  listeners.forEach((l) => l());
  if (!opts.remote) localListeners.forEach((l) => l());
}

/** Подписка только на локальные изменения пользователя (для синхронизации). */
export function onLocalChange(l: () => void) {
  localListeners.add(l);
  return () => localListeners.delete(l);
}

export function applyRemoteState(next: State) {
  setState(() => ({ ...initial(), ...next }), { remote: true });
}

/** Пустое ли состояние (новое устройство, ничего не отмечено). */
export function isFresh(s: State) {
  return (
    !Object.values(s.done).some(Boolean) &&
    !Object.keys(s.sql).length &&
    !Object.keys(s.excel).length &&
    !Object.keys(s.py).length &&
    !Object.keys(s.quiz).length &&
    !Object.keys(s.certs).length &&
    !Object.keys(s.projects).length &&
    !s.jobs.length &&
    !s.journal.length &&
    !Object.keys(s.cards).length &&
    !Object.values(s.notes).some(Boolean) &&
    !Object.values(s.practice ?? {}).some(Boolean) &&
    !Object.keys(s.uploads ?? {}).length &&
    !(s.interviews ?? []).length &&
    !Object.values(s.projectSteps ?? {}).some(Boolean) &&
    !s.profile?.name &&
    !Object.values(s.brand).some(Boolean)
  );
}

export function replaceState(next: State) {
  setState(() => ({ ...initial(), ...next }));
}

export function resetState() {
  setState(() => initial());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state));
}

export function toggleDone(key: string) {
  setState((s) => ({ ...s, done: { ...s.done, [key]: !s.done[key] } }));
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

/** Неделя программы по дате старта и треку. */
export function currentWeek(s: State): number {
  const start = new Date(s.startDate + 'T00:00:00');
  const days = Math.floor((Date.now() - start.getTime()) / 86400000);
  if (days < 0) return 0;
  const calendarWeek = Math.floor(days / 7);
  // Интенсив: 20 недель программы за 16 календарных
  const week = s.track === 'intensive' ? Math.floor(calendarWeek / 0.8) : calendarWeek;
  return Math.min(20, week);
}

export function journalStreak(entries: JournalEntry[]): number {
  const days = new Set(entries.filter((e) => e.hours > 0).map((e) => e.date));
  let streak = 0;
  const d = new Date();
  if (!days.has(toISO(d))) d.setDate(d.getDate() - 1); // сегодня ещё можно успеть
  while (days.has(toISO(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}
