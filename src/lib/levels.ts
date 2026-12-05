/** Уровни опыта (без зависимостей — удобно тестировать). */
export const LEVELS = [
  { xp: 0, title: 'Новичок' },
  { xp: 150, title: 'Стажёр' },
  { xp: 450, title: 'Junior-аналитик' },
  { xp: 900, title: 'Аналитик' },
  { xp: 1500, title: 'Уверенный аналитик' },
  { xp: 2300, title: 'Middle-аналитик' },
  { xp: 3300, title: 'Senior-аналитик' },
  { xp: 4600, title: 'Эксперт данных' },
  { xp: 6200, title: 'Легенда FinData' },
];

export function levelOf(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  return {
    n: i + 1,
    title: cur.title,
    xp,
    next: next?.xp ?? null,
    pct: next ? Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100) : 100,
  };
}

