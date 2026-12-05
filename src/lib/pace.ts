import { toISO, type State } from './store';
import { overall } from './progress';

/** Темп обучения: прогноз даты финиша и часы по неделям. */
export function pace(s: State) {
  const start = new Date(s.startDate + 'T00:00:00');
  const planWeeks = s.track === 'intensive' ? 16 : 20;
  const plannedEnd = new Date(start.getTime() + planWeeks * 7 * 86400000);
  const days = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000) + 1);
  const pct = overall(s).roadmapPct;
  const expectedPct = Math.min(100, Math.round((days / (planWeeks * 7)) * 100));
  const forecast = pct > 0 ? new Date(start.getTime() + (days / pct) * 100 * 86400000) : null;
  const deltaDays = forecast ? Math.round((plannedEnd.getTime() - forecast.getTime()) / 86400000) : null;

  // Часы за последние 8 недель (понедельник — начало недели)
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const from = new Date(monday.getTime() - (7 - i) * 7 * 86400000);
    const to = new Date(from.getTime() + 7 * 86400000);
    const hours = s.journal.filter((e) => e.date >= toISO(from) && e.date < toISO(to)).reduce((a, e) => a + (e.hours || 0), 0);
    return { label: `${from.getDate()}.${String(from.getMonth() + 1).padStart(2, '0')}`, hours };
  });
  const target = s.track === 'intensive' ? 37 : 22;
  return { pct, expectedPct, forecast, plannedEnd, deltaDays, weeks, target };
}
