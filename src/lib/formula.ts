import { HyperFormula } from 'hyperformula';
import type { Cell } from '../data/excelTasks';

/** Приводит формулу пользователя к виду, понятному HyperFormula. */
export function normalizeFormula(input: string): string {
  let f = input.trim();
  if (!f.startsWith('=')) f = '=' + f;
  // Excel в русской локали: ; как разделитель аргументов
  f = f.replace(/("[^"]*")|;/g, (m, str) => (str ? str : ','));
  // TRUE/FALSE без скобок → функции
  f = f.replace(/("[^"]*")|\b(TRUE|FALSE)\b(?!\s*\()/gi, (m, str, b) => (str ? str : `${b.toUpperCase()}()`));
  return f;
}

export type EvalResult = { ok: true; value: number | string | boolean } | { ok: false; error: string };

export function evaluate(sheet: Cell[][], formula: string): EvalResult {
  const hf = HyperFormula.buildFromArray(sheet as (string | number | null)[][], { licenseKey: 'gpl-v3', useArrayArithmetic: true });
  try {
    const v = hf.calculateFormula(normalizeFormula(formula), 0);
    if (v && typeof v === 'object' && 'type' in v) {
      const e = v as { value: string; message?: string };
      return { ok: false, error: `${e.value}${e.message ? ' — ' + e.message : ''}` };
    }
    if (Array.isArray(v)) {
      const first = v[0]?.[0];
      return { ok: true, value: (first ?? '') as number | string };
    }
    return { ok: true, value: v as number | string | boolean };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  } finally {
    hf.destroy();
  }
}

export function sameValue(a: unknown, b: unknown): boolean {
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) <= Math.max(1e-3, Math.abs(b) * 1e-4);
  }
  return String(a).trim() === String(b).trim();
}

export function colName(i: number) {
  let s = '';
  i++;
  while (i > 0) {
    const m = (i - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    i = Math.floor((i - 1) / 26);
  }
  return s;
}
