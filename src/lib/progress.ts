import { WEEKS, weekKeys } from '../data/roadmap';
import { LESSONS } from '../data/modules';
import { SQL_TASKS } from '../data/sqlTasks';
import { EXCEL_TASKS } from '../data/excelTasks';
import { PY_TASKS } from '../data/pyTasks';
import { CERTS } from '../data/career';
import type { State } from './store';
import { LABS } from '../data/practice';
import { isCorrect } from './answers';
import { PRACTICE_ANSWERS } from '../data/practice';

export function labsDone(s: State) {
  return LABS.filter((lab) => {
    const ok = lab.questions.every((q) => isCorrect(q, PRACTICE_ANSWERS[lab.id]?.[q.id], s.practice?.[`${lab.id}:${q.id}`]) === true);
    return ok && (!lab.upload || !!s.uploads?.[lab.id]?.ok);
  }).length;
}

export function weekProgress(s: State, n: number) {
  const keys = weekKeys(WEEKS[n]);
  const done = keys.filter((k) => s.done[k]).length;
  return { done, total: keys.length, pct: Math.round((done / keys.length) * 100) };
}

export function overall(s: State) {
  const allKeys = WEEKS.flatMap(weekKeys);
  const roadmapDone = allKeys.filter((k) => s.done[k]).length;
  const lessonsDone = LESSONS.filter((l) => s.done[`lesson:${l.id}`]).length;
  const sql = SQL_TASKS.filter((t) => s.sql[t.id]).length;
  const excel = EXCEL_TASKS.filter((t) => s.excel[t.id]).length;
  const py = PY_TASKS.filter((t) => s.py[t.id]).length;
  const certs = CERTS.filter((c) => s.certs[c.id]?.status === 'done').length;
  const hours = s.journal.reduce((a, e) => a + (e.hours || 0), 0);
  return {
    roadmapDone,
    roadmapTotal: allKeys.length,
    roadmapPct: Math.round((roadmapDone / allKeys.length) * 100),
    lessonsDone,
    lessonsTotal: LESSONS.length,
    sql,
    sqlTotal: SQL_TASKS.length,
    excel,
    excelTotal: EXCEL_TASKS.length,
    py,
    pyTotal: PY_TASKS.length,
    certs,
    hours,
    labs: labsDone(s),
    labsTotal: LABS.length,
  };
}

/** Оценка навыков 0..100 для радара на дашборде. */
export function skills(s: State) {
  const lessonPct = (mod: string) => {
    const ls = LESSONS.filter((l) => l.module === mod);
    return ls.length ? ls.filter((l) => s.done[`lesson:${l.id}`]).length / ls.length : 0;
  };
  const quiz = (id: string) => (s.quiz[id] ? s.quiz[id].best / s.quiz[id].total : 0);
  const solved = (map: Record<string, string>, total: number) => Object.keys(map).length / total;
  return [
    { k: 'Excel', v: (lessonPct('excel') * 0.4 + solved(s.excel, EXCEL_TASKS.length) * 0.4 + quiz('excel') * 0.2) * 100 },
    { k: 'Финансы', v: (lessonPct('finance') * 0.6 + quiz('finance') * 0.2 + quiz('metrics') * 0.2) * 100 },
    { k: 'SQL', v: (lessonPct('sql') * 0.3 + solved(s.sql, SQL_TASKS.length) * 0.5 + quiz('sql') * 0.2) * 100 },
    { k: 'Power BI', v: (lessonPct('powerbi') * 0.6 + quiz('powerbi') * 0.4) * 100 },
    { k: 'Python', v: (lessonPct('python') * 0.4 + solved(s.py, PY_TASKS.length) * 0.4 + quiz('python') * 0.2) * 100 },
    { k: 'Статистика', v: (lessonPct('stats') * 0.6 + quiz('stats') * 0.4) * 100 },
    { k: 'Презентации', v: (lessonPct('present') * 0.5 + quiz('present') * 0.2 + (s.uploads?.['present-redo']?.ok ? 0.3 : 0)) * 100 },
    { k: 'Карьера', v: lessonPct('career') * 100 },
  ];
}
