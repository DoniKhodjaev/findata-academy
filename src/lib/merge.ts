import type { State } from './store';

// ── Слияние двух версий (используется только при конфликте)
function unionById<T extends { id: string }>(a: T[], b: T[]): T[] {
  const map = new Map<string, T>();
  b.forEach((x) => map.set(x.id, x));
  a.forEach((x) => map.set(x.id, x)); // локальная версия приоритетнее
  return [...map.values()];
}

/** Слияние двух версий прогресса при конфликте: ничего не теряется. */
export function mergeStates(local: State, remote: State): State {
  const quiz = { ...remote.quiz };
  Object.entries(local.quiz).forEach(([k, v]) => {
    if (!quiz[k] || v.best >= quiz[k].best) quiz[k] = v;
  });
  const cards = { ...remote.cards };
  Object.entries(local.cards).forEach(([k, v]) => {
    if (!cards[k] || v.box >= cards[k].box) cards[k] = v;
  });
  const projects = { ...remote.projects };
  Object.entries(local.projects).forEach(([k, v]) => {
    const r = projects[k];
    projects[k] = r ? { status: v.status, repo: v.repo || r.repo, checks: { ...r.checks, ...Object.fromEntries(Object.entries(v.checks).filter(([, c]) => c)) } } : v;
  });
  const done = { ...remote.done };
  Object.entries(local.done).forEach(([k, v]) => {
    if (v) done[k] = true;
  });
  const notes = { ...remote.notes };
  Object.entries(local.notes).forEach(([k, v]) => {
    if (v && v.length >= (notes[k]?.length ?? 0)) notes[k] = v;
  });
  return {
    ...remote,
    ...local,
    startDate: local.startDate < remote.startDate ? local.startDate : remote.startDate,
    done,
    sql: { ...remote.sql, ...local.sql },
    excel: { ...remote.excel, ...local.excel },
    py: { ...remote.py, ...local.py },
    quiz,
    certs: { ...remote.certs, ...local.certs },
    projects,
    jobs: unionById(local.jobs, remote.jobs),
    journal: unionById(local.journal, remote.journal).sort((a, b) => b.date.localeCompare(a.date)),
    cards,
    notes,
    onboarded: !!(local.onboarded || remote.onboarded),
    profile: local.profile?.name || local.profile?.enabled ? local.profile : remote.profile ?? local.profile,
    interviews: unionById(local.interviews ?? [], remote.interviews ?? []),
    projectSteps: { ...(remote.projectSteps ?? {}), ...Object.fromEntries(Object.entries(local.projectSteps ?? {}).filter(([, v]) => v)) },
    practice: { ...(remote.practice ?? {}), ...Object.fromEntries(Object.entries(local.practice ?? {}).filter(([, v]) => v)) },
    uploads: Object.fromEntries(
      [...new Set([...Object.keys(remote.uploads ?? {}), ...Object.keys(local.uploads ?? {})])].map((k) => {
        const a = local.uploads?.[k], b = remote.uploads?.[k];
        return [k, !a ? b! : !b ? a : a.passed >= b.passed ? a : b];
      }),
    ),
    brand: Object.fromEntries(Object.keys(local.brand).map((k) => [k, Math.max(local.brand[k as keyof State['brand']], remote.brand?.[k as keyof State['brand']] ?? 0)])) as State['brand'],
  };
}

