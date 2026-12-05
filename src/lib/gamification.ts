import type { State } from './store';
import { journalStreak } from './store';
import { LESSONS } from '../data/modules';
import { SQL_TASKS } from '../data/sqlTasks';
import { EXCEL_TASKS } from '../data/excelTasks';
import { PY_TASKS } from '../data/pyTasks';
import { LABS, PRACTICE_ANSWERS } from '../data/practice';
import { CERTS } from '../data/career';
import { COURSES } from '../data/courses';
import { BIG_PROJECTS } from '../data/bigProjects';
import { isCorrect } from './answers';
export { LEVELS, levelOf } from './levels';

/** Опыт (XP), уровни и достижения — считаются из прогресса, отдельно не хранятся. */

export const XP_RULES = {
  lesson: 20,
  task: 10,
  lab: 60,
  quizAce: 40, // тест на 80%+
  projectStep: 15,
  hour: 5,
  interview: 15,
  cert: 100,
  course: 150,
};

function labDone(s: State, id: string) {
  const lab = LABS.find((l) => l.id === id)!;
  const ok = lab.questions.every((q) => isCorrect(q, PRACTICE_ANSWERS[lab.id]?.[q.id], s.practice?.[`${lab.id}:${q.id}`]) === true);
  return ok && (!lab.upload || !!s.uploads?.[lab.id]?.ok);
}

/** Сводные счётчики для XP и достижений. */
export function counters(s: State) {
  const lessons = LESSONS.filter((l) => s.done[`lesson:${l.id}`]).length;
  const sql = SQL_TASKS.filter((t) => s.sql[t.id]).length;
  const excel = EXCEL_TASKS.filter((t) => s.excel[t.id]).length;
  const py = PY_TASKS.filter((t) => s.py[t.id]).length;
  const labs = LABS.filter((l) => labDone(s, l.id)).length;
  const quizAces = Object.values(s.quiz).filter((q) => q.best / q.total >= 0.8).length;
  const quizPerfect = Object.values(s.quiz).filter((q) => q.best === q.total).length;
  const projectSteps = Object.entries(s.projectSteps ?? {}).filter(([, v]) => v).length;
  const projectsDone = BIG_PROJECTS.filter((p) => p.stages.flatMap((st) => st.steps).every((st) => s.projectSteps?.[`${p.id}:${st.id}`])).length;
  const hours = s.journal.reduce((a, e) => a + (e.hours || 0), 0);
  const interviews = (s.interviews ?? []).length;
  const certs = CERTS.filter((c) => s.certs[c.id]?.status === 'done').length;
  const streak = journalStreak(s.journal);
  const courses = COURSES.filter((c) => courseDone(s, c.id)).length;
  return { lessons, sql, excel, py, tasks: sql + excel + py, labs, quizAces, quizPerfect, projectSteps, projectsDone, hours, interviews, certs, streak, courses };
}

// Курс пройден — та же логика, что на странице курса, но без React
function courseDone(s: State, id: string) {
  const c = COURSES.find((x) => x.id === id)!;
  return c.modules.flatMap((m) => m.items).every((it) => {
    switch (it.kind) {
      case 'lesson': return !!s.done[`lesson:${it.id}`];
      case 'lab': return labDone(s, it.id);
      case 'quiz': { const q = s.quiz[it.id]; return !!q && q.best / q.total >= 0.8; }
      case 'project': {
        const p = BIG_PROJECTS.find((x) => x.id === it.id)!;
        const steps = p.stages.flatMap((st) => st.steps);
        return steps.filter((st) => s.projectSteps?.[`${p.id}:${st.id}`]).length / steps.length >= 0.5;
      }
      default: {
        const pool = it.kind === 'sql' ? SQL_TASKS : it.kind === 'excel' ? EXCEL_TASKS : PY_TASKS;
        const solved = it.kind === 'sql' ? s.sql : it.kind === 'excel' ? s.excel : s.py;
        const tasks = pool.filter((t) => t.level === it.level);
        return tasks.length > 0 && tasks.every((t) => solved[t.id]);
      }
    }
  });
}

export function xpOf(s: State) {
  const c = counters(s);
  return Math.round(
    c.lessons * XP_RULES.lesson +
      c.tasks * XP_RULES.task +
      c.labs * XP_RULES.lab +
      c.quizAces * XP_RULES.quizAce +
      c.projectSteps * XP_RULES.projectStep +
      c.hours * XP_RULES.hour +
      c.interviews * XP_RULES.interview +
      c.certs * XP_RULES.cert +
      c.courses * XP_RULES.course,
  );
}

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  desc: string;
  test: (c: ReturnType<typeof counters>, s: State) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-lesson', icon: '📖', title: 'Первый шаг', desc: 'Пройти первый урок', test: (c) => c.lessons >= 1 },
  { id: 'lessons-10', icon: '📚', title: 'Книжный червь', desc: 'Пройти 10 уроков', test: (c) => c.lessons >= 10 },
  { id: 'lessons-all', icon: '🎓', title: 'Вся теория', desc: 'Пройти все уроки', test: (c) => c.lessons >= LESSONS.length },
  { id: 'first-sql', icon: '🗄️', title: 'SELECT * FROM success', desc: 'Решить первую SQL-задачу', test: (c) => c.sql >= 1 },
  { id: 'sql-20', icon: '🪟', title: 'Мастер окон', desc: 'Решить 20 SQL-задач', test: (c) => c.sql >= 20 },
  { id: 'sql-all', icon: '🏆', title: 'SQL-гуру', desc: 'Решить все SQL-задачи', test: (c) => c.sql >= SQL_TASKS.length },
  { id: 'excel-all', icon: '📗', title: 'Excel-ниндзя', desc: 'Решить все задачи Excel-тренажёра', test: (c) => c.excel >= EXCEL_TASKS.length },
  { id: 'py-all', icon: '🐍', title: 'Pandas-укротитель', desc: 'Решить все Python-задачи', test: (c) => c.py >= PY_TASKS.length },
  { id: 'first-lab', icon: '📂', title: 'Реальные данные', desc: 'Выполнить первый практикум', test: (c) => c.labs >= 1 },
  { id: 'labs-5', icon: '🧪', title: 'Практик', desc: 'Выполнить 5 практикумов', test: (c) => c.labs >= 5 },
  { id: 'labs-all', icon: '🔬', title: 'Все кейсы закрыты', desc: 'Выполнить все практикумы', test: (c) => c.labs >= LABS.length },
  { id: 'quiz-perfect', icon: '💯', title: 'Отличник', desc: 'Пройти любой тест на 100%', test: (c) => c.quizPerfect >= 1 },
  { id: 'streak-3', icon: '🔥', title: 'Разогрев', desc: 'Серия 3 дня подряд', test: (c) => c.streak >= 3 },
  { id: 'streak-7', icon: '🔥', title: 'Неделя без пропусков', desc: 'Серия 7 дней подряд', test: (c) => c.streak >= 7 },
  { id: 'streak-30', icon: '☄️', title: 'Железная дисциплина', desc: 'Серия 30 дней подряд', test: (c) => c.streak >= 30 },
  { id: 'hours-50', icon: '⏱️', title: '50 часов', desc: 'Записать 50 часов обучения', test: (c) => c.hours >= 50 },
  { id: 'hours-200', icon: '⌛', title: '200 часов', desc: 'Записать 200 часов обучения', test: (c) => c.hours >= 200 },
  { id: 'interview-5', icon: '🎯', title: 'Готов к интервью', desc: 'Пройти 5 раундов тренажёра собеседования', test: (c) => c.interviews >= 5 },
  { id: 'first-cert', icon: '🏅', title: 'Сертифицирован', desc: 'Получить первый сертификат', test: (c) => c.certs >= 1 },
  { id: 'pl300', icon: '📊', title: 'PL-300', desc: 'Получить сертификат PL-300', test: (_c, s) => s.certs['pl-300']?.status === 'done' },
  { id: 'first-course', icon: '🎖️', title: 'Курс пройден', desc: 'Пройти первый курс на 100%', test: (c) => c.courses >= 1 },
  { id: 'project-done', icon: '🏗️', title: 'Проект готов', desc: 'Завершить большой проект', test: (c) => c.projectsDone >= 1 },
  { id: 'profile', icon: '🌐', title: 'На виду', desc: 'Опубликовать страницу «Мой путь»', test: (_c, s) => !!s.profile?.enabled },
  { id: 'offer', icon: '🎉', title: 'Оффер!', desc: 'Получить оффер (раздел «Поиск работы»)', test: (_c, s) => s.jobs.some((j) => j.stage === 'offer') },
];

export function unlocked(s: State) {
  const c = counters(s);
  return ACHIEVEMENTS.filter((a) => a.test(c, s));
}
