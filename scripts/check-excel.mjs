const { EXCEL_TASKS } = await import('../src/data/excelTasks.ts');
const { evaluate } = await import('../src/lib/formula.ts');
let bad = 0;
for (const t of EXCEL_TASKS) {
  const r = evaluate(t.sheet, t.answer);
  if (!r.ok) bad++;
  console.log(r.ok ? 'ok ' : 'BAD', t.id, JSON.stringify(r));
}
console.log('ru-locale test', JSON.stringify(evaluate([[1],[2]], 'SUMIFS(A1:A2;A1:A2;">1")')), JSON.stringify(evaluate([[1]], '=IF(TRUE,"да";"нет")')));
console.log('bad', bad);
