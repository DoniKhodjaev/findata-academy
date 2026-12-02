// Проверка: база генерируется, все эталонные решения выполняются без ошибок.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';




const mod = await import('../src/data/sqlTasks.ts');

const db = new PGlite();
const t0 = Date.now();
await db.exec(mod.SEED_SQL);
console.log('seed ms', Date.now() - t0);
for (const t of ['customers','sellers','products','orders','order_items','loans','budget']) {
  const r = await db.query(`select count(*) n from ${t}`);
  console.log(t, r.rows[0].n, typeof r.rows[0].n);
}
let bad = 0;
for (const task of mod.SQL_TASKS) {
  try {
    const r = await db.query(task.solution);
    console.log(task.id, 'rows', r.rows.length, JSON.stringify(r.rows.slice(0, 2)));
  } catch (e) { bad++; console.log('FAIL', task.id, e.message); }
}
console.log('failed', bad);
