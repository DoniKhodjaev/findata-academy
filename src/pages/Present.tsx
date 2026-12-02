import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LESSONS } from '../data/modules';
import { fileUrl } from '../data/practice';
import { useStore } from '../lib/store';
import { Card, Page, Progress, Badge } from '../components/ui';

/** Мини-слайд 16:9 для галереи «плохо / хорошо». */
function Slide({ children, bad }: { children: ReactNode; bad?: boolean }) {
  return (
    <div className={`relative aspect-video w-full overflow-hidden rounded-lg border shadow-sm ${bad ? 'border-rose-200 bg-[#fff8e7]' : 'border-slate-200 bg-white'}`}>
      <div className="absolute inset-0 p-[4%]">{children}</div>
    </div>
  );
}

const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн'];
const rev = [56, 69, 88, 82, 86, 104];

function Bars({ highlight = true, rainbow = false, grid = false }: { highlight?: boolean; rainbow?: boolean; grid?: boolean }) {
  const colors = ['#e11d48', '#f59e0b', '#84cc16', '#06b6d4', '#8b5cf6', '#ec4899'];
  const max = 110;
  return (
    <svg viewBox="0 0 300 120" className="h-full w-full">
      {grid && [20, 40, 60, 80, 100].map((y) => <line key={y} x1="20" x2="300" y1={110 - y} y2={110 - y} stroke="#94a3b8" strokeWidth="0.6" />)}
      {grid && [0, 50, 100].map((y) => <text key={y} x="2" y={112 - y} fontSize="7" fill="#475569">{y}</text>)}
      {rev.map((v, i) => {
        const h = (v / max) * 100;
        const x = 28 + i * 45;
        const fill = rainbow ? colors[i] : highlight && i === 5 ? '#10b981' : '#cbd5e1';
        return (
          <g key={i}>
            <rect x={x} y={110 - h} width="30" height={h} fill={fill} rx="2" />
            {!grid && <text x={x + 15} y={106 - h} fontSize="9" fontWeight="700" textAnchor="middle" fill="#0f1b2d">{v}</text>}
            <text x={x + 15} y="119" fontSize="7.5" textAnchor="middle" fill="#475569">{months[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}

const PAIRS: { title: string; why: string; bad: ReactNode; good: ReactNode }[] = [
  {
    title: 'Заголовок-ярлык → заголовок-вывод',
    why: '«Выручка» ничего не говорит. Action title формулирует вывод с цифрой — руководитель понимает слайд за 3 секунды, даже не глядя на график.',
    bad: (
      <div className="flex h-full flex-col">
        <div className="text-[clamp(10px,2.2vw,18px)] font-bold text-rose-700 underline" style={{ fontFamily: 'Times New Roman' }}>Выручка</div>
        <div className="flex-1"><Bars highlight={false} /></div>
      </div>
    ),
    good: (
      <div className="flex h-full flex-col">
        <div className="text-[clamp(9px,1.7vw,15px)] font-extrabold leading-tight text-ink">Выручка выросла на 86% и в июне достигла 104 млн сум (+20% к маю)</div>
        <div className="min-h-0 flex-1"><Bars /></div>
        <div className="mt-[1%] text-[clamp(6px,0.9vw,9px)] text-slate-500">Источник: marketplace_pnl.xlsx, млн сум</div>
      </div>
    ),
  },
  {
    title: 'Стена текста → 3 тезиса',
    why: 'Слайд — не документ. Если текст можно прочитать быстрее, чем докладчик его скажет, аудитория читает и не слушает. Максимум 40–60 слов.',
    bad: (
      <div className="h-full" style={{ fontFamily: 'Comic Sans MS' }}>
        <div className="text-[clamp(9px,1.8vw,16px)] font-bold text-rose-700">Введение</div>
        <p className="mt-1 text-[clamp(5px,0.85vw,8px)] leading-snug text-slate-700">
          В данной презентации мы рассмотрим основные показатели работы маркетплейса за первое полугодие 2026 года, включая GMV, выручку, расходы по статьям, структуру продаж по категориям, динамику по месяцам и некоторые другие показатели, которые могут быть интересны руководству компании для принятия решений о дальнейшем развитии бизнеса и распределении бюджета на маркетинг и логистику. Также стоит отметить, что количество продавцов выросло, средний чек немного снизился, доля возвратов осталась на прежнем уровне, а время доставки сократилось, что в целом говорит о положительной динамике, однако есть над чем работать.
        </p>
      </div>
    ),
    good: (
      <div className="flex h-full flex-col">
        <div className="text-[clamp(9px,1.7vw,15px)] font-extrabold leading-tight text-ink">Итог: выручка +86%, но EBITDA −54 млн из-за роста доставки</div>
        <ul className="mt-[3%] space-y-[2%] text-[clamp(7px,1.25vw,12px)] text-slate-800">
          <li>• Выручка 56 → 104 млн сум в месяц, лидеры — Дом и Одежда</li>
          <li>• Доставка выросла на 140%: с 21% до 27% выручки</li>
          <li>• Предлагаем 3 шага с эффектом ≈ 18 млн сум в месяц</li>
        </ul>
      </div>
    ),
  },
  {
    title: 'Перегруженный график → один акцент',
    why: 'Радуга цветов, сетка и ось без подписей заставляют глаз искать главное. Серые столбцы + один акцентный и подписи данных ведут взгляд прямо к выводу.',
    bad: (
      <div className="flex h-full flex-col">
        <div className="text-[clamp(9px,1.8vw,16px)] font-bold text-rose-700" style={{ fontFamily: 'Courier New' }}>GMV</div>
        <div className="flex-1"><Bars rainbow grid /></div>
        <div className="flex flex-wrap gap-1 text-[clamp(5px,0.8vw,8px)]">{months.map((m) => <span key={m}>■ {m}</span>)}</div>
      </div>
    ),
    good: (
      <div className="flex h-full flex-col">
        <div className="text-[clamp(9px,1.7vw,15px)] font-extrabold leading-tight text-ink">Июнь — рекордный месяц: 104 млн сум выручки</div>
        <div className="flex-1"><Bars /></div>
      </div>
    ),
  },
  {
    title: 'Таблица цифр → KPI-карточки',
    why: 'Таблица из 20 чисел требует расшифровки. 3–4 ключевых показателя с изменением показывают картину сразу; детальную таблицу унеси в приложение.',
    bad: (
      <div className="h-full">
        <div className="text-[clamp(9px,1.8vw,16px)] font-bold text-rose-700">Данные</div>
        <table className="mt-1 w-full border-collapse text-[clamp(4.5px,0.75vw,7.5px)]">
          <tbody>
            {['GMV', 'Выручка', 'Доставка', 'Маркетинг', 'Зарплаты', 'IT', 'EBITDA'].map((r, i) => (
              <tr key={r}>
                <td className="border border-slate-400 px-0.5">{r}</td>
                {months.map((m, j) => <td key={m} className="border border-slate-400 px-0.5 text-right">{(1234567 * (i + 1) + j * 98765).toLocaleString('ru-RU')}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
    good: (
      <div className="flex h-full flex-col">
        <div className="text-[clamp(9px,1.7vw,15px)] font-extrabold leading-tight text-ink">Выручка растёт быстро, но EBITDA пока в минусе</div>
        <div className="mt-[4%] grid flex-1 grid-cols-3 gap-[3%]">
          {[['Выручка H1', '484 млн', '+86% янв→июн', 'text-emerald-600'], ['Доставка', '27%', 'от выручки в июне', 'text-amber-600'], ['EBITDA H1', '−54 млн', 'цель: > 0 к IV кв.', 'text-rose-600']].map(([l, v, s, c]) => (
            <div key={l} className="rounded-md bg-slate-50 p-[6%]">
              <div className="text-[clamp(5px,0.85vw,9px)] font-bold uppercase text-slate-500">{l}</div>
              <div className={`whitespace-nowrap text-[clamp(10px,1.9vw,20px)] font-extrabold ${c}`}>{v}</div>
              <div className="text-[clamp(5px,0.8vw,8px)] text-slate-500">{s}</div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: '«Выводы: всё хорошо» → рекомендации с эффектом',
    why: 'Последний содержательный слайд должен говорить, что делать, сколько это даст и какое решение нужно от аудитории.',
    bad: (
      <div className="h-full" style={{ fontFamily: 'Times New Roman' }}>
        <div className="text-[clamp(9px,1.8vw,16px)] font-bold text-rose-700 underline">Выводы</div>
        <p className="mt-2 text-[clamp(6px,1vw,10px)]">Всё хорошо, но есть над чем работать.</p>
        <p className="mt-[20%] text-center text-[clamp(10px,2vw,18px)] font-bold text-rose-700">Спасибо за внимание!</p>
      </div>
    ),
    good: (
      <div className="flex h-full flex-col">
        <div className="text-[clamp(9px,1.7vw,15px)] font-extrabold leading-tight text-ink">Три шага выведут EBITDA в плюс к IV кварталу</div>
        <ol className="mt-[3%] space-y-[2%] text-[clamp(7px,1.2vw,12px)] text-slate-800">
          <li><b>1.</b> Бесплатная доставка от 150 тыс. сум — ≈ 9 млн/мес</li>
          <li><b>2.</b> 20% маркетинга → категории с комиссией ≥ 14% — ≈ 6 млн/мес</li>
          <li><b>3.</b> Комиссия Электроники 8% → 9% для новых продавцов — ≈ 3 млн/мес</li>
        </ol>
        <div className="mt-auto rounded bg-emerald-50 px-2 py-1 text-[clamp(6px,1vw,10px)] font-semibold text-emerald-800">Нужно решение по шагу 1 до 15 июля</div>
      </div>
    ),
  },
];

const RULES = [
  'Сначала вывод, потом доказательства (пирамида Минто)',
  'Второй слайд — «Итог»: главный вывод и рекомендация',
  'Каждый заголовок — вывод с цифрой (action title)',
  'Один слайд — одна мысль и один главный визуал',
  'Не больше 40–60 слов на слайде',
  'Один шрифт, текст не мельче 12 pt',
  'Один акцентный цвет, остальное — серое',
  'Подписи данных вместо сетки и осей',
  'Источник данных на каждом слайде с цифрами',
  'Детали — в приложение, рассылка — в PDF',
];

export default function Present() {
  const done = useStore((s) => s.done);
  const lessons = LESSONS.filter((l) => l.module === 'present');
  const d = lessons.filter((l) => done[`lesson:${l.id}`]).length;
  return (
    <Page title="Презентации для аналитика" subtitle="Анализ без хорошей подачи не меняет решений. Научись строить презентации для CFO и руководства: структура, заголовки-выводы, графики, техника PowerPoint — и проверь свою работу автоматически.">
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">📚 Уроки модуля</h2>
            <span className="text-sm font-bold tabular-nums">{d}/{lessons.length}</span>
          </div>
          <Progress value={(d / lessons.length) * 100} className="mt-2" />
          <ul className="mt-3 space-y-0.5">
            {lessons.map((l, i) => (
              <li key={l.id}>
                <Link to={`/learn/${l.id}`} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[15px] hover:bg-emerald-50">
                  <span>{done[`lesson:${l.id}`] ? '✅' : `${i + 1}.`}</span>
                  <span className="font-semibold">{l.title}</span>
                  <span className="ml-auto shrink-0 text-xs text-slate-400">{l.minutes} мин</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <div className="space-y-5">
          <Card className="border-emerald-200 bg-emerald-50/60">
            <h3 className="font-extrabold">🛠 Практикум с проверкой</h3>
            <p className="mt-1 text-sm text-slate-700">Переделай плохую презентацию и загрузи .pptx — платформа проверит 8 правил: заголовки, плотность текста, шрифты, графики, резюме.</p>
            <Link to="/practice/present-redo" className="mt-3 inline-block rounded-xl bg-mint px-4 py-2 text-sm font-bold text-white hover:bg-emerald-600">Открыть практикум →</Link>
          </Card>
          <Card>
            <h3 className="font-extrabold">📁 Файлы</h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li><a href={fileUrl('template_analytics.pptx')} download className="font-semibold hover:text-emerald-700">⬇ template_analytics.pptx</a><div className="text-xs text-slate-500">эталонная презентация: 7 слайдов, графики, action titles</div></li>
              <li><a href={fileUrl('bad_deck.pptx')} download className="font-semibold hover:text-emerald-700">⬇ bad_deck.pptx</a><div className="text-xs text-slate-500">как делать не надо — материал для практикума</div></li>
            </ul>
          </Card>
          <Card>
            <Link to="/quiz/present" className="font-extrabold hover:text-emerald-700">✅ Тест по презентациям →</Link>
          </Card>
        </div>
      </div>

      <h2 className="mb-1 mt-8 text-xl font-extrabold">Примеры: плохо → хорошо</h2>
      <p className="mb-4 text-[15px] text-slate-600">Все примеры на данных одного кейса — P&L маркетплейса за полугодие (файл marketplace_pnl.xlsx).</p>
      <div className="space-y-6">
        {PAIRS.map((p, i) => (
          <Card key={i}>
            <h3 className="text-lg font-extrabold">{i + 1}. {p.title}</h3>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div>
                <Badge tone="rose">❌ Так не надо</Badge>
                <div className="mt-2"><Slide bad>{p.bad}</Slide></div>
              </div>
              <div>
                <Badge tone="green">✅ Так надо</Badge>
                <div className="mt-2"><Slide>{p.good}</Slide></div>
              </div>
            </div>
            <p className="mt-3 text-[15px] text-slate-700">{p.why}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-8">
        <h2 className="text-xl font-extrabold">10 правил аналитической презентации</h2>
        <ol className="mt-3 grid gap-2 md:grid-cols-2">
          {RULES.map((r, i) => (
            <li key={i} className="flex gap-3 text-[15px]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">{i + 1}</span>
              {r}
            </li>
          ))}
        </ol>
      </Card>
    </Page>
  );
}
