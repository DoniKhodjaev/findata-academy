import type { PracticeQuestion } from '../data/practice';

/** «1 234 567,89 сум», «12,5%», "-14 386 000" → число. */
export function parseNumber(input: string): number | null {
  const s = input.replace(/[\s  ]/g, '').replace(/сум|sum|%|руб/gi, '').replace(',', '.');
  if (!/^-?\d*\.?\d+(e[+-]?\d+)?$/i.test(s)) return null;
  return Number(s);
}

const norm = (s: string) => s.trim().toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').replace(/[«»"]/g, '');

export function isCorrect(q: PracticeQuestion, expected: unknown, input: string | undefined): boolean | null {
  if (input === undefined || input.trim() === '') return null;
  if (q.type === 'number') {
    const v = parseNumber(input);
    if (v === null) return false;
    const e = Number(expected);
    const tol = q.tol ?? 0.5;
    return Math.abs(v - e) <= tol + 1e-9;
  }
  return norm(input) === norm(String(expected));
}
