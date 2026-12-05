import type { Lesson, Module } from './types';

export const MODULES: Module[] = [
  { id: 'excel', title: 'Excel для аналитика', icon: '📗', color: 'emerald', desc: 'Формулы, сводные, Power Query, What-If, финансовые функции' },
  { id: 'finance', title: 'Финансы и FP&A', icon: '💰', color: 'amber', desc: 'Отчётность, финансовая математика, бюджет, кредитный риск, юнит-экономика' },
  { id: 'stats', title: 'Статистика', icon: '📐', color: 'violet', desc: 'Описательная статистика, гипотезы, A/B-тесты' },
  { id: 'sql', title: 'SQL', icon: '🗄️', color: 'sky', desc: 'PostgreSQL, оконные функции, паттерны, Oracle, ClickHouse' },
  { id: 'powerbi', title: 'Power BI', icon: '📊', color: 'yellow', desc: 'Power Query, моделирование, DAX, дизайн, PL-300' },
  { id: 'python', title: 'Python', icon: '🐍', color: 'indigo', desc: 'Основы, pandas, визуализация, финансы, скоринг' },
  { id: 'present', title: 'Презентации в PowerPoint', icon: '🎤', color: 'orange', desc: 'Структура, action titles, графики на слайдах, техника PowerPoint, защита' },
  { id: 'english', title: 'Финансовый английский', icon: '🇬🇧', color: 'blue', desc: 'Лексика отчётности и банка, фразы для отчётов, резюме, LinkedIn и собеседований' },
  { id: 'career', title: 'Карьера и бренд', icon: '🚀', color: 'rose', desc: 'Роль, портфолио, резюме, бренд, собеседования' },
];

/** Уроки лежат в src/data/lessons/*.md — их можно дописывать без программирования. */
const files = import.meta.glob('./lessons/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

function parse(path: string, raw: string): Lesson {
  const id = path.split('/').pop()!.replace('.md', '');
  const m = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta: Record<string, string> = {};
  let body = raw;
  if (m) {
    m[1].split('\n').forEach((line) => {
      const i = line.indexOf(':');
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    });
    body = m[2];
  }
  return {
    id,
    module: meta.module ?? 'career',
    title: meta.title ?? id,
    minutes: Number(meta.minutes ?? 20),
    order: Number(meta.order ?? 99),
    body,
  } as Lesson & { order: number };
}

export const LESSONS: (Lesson & { order: number })[] = Object.entries(files)
  .map(([p, raw]) => parse(p, raw) as Lesson & { order: number })
  .sort((a, b) => a.order - b.order);

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const moduleById = (id: string) => MODULES.find((m) => m.id === id);
