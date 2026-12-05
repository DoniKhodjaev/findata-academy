// Быстрые проверки ядра: разбор ответов, слияние прогресса, Excel-формулы. Запуск: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNumber, isCorrect } from '../src/lib/answers.ts';
import { mergeStates } from '../src/lib/merge.ts';
import { evaluate, normalizeFormula } from '../src/lib/formula.ts';

test('parseNumber понимает пробелы, запятую, проценты и «сум»', () => {
  assert.equal(parseNumber('1 236 111,36'), 1236111.36);
  assert.equal(parseNumber('12,5%'), 12.5);
  assert.equal(parseNumber('-14 386 000 сум'), -14386000);
  assert.equal(parseNumber('abc'), null);
});

test('isCorrect учитывает допуск и регистр текста', () => {
  assert.equal(isCorrect({ id: 'a', q: '', type: 'number', tol: 0.05, hint: '' }, 31.89, '31,9'), true);
  assert.equal(isCorrect({ id: 'a', q: '', type: 'number', tol: 0.005, hint: '' }, 31.89, '31,9'), false);
  assert.equal(isCorrect({ id: 'b', q: '', type: 'text', hint: '' }, 'Магазин №32', ' магазин №32 '), true);
  assert.equal(isCorrect({ id: 'b', q: '', type: 'text', hint: '' }, 'x', ''), null);
});

test('mergeStates ничего не теряет при конфликте', () => {
  const base = { version: 1, startDate: '2026-12-02', track: 'standard', done: {}, sql: {}, excel: {}, py: {}, quiz: {}, certs: {}, projects: {}, jobs: [], journal: [], cards: {}, notes: {}, practice: {}, uploads: {}, profile: { enabled: false, slug: '', name: '', headline: '', about: '', city: '', linkedin: '', github: '', telegram: '', email: '', openToWork: true }, interviews: [], projectSteps: {}, brand: { posts: 0, connections: 0, followers: 0, commits: 0, inbound: 0 } } as const;
  const local = { ...base, done: { a: true }, journal: [{ id: '1', date: '2026-12-02', hours: 2, topics: '', note: '' }], practice: { 'x:y': '5' } };
  const remote = { ...base, startDate: '2026-12-01', done: { b: true }, journal: [{ id: '2', date: '2026-12-01', hours: 3, topics: '', note: '' }], uploads: { lab: { ok: true, passed: 7, total: 7, date: '2026-12-01' } } };
  // @ts-expect-error — упрощённые объекты для теста
  const m = mergeStates(local, remote);
  assert.deepEqual(m.done, { a: true, b: true });
  assert.equal(m.journal.length, 2);
  assert.equal(m.startDate, '2026-12-01');
  assert.equal(m.practice['x:y'], '5');
  assert.equal(m.uploads.lab.ok, true);
});

test('Excel-формулы: русская локаль и TRUE без скобок', () => {
  assert.equal(normalizeFormula('SUM(A1;A2)'), '=SUM(A1,A2)');
  const r = evaluate([[1], [2]], 'IF(TRUE;SUM(A1:A2);0)');
  assert.deepEqual(r, { ok: true, value: 3 });
});

import { safeUrl, telegramUrl, mailtoUrl } from '../src/lib/safeUrl.ts';

test('ссылки публичной страницы: только безопасные схемы', () => {
  assert.equal(safeUrl('javascript:alert(1)'), undefined);
  assert.equal(safeUrl(' JavaScript:alert(1)'), undefined);
  assert.equal(safeUrl('data:text/html,<script>1</script>'), undefined);
  assert.equal(safeUrl('https://github.com/user'), 'https://github.com/user');
  assert.equal(telegramUrl('@bari_analyst'), 'https://t.me/bari_analyst');
  assert.equal(telegramUrl('javascript:alert(1)'), undefined);
  assert.equal(mailtoUrl('a@b.uz'), 'mailto:a@b.uz');
  assert.equal(mailtoUrl('x" onclick="1'), undefined);
});

import { levelOf, LEVELS } from '../src/lib/levels.ts';

test('уровни: границы и прогресс внутри уровня', () => {
  assert.equal(levelOf(0).n, 1);
  assert.equal(levelOf(LEVELS[1].xp).n, 2);
  assert.equal(levelOf(LEVELS[1].xp - 1).n, 1);
  assert.equal(levelOf(1_000_000).n, LEVELS.length);
  assert.equal(levelOf(1_000_000).pct, 100);
  const mid = Math.round((LEVELS[1].xp + LEVELS[2].xp) / 2);
  assert.ok(levelOf(mid).pct > 40 && levelOf(mid).pct < 60);
});

import { plural } from '../src/lib/plural.ts';

test('русские склонения', () => {
  assert.equal(plural(1, ['урок', 'урока', 'уроков']), '1 урок');
  assert.equal(plural(3, ['урок', 'урока', 'уроков']), '3 урока');
  assert.equal(plural(11, ['урок', 'урока', 'уроков']), '11 уроков');
  assert.equal(plural(21, ['урок', 'урока', 'уроков']), '21 урок');
  assert.equal(plural(25, ['урок', 'урока', 'уроков']), '25 уроков');
});
