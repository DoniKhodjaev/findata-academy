import type { PGlite } from '@electric-sql/pglite';
import { SEED_SQL } from '../data/sqlTasks';

let dbPromise: Promise<PGlite> | null = null;

/** PostgreSQL в браузере (PGlite, WASM). Загружается лениво при первом заходе в песочницу. */
export function getDb(): Promise<PGlite> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const { PGlite } = await import('@electric-sql/pglite');
      const db = new PGlite();
      await db.exec(SEED_SQL);
      return db;
    })();
    dbPromise.catch(() => (dbPromise = null));
  }
  return dbPromise;
}

export interface QueryResult {
  fields: string[];
  rows: unknown[][];
}

export async function runQuery(sql: string): Promise<QueryResult> {
  const db = await getDb();
  // Каждый запуск — в транзакции с откатом: пользователь не испортит учебную базу.
  await db.exec('BEGIN');
  try {
    const results = await db.exec(sql);
    const last = results[results.length - 1];
    if (!last) return { fields: [], rows: [] };
    const fields = last.fields.map((f) => f.name);
    const rows = last.rows.map((r) => fields.map((f) => (r as Record<string, unknown>)[f]));
    return { fields, rows };
  } finally {
    await db.exec('ROLLBACK');
  }
}

export function display(v: unknown): string {
  if (v === null || v === undefined) return 'NULL';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'bigint') return v.toString();
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
}

function norm(v: unknown): unknown {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'bigint') return Number(v);
  if (typeof v === 'number') return Math.round(v * 100) / 100;
  if (typeof v === 'string' && /^-?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(v.trim())) return Math.round(Number(v) * 100) / 100;
  if (typeof v === 'string') return v.trim();
  return v;
}

export function compareResults(user: QueryResult, expected: QueryResult, ordered: boolean): { ok: boolean; reason?: string } {
  if (user.fields.length !== expected.fields.length) {
    return { ok: false, reason: `Ожидается столбцов: ${expected.fields.length}, у вас: ${user.fields.length}.` };
  }
  if (user.rows.length !== expected.rows.length) {
    return { ok: false, reason: `Ожидается строк: ${expected.rows.length}, у вас: ${user.rows.length}.` };
  }
  const a = user.rows.map((r) => JSON.stringify(r.map(norm)));
  const b = expected.rows.map((r) => JSON.stringify(r.map(norm)));
  if (!ordered) {
    a.sort();
    b.sort();
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return { ok: false, reason: ordered ? `Расхождение в строке ${i + 1} (проверьте значения и порядок сортировки).` : 'Значения не совпадают с эталоном (порядок строк не важен).' };
  }
  return { ok: true };
}
