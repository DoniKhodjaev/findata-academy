import { WEEKS } from '../data/roadmap';
import { lessonById } from '../data/modules';
import { SQL_TASKS } from '../data/sqlTasks';
import { EXCEL_TASKS } from '../data/excelTasks';
import { PY_TASKS } from '../data/pyTasks';
import { LABS } from '../data/practice';
import { POST_IDEAS } from '../data/career';
import { REFERENCE } from '../data/reference';
import { today, type State } from './store';

export interface TodayItem {
  key: string;
  icon: string;
  title: string;
  to: string;
  minutes: number;
}

/** Дневной план собирается автоматически из текущей недели и того, что ещё не сделано. */
export function todayPlan(s: State, week: number): TodayItem[] {
  const d = today();
  const w = WEEKS[week];
  const items: TodayItem[] = [];
  const k = (id: string) => `today:${d}:${id}`;

  const lesson = w.lessons.map((id) => lessonById(id)).find((l) => l && !s.done[`lesson:${l.id}`]);
  if (lesson) items.push({ key: k('lesson'), icon: '📖', title: `Урок: ${lesson.title}`, to: `/learn/${lesson.id}`, minutes: lesson.minutes });

  // Практика по теме месяца
  const month = w.month;
  if (month <= 1 || week === 4) {
    EXCEL_TASKS.filter((t) => !s.excel[t.id]).slice(0, 3).forEach((t, i) => items.push({ key: k(`ex${i}`), icon: '📗', title: `Excel: ${t.title}`, to: '/excel', minutes: 10 }));
  } else if (month === 2 || month === 5) {
    SQL_TASKS.filter((t) => !s.sql[t.id]).slice(0, 3).forEach((t, i) => items.push({ key: k(`sql${i}`), icon: '🗄️', title: `SQL: ${t.title}`, to: '/sql', minutes: 15 }));
  } else if (month === 4) {
    PY_TASKS.filter((t) => !s.py[t.id]).slice(0, 2).forEach((t, i) => items.push({ key: k(`py${i}`), icon: '🐍', title: `Python: ${t.title}`, to: '/python', minutes: 15 }));
  } else {
    SQL_TASKS.filter((t) => !s.sql[t.id]).slice(0, 2).forEach((t, i) => items.push({ key: k(`sql${i}`), icon: '🗄️', title: `SQL: ${t.title}`, to: '/sql', minutes: 15 }));
  }

  const lab = (w.labs ?? []).map((id) => LABS.find((l) => l.id === id)).find((l) => l && !s.uploads?.[l.id]?.ok);
  if (lab) items.push({ key: k('lab'), icon: '📂', title: `Практикум: ${lab.title} (~45 мин из ${lab.minutes})`, to: `/practice/${lab.id}`, minutes: 45 });

  const due = REFERENCE.filter((r) => !s.cards[r.id] || s.cards[r.id].due <= d).length;
  items.push({ key: k('cards'), icon: '🧠', title: `Повторить карточки: ${Math.min(due, 20)} шт.`, to: '/reference', minutes: 15 });

  if (week >= 18) items.push({ key: k('interview'), icon: '🎯', title: 'Раунд тренажёра собеседования', to: '/interview', minutes: 20 });

  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const isPostDay = [1, 3, 5].includes(new Date().getDay());
  items.push(
    isPostDay
      ? { key: k('post'), icon: '📣', title: `Пост: «${POST_IDEAS[dayOfYear % POST_IDEAS.length]}»`, to: '/brand', minutes: 30 }
      : { key: k('comments'), icon: '💬', title: '5 содержательных комментариев в LinkedIn', to: '/brand', minutes: 15 },
  );
  items.push({ key: k('journal'), icon: '📓', title: 'Запись в дневник: часы и что изучил', to: '/journal', minutes: 3 });
  return items;
}

/** Ежедневное напоминание: файл календаря (.ics) для Google Календаря, телефона или Outlook. */
export function reminderIcs(time: string, url: string): string {
  const [h, m] = time.split(':').map(Number);
  const start = new Date();
  start.setHours(h, m, 0, 0);
  if (start < new Date()) start.setDate(start.getDate() + 1);
  const pad = (n: number) => String(n).padStart(2, '0');
  const local = (dt: Date) => `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;
  const end = new Date(start.getTime() + 2 * 3600000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//FinData Academy//RU',
    'BEGIN:VEVENT',
    `UID:findata-daily-${Date.now()}@findata`,
    `DTSTAMP:${local(new Date())}`,
    `DTSTART:${local(start)}`,
    `DTEND:${local(end)}`,
    'RRULE:FREQ=DAILY',
    'SUMMARY:FinData Academy — учёба (план на сегодня)',
    `DESCRIPTION:Открой план на сегодня: ${url}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT10M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Через 10 минут — учёба. Бари ждёт 🐆',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
