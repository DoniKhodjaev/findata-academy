/** Чтение загруженных файлов (xlsx, csv, pptx) прямо в браузере и автоматическая проверка. */
import type JSZipType from 'jszip';

export type CellValue = string | number | boolean | null;
export interface CheckItem {
  label: string;
  ok: boolean;
  detail?: string;
}

async function zip(file: File): Promise<JSZipType> {
  const JSZip = (await import('jszip')).default;
  return JSZip.loadAsync(await file.arrayBuffer());
}

const parseXml = (s: string) => new DOMParser().parseFromString(s, 'application/xml');
const byTag = (el: Document | Element, tag: string) => Array.from(el.getElementsByTagNameNS('*', tag));

function colIndex(ref: string) {
  const letters = ref.replace(/\d+/g, '');
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

/** Имена листов книги. */
export async function sheetNames(file: File): Promise<string[]> {
  const z = await zip(file);
  return byTag(parseXml(await z.file('xl/workbook.xml')!.async('string')), 'sheet').map((s) => s.getAttribute('name') ?? '');
}

/** Лист xlsx как массив строк (по умолчанию первый; можно выбрать по части имени). Числа остаются числами, текст — текстом. */
export async function readXlsx(file: File, sheetMatch?: RegExp): Promise<CellValue[][]> {
  const z = await zip(file);
  const wb = parseXml(await z.file('xl/workbook.xml')!.async('string'));
  const sheets = byTag(wb, 'sheet');
  const firstSheet = (sheetMatch && sheets.find((sh) => sheetMatch.test(sh.getAttribute('name') ?? ''))) || sheets[0];
  const rid = firstSheet.getAttribute('r:id') ?? firstSheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
  const rels = parseXml(await z.file('xl/_rels/workbook.xml.rels')!.async('string'));
  const target = byTag(rels, 'Relationship').find((r) => r.getAttribute('Id') === rid)?.getAttribute('Target') ?? 'worksheets/sheet1.xml';
  const sheetPath = target.startsWith('/') ? target.slice(1) : 'xl/' + target.replace(/^\.\//, '');
  const shared: string[] = [];
  const ss = z.file('xl/sharedStrings.xml');
  if (ss) byTag(parseXml(await ss.async('string')), 'si').forEach((si) => shared.push(byTag(si, 't').map((t) => t.textContent ?? '').join('')));
  const sheet = parseXml(await z.file(sheetPath)!.async('string'));
  const rows: CellValue[][] = [];
  byTag(sheet, 'row').forEach((row) => {
    const r = Number(row.getAttribute('r')) - 1;
    const out: CellValue[] = [];
    byTag(row, 'c').forEach((c) => {
      const idx = colIndex(c.getAttribute('r') ?? 'A1');
      const t = c.getAttribute('t');
      const v = byTag(c, 'v')[0]?.textContent ?? null;
      let val: CellValue = null;
      if (t === 's') val = v === null ? null : shared[Number(v)];
      else if (t === 'inlineStr') val = byTag(c, 't').map((x) => x.textContent ?? '').join('');
      else if (t === 'str') val = v;
      else if (t === 'b') val = v === '1';
      else if (v !== null) val = Number(v);
      out[idx] = val;
    });
    rows[r] = out;
  });
  return rows.filter(Boolean).map((r) => Array.from(r, (x) => (x === undefined ? null : x)));
}

export async function readCsv(file: File): Promise<CellValue[][]> {
  const text = (await file.text()).replace(/^﻿/, '');
  const delim = (text.split('\n')[0].match(/;/g)?.length ?? 0) > (text.split('\n')[0].match(/,/g)?.length ?? 0) ? ';' : ',';
  const rows: CellValue[][] = [];
  let row: string[] = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row.map(toVal)); row = []; cell = '';
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row.map(toVal)); }
  return rows.filter((r) => r.some((v) => v !== null && v !== ''));
}
const toVal = (s: string): CellValue => (s.trim() === '' ? null : /^-?\d+([.,]\d+)?$/.test(s.trim()) ? Number(s.trim().replace(',', '.')) : s);

export async function readTable(file: File) {
  return /\.csv$/i.test(file.name) ? readCsv(file) : readXlsx(file);
}

// ─────────── Проверка очищенного файла продаж
export interface CleanExpect {
  orders: number;
  revenue: number;
  tashkent: number;
  cities: string[];
  categories: string[];
}

export function checkCleanSales(rows: CellValue[][], exp: CleanExpect, csvMode: boolean): CheckItem[] {
  const header = (rows[0] ?? []).map((h) => String(h ?? '').trim().toLowerCase());
  const col = (...names: string[]) => header.findIndex((h) => names.some((n) => h === n || h.includes(n)));
  const iId = col('order_id'), iDate = col('date', 'дата'), iCity = col('city', 'город'), iCat = col('category', 'категор'), iQty = col('qty', 'кол'), iPrice = col('price', 'цена'), iRev = col('revenue', 'выручка');
  const data = rows.slice(1).filter((r) => r.some((v) => v !== null && v !== ''));
  const items: CheckItem[] = [];
  const missing = [['order_id', iId], ['city', iCity], ['category', iCat], ['qty', iQty], ['price', iPrice], ['revenue (выручка)', iRev]].filter(([, i]) => i === -1).map(([n]) => n);
  items.push({ label: 'Есть все нужные столбцы, включая новый столбец revenue', ok: missing.length === 0, detail: missing.length ? `Не найдены: ${missing.join(', ')}` : undefined });
  if (missing.length) return items;

  const ids = data.map((r) => String(r[iId] ?? '').trim());
  const dupCount = ids.length - new Set(ids).size;
  items.push({ label: `Удалены дубликаты: ровно ${exp.orders} уникальных заказов`, ok: data.length === exp.orders && dupCount === 0, detail: `Строк: ${data.length}, повторов order_id: ${dupCount}` });

  const badCities = [...new Set(data.map((r) => String(r[iCity] ?? '')).filter((c) => !exp.cities.includes(c)))];
  items.push({ label: 'Города приведены к единому виду (без пробелов, «Ташкент»)', ok: badCities.length === 0, detail: badCities.length ? `Неверные значения: ${badCities.slice(0, 6).map((c) => `«${c}»`).join(', ')}` : undefined });

  const badCats = [...new Set(data.map((r) => String(r[iCat] ?? '')).filter((c) => !exp.categories.includes(c)))];
  items.push({ label: 'Категории приведены к единому виду', ok: badCats.length === 0, detail: badCats.length ? `Неверные значения: ${badCats.slice(0, 6).map((c) => `«${c}»`).join(', ')}` : undefined });

  const textQty = data.filter((r) => typeof r[iQty] !== 'number').length;
  items.push({ label: 'Количество хранится числами, а не текстом', ok: textQty === 0, detail: textQty ? `Строк с текстом вместо числа: ${textQty}` : undefined });

  if (!csvMode && iDate !== -1) {
    const textDates = data.filter((r) => typeof r[iDate] !== 'number').length;
    items.push({ label: 'Даты — настоящие даты Excel, а не текст «05.03.2026»', ok: textDates === 0, detail: textDates ? `Строк с датой-текстом: ${textDates}` : undefined });
  }

  const wrongRev = data.filter((r) => Math.abs(Number(r[iRev]) - Number(r[iQty]) * Number(r[iPrice])) > 0.5).length;
  const total = data.reduce((a, r) => a + (Number(r[iRev]) || 0), 0);
  items.push({ label: 'Столбец revenue = qty × price в каждой строке', ok: wrongRev === 0, detail: wrongRev ? `Неверных строк: ${wrongRev}` : undefined });
  items.push({ label: `Итоговая выручка совпадает с эталоном`, ok: Math.abs(total - exp.revenue) < 1, detail: `У вас: ${Math.round(total).toLocaleString('ru-RU')}` });
  return items;
}

// ─────────── Проверка презентации .pptx
export interface DeckReport {
  slides: { n: number; title: string; words: number; charts: number; pictures: number }[];
  items: CheckItem[];
}

export async function checkDeck(file: File): Promise<DeckReport> {
  const z = await zip(file);
  const pres = parseXml(await z.file('ppt/presentation.xml')!.async('string'));
  const rels = parseXml(await z.file('ppt/_rels/presentation.xml.rels')!.async('string'));
  const relMap = new Map(byTag(rels, 'Relationship').map((r) => [r.getAttribute('Id'), r.getAttribute('Target')]));
  const slidePaths = byTag(pres, 'sldId').map((s) => {
    const rid = s.getAttribute('r:id') ?? s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    return 'ppt/' + String(relMap.get(rid)).replace(/^\/?ppt\//, '');
  });

  const fonts = new Set<string>();
  let smallRuns = 0;
  const slides: DeckReport['slides'] = [];
  for (let i = 0; i < slidePaths.length; i++) {
    const doc = parseXml(await z.file(slidePaths[i])!.async('string'));
    const shapes = byTag(doc, 'sp');
    let title = '';
    let topY = Infinity;
    let bodyWords = 0;
    for (const sp of shapes) {
      const text = byTag(sp, 'p').map((p) => byTag(p, 't').map((t) => t.textContent ?? '').join('')).join(' ').trim();
      if (!text) continue;
      const ph = byTag(sp, 'ph')[0];
      const phType = ph?.getAttribute('type');
      const isTitle = phType === 'title' || phType === 'ctrTitle';
      const off = byTag(sp, 'off')[0];
      const y = off ? Number(off.getAttribute('y')) : Infinity;
      if (isTitle) {
        title = text;
        topY = -1;
      } else {
        if (topY !== -1 && y < topY) {
          // запасной вариант: самый верхний текст без плейсхолдера считаем заголовком
          if (title) bodyWords += title.split(/\s+/).length;
          title = text;
          topY = y;
        } else bodyWords += text.split(/\s+/).filter(Boolean).length;
      }
    }
    byTag(doc, 'latin').forEach((l) => {
      const f = l.getAttribute('typeface');
      if (f && !f.startsWith('+')) fonts.add(f);
    });
    [...byTag(doc, 'rPr'), ...byTag(doc, 'defRPr'), ...byTag(doc, 'endParaRPr')].forEach((r) => {
      const sz = Number(r.getAttribute('sz'));
      if (sz && sz < 1200 && r.localName === 'rPr') smallRuns++;
    });
    const charts = byTag(doc, 'graphicData').filter((g) => (g.getAttribute('uri') ?? '').includes('chart')).length;
    const pictures = byTag(doc, 'pic').length;
    slides.push({ n: i + 1, title, words: bodyWords, charts, pictures });
  }

  const content = slides.slice(1); // первый — титульный
  const noTitle = slides.filter((s) => !s.title);
  const isAction = (t: string) => t.split(/\s+/).filter(Boolean).length >= 5 && /\d/.test(t);
  const actionShare = content.length ? content.filter((s) => isAction(s.title)).length / content.length : 0;
  const dense = slides.filter((s) => s.words > 60);
  const visuals = slides.reduce((a, s) => a + s.charts + s.pictures, 0);
  const summary = slides[1]?.title ?? '';

  const items: CheckItem[] = [
    { label: 'От 5 до 10 слайдов', ok: slides.length >= 5 && slides.length <= 10, detail: `Слайдов: ${slides.length}` },
    { label: 'У каждого слайда есть заголовок', ok: noTitle.length === 0, detail: noTitle.length ? `Без заголовка: слайды ${noTitle.map((s) => s.n).join(', ')}` : undefined },
    { label: 'Второй слайд — резюме (executive summary) с главным выводом', ok: /итог|резюме|summary|вывод|главн|ключев/i.test(summary) && isAction(summary), detail: `Заголовок 2-го слайда: «${summary || '—'}»` },
    { label: 'Заголовки-выводы (action titles): ≥ 70% заголовков — фраза из 5+ слов с цифрой', ok: actionShare >= 0.7, detail: `Сейчас: ${Math.round(actionShare * 100)}%. Пример: «Выручка выросла на 12% за счёт Одежды»` },
    { label: 'Не больше 60 слов текста на слайде', ok: dense.length === 0, detail: dense.length ? `Перегружены: слайды ${dense.map((s) => `${s.n} (${s.words} сл.)`).join(', ')}` : undefined },
    { label: 'Не больше 2 шрифтов во всей презентации', ok: fonts.size <= 2, detail: `Шрифты: ${[...fonts].join(', ') || 'шрифты темы'}` },
    { label: 'Нет текста мельче 12 pt', ok: smallRuns === 0, detail: smallRuns ? `Фрагментов мельче 12 pt: ${smallRuns}` : undefined },
    { label: 'Минимум 2 графика или изображения графиков', ok: visuals >= 2, detail: `Найдено: ${visuals}` },
  ];
  return { slides, items };
}


// ─────────── P&L маркетплейса: лист транзакций с commission и revenue
export interface PnlExpect { comm: Record<string, number>; revenue: number; rows: number }

export async function checkPnl(file: File, exp: PnlExpect): Promise<CheckItem[]> {
  const rows = await readXlsx(file, /транзакц/i);
  const header = (rows[0] ?? []).map((h) => String(h ?? '').trim().toLowerCase());
  const col = (...n: string[]) => header.findIndex((h) => n.some((x) => h === x || h.includes(x)));
  const iCat = col('category', 'категор'), iGmv = col('gmv'), iCom = col('commission', 'комисс'), iRev = col('revenue', 'выручка'), iMonth = col('month', 'месяц');
  const items: CheckItem[] = [];
  const missing = [['category', iCat], ['gmv', iGmv], ['month', iMonth], ['commission', iCom], ['revenue', iRev]].filter(([, i]) => i === -1).map(([n]) => n);
  items.push({ label: 'На листе «Транзакции» добавлены столбцы month, commission, revenue', ok: !missing.length, detail: missing.length ? `Не найдены: ${missing.join(', ')}` : undefined });
  if (missing.length) return items;
  const data = rows.slice(1).filter((r) => r[iGmv] !== null && r[iGmv] !== undefined);
  items.push({ label: `Все ${exp.rows} транзакций на месте`, ok: data.length === exp.rows, detail: `Строк: ${data.length}` });
  const badMonth = data.filter((r) => typeof r[iMonth] !== 'number' || r[iMonth]! < 1 || r[iMonth]! > 6).length;
  items.push({ label: 'month — номер месяца 1–6 (формула MONTH)', ok: badMonth === 0, detail: badMonth ? `Неверных строк: ${badMonth}` : undefined });
  const badCom = data.filter((r) => Math.abs(Number(r[iCom]) - (exp.comm[String(r[iCat])] ?? -1)) > 1e-9).length;
  items.push({ label: 'commission подтянута из справочника по категории (XLOOKUP)', ok: badCom === 0, detail: badCom ? `Неверных строк: ${badCom}` : undefined });
  const badRev = data.filter((r) => Math.abs(Number(r[iRev]) - Number(r[iGmv]) * Number(r[iCom])) > 0.5).length;
  items.push({ label: 'revenue = gmv × commission', ok: badRev === 0, detail: badRev ? `Неверных строк: ${badRev}` : undefined });
  const total = data.reduce((a, r) => a + Number(r[iRev] || 0), 0);
  items.push({ label: 'Итоговая выручка совпадает с эталоном', ok: Math.abs(total - exp.revenue) < 1, detail: `У вас: ${Math.round(total).toLocaleString('ru-RU')}` });
  const names = await sheetNames(file);
  items.push({ label: 'Есть отдельный лист с отчётом P&L', ok: names.some((n) => /p&l|pnl|p-l|отч[её]т|опиу/i.test(n)), detail: `Листы: ${names.join(', ')}` });
  return items;
}

// ─────────── График платежей: лист «График»
export interface LoanExpect { n: number; pmt: number; int1: number; bal6: number }

export async function checkLoan(file: File, exp: LoanExpect): Promise<CheckItem[]> {
  const rows = await readXlsx(file, /график/i);
  const header = (rows[0] ?? []).map((h) => String(h ?? '').trim().toLowerCase());
  // startsWith: «Дата платежа» не должна совпасть со столбцом «Платёж»
  const col = (...n: string[]) => header.findIndex((h) => n.some((x) => h.startsWith(x)));
  const iPay = col('платёж', 'платеж'), iInt = col('процент'), iBody = col('тело'), iBal = col('остаток'), iDate = col('дата');
  const items: CheckItem[] = [];
  const missing = [['Платёж', iPay], ['Проценты', iInt], ['Тело долга', iBody], ['Остаток', iBal]].filter(([, i]) => i === -1).map(([n]) => n);
  items.push({ label: 'На листе «График» есть столбцы Платёж, Проценты, Тело долга, Остаток', ok: !missing.length, detail: missing.length ? `Не найдены: ${missing.join(', ')}` : undefined });
  if (missing.length) return items;
  const data = rows.slice(1).filter((r) => typeof r[iPay] === 'number');
  const near = (a: unknown, b: number, tol = 0.05) => Math.abs(Number(a) - b) <= tol;
  items.push({ label: `${exp.n} строк платежей, все значения — числа (формулы, а не текст)`, ok: data.length === exp.n, detail: `Строк с числовым платежом: ${data.length}` });
  items.push({ label: 'Платёж во всех строках равен PMT', ok: data.length > 0 && data.every((r) => near(r[iPay], exp.pmt)), detail: `Ожидается ≈ ${exp.pmt.toLocaleString('ru-RU')}` });
  items.push({ label: 'Проценты первого месяца верные', ok: near(data[0]?.[iInt], exp.int1), detail: `У вас: ${data[0]?.[iInt] ?? '—'}` });
  items.push({ label: 'Проценты + тело долга = платёж в каждой строке', ok: data.every((r) => near(Number(r[iInt]) + Number(r[iBody]), Number(r[iPay]), 0.05)) });
  items.push({ label: 'Остаток после 6-го платежа верный', ok: near(data[5]?.[iBal], exp.bal6, 0.5), detail: `У вас: ${data[5]?.[iBal] ?? '—'}` });
  items.push({ label: 'Остаток после последнего платежа = 0', ok: near(data[data.length - 1]?.[iBal], 0, 1), detail: `У вас: ${data[data.length - 1]?.[iBal] ?? '—'}` });
  if (iDate !== -1) items.push({ label: 'Даты платежей — настоящие даты (EDATE), а не текст', ok: data.every((r) => typeof r[iDate] === 'number') });
  return items;
}

// ─────────── Airflow DAG: статическая проверка .py файла
export async function checkDag(file: File): Promise<CheckItem[]> {
  const code = await file.text();
  const has = (re: RegExp) => re.test(code);
  const taskCount = (code.match(/=\s*(PythonOperator|BashOperator|EmptyOperator|PostgresOperator|SQLExecuteQueryOperator|EmailOperator)\s*\(|@task\b/g) ?? []).length;
  return [
    { label: 'Импортирован Airflow и объявлен DAG', ok: has(/from airflow/) && has(/DAG\s*\(|@dag\b/) },
    { label: 'Ежедневное расписание (schedule="@daily" или cron)', ok: has(/schedule(_interval)?\s*=\s*["'](@daily|\d+ \d+ \* \* \*)["']/) },
    { label: 'Задан start_date и catchup=False', ok: has(/start_date\s*=/) && has(/catchup\s*=\s*False/) },
    { label: 'Повторы при ошибке (retries в default_args)', ok: has(/retries["']?\s*[:=]\s*[1-9]/) },
    { label: 'Минимум 3 задачи', ok: taskCount >= 3, detail: `Найдено задач: ${taskCount}` },
    { label: 'Зависимости между задачами (>> или set_downstream)', ok: has(/>>|set_downstream|set_upstream/) },
    { label: 'Загрузка курсов из API ЦБ РУз (cbu.uz)', ok: has(/cbu\.uz/) },
    { label: 'Нет паролей и токенов в коде', ok: !has(/(password|token|secret)\s*=\s*["'][^"']{4,}["']/i), detail: 'Храните секреты в Airflow Connections/Variables' },
  ];
}
