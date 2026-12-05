/** Курсы: уроки, задачи, практикумы и итоговый тест, собранные в законченную программу с сертификатом о прохождении. */

export type CourseItem =
  | { kind: 'lesson'; id: string }
  | { kind: 'sql' | 'excel' | 'py'; level: string; title: string }
  | { kind: 'lab'; id: string }
  | { kind: 'quiz'; id: string }
  | { kind: 'project'; id: string; title: string };

export interface Course {
  id: string;
  title: string;
  icon: string;
  level: string;
  hours: number;
  desc: string;
  outcomes: string[];
  modules: { title: string; items: CourseItem[] }[];
}

const L = (id: string): CourseItem => ({ kind: 'lesson', id });
const LAB = (id: string): CourseItem => ({ kind: 'lab', id });
const Q = (id: string): CourseItem => ({ kind: 'quiz', id });

export const COURSES: Course[] = [
  {
    id: 'c-excel',
    title: 'Excel для финансового аналитика',
    icon: '📗',
    level: 'С нуля',
    hours: 30,
    desc: 'От очистки выгрузки до финансовой модели со сценариями: формулы, сводные, Power Query, финансовые функции.',
    outcomes: ['Чистить и сводить данные без ручной работы', 'Собирать P&L на SUMIFS и XLOOKUP', 'Строить график платежей и считать NPV/IRR', 'Делать модель со сценариями и проверками'],
    modules: [
      { title: 'Основы и очистка', items: [L('excel-basics'), L('excel-conditional'), { kind: 'excel', level: 'Основы', title: 'Задачи «Основы»' }, { kind: 'excel', level: 'Условия', title: 'Задачи «Условия»' }, LAB('excel-clean')] },
      { title: 'Поиск и сводные', items: [L('excel-lookup'), L('excel-pivot'), { kind: 'excel', level: 'Поиск', title: 'Задачи «Поиск»' }, LAB('excel-pnl')] },
      { title: 'Автоматизация и модели', items: [L('excel-powerquery'), L('fin-tvm'), L('excel-modeling'), { kind: 'excel', level: 'Финансы', title: 'Задачи «Финансы»' }, LAB('excel-loan')] },
      { title: 'Итоговый тест', items: [Q('excel')] },
    ],
  },
  {
    id: 'c-finance',
    title: 'Финансы, FP&A и юнит-экономика',
    icon: '💰',
    level: 'С нуля',
    hours: 28,
    desc: 'Отчётность, МСФО, бизнес-модели банка, рассрочки и маркетплейса, план-факт, юнит-экономика и оценка компании.',
    outcomes: ['Читать P&L, баланс, Cash Flow и отчётность по МСФО', 'Объяснять отклонения план-факт по факторам', 'Считать юнит-экономику заказа и клиента', 'Оценивать компанию методом DCF'],
    modules: [
      { title: 'Отчётность', items: [L('fin-statements'), L('fin-ifrs')] },
      { title: 'Бизнес-модели', items: [L('fin-banking'), L('fin-unit'), L('fin-credit'), LAB('delivery-unit')] },
      { title: 'Планирование и оценка', items: [L('fin-fpa'), LAB('excel-budget'), LAB('dcf')] },
      { title: 'Итоговые тесты', items: [Q('finance'), Q('metrics')] },
    ],
  },
  {
    id: 'c-sql',
    title: 'SQL для аналитика: от SELECT до отчётности',
    icon: '🗄️',
    level: 'С нуля',
    hours: 40,
    desc: 'PostgreSQL в браузере и на своём компьютере, оконные функции, когорты, финансовая отчётность, Oracle и ClickHouse.',
    outcomes: ['Писать запросы с JOIN, CTE и оконными функциями', 'Строить когорты, воронки и винтажи', 'Готовить отчёты YoY, YTD, план-факт, ABC', 'Переносить запросы на Oracle и ClickHouse'],
    modules: [
      { title: 'Основы', items: [L('sql-basics'), { kind: 'sql', level: 'Основы', title: 'Задачи «Основы»' }] },
      { title: 'Соединения', items: [L('sql-joins'), { kind: 'sql', level: 'JOIN и CTE', title: 'Задачи «JOIN и CTE»' }] },
      { title: 'Окна и паттерны', items: [L('sql-window'), L('sql-patterns'), { kind: 'sql', level: 'Окна', title: 'Задачи «Окна»' }, { kind: 'sql', level: 'Паттерны', title: 'Задачи «Паттерны»' }] },
      { title: 'Финансы и отчётность', items: [L('sql-finance'), { kind: 'sql', level: 'Финансы и риск', title: 'Задачи «Финансы и риск»' }, { kind: 'sql', level: 'Финансовая отчётность', title: 'Задачи «Финансовая отчётность»' }] },
      { title: 'Диалекты и своя база', items: [L('sql-dialects'), LAB('sql-local'), LAB('clickhouse')] },
      { title: 'Итоговый тест', items: [Q('sql')] },
    ],
  },
  {
    id: 'c-powerbi',
    title: 'Power BI и DAX для финансов',
    icon: '📊',
    level: 'Средний',
    hours: 30,
    desc: 'Модель «звезда», DAX и time intelligence, финансовые отчёты, дизайн и подготовка к PL-300.',
    outcomes: ['Строить модель данных с календарём', 'Писать меры YoY, YTD, rolling 12M, план-факт', 'Делать P&L-матрицу и waterfall', 'Готовиться к экзамену PL-300'],
    modules: [
      { title: 'Данные и модель', items: [L('pbi-model')] },
      { title: 'DAX', items: [L('pbi-dax'), LAB('powerbi-sales')] },
      { title: 'Отчёты и дизайн', items: [L('pbi-finance'), L('pbi-design')] },
      { title: 'Итоговый тест', items: [Q('powerbi')] },
    ],
  },
  {
    id: 'c-python',
    title: 'Python для аналитика данных',
    icon: '🐍',
    level: 'С нуля',
    hours: 40,
    desc: 'Python и pandas в браузере, визуализация, финансовые расчёты, скоринг и автоматизация с Airflow.',
    outcomes: ['Анализировать таблицы в pandas', 'Строить графики для бизнеса', 'Считать риск-метрики портфеля', 'Автоматизировать загрузку данных'],
    modules: [
      { title: 'Основы', items: [L('py-basics'), { kind: 'py', level: 'Основы', title: 'Задачи «Основы»' }] },
      { title: 'pandas', items: [L('py-pandas'), { kind: 'py', level: 'pandas', title: 'Задачи «pandas»' }, { kind: 'py', level: 'Аналитика', title: 'Задачи «Аналитика»' }] },
      { title: 'Визуализация', items: [L('py-viz'), { kind: 'py', level: 'Продвинутые', title: 'Задачи «Продвинутые»' }] },
      { title: 'Финансы и автоматизация', items: [L('py-finance'), { kind: 'py', level: 'Финансы и статистика', title: 'Задачи «Финансы и статистика»' }, LAB('python-loans'), LAB('airflow-dag')] },
      { title: 'Итоговый тест', items: [Q('python')] },
    ],
  },
  {
    id: 'c-stats',
    title: 'Статистика и A/B-тесты',
    icon: '📐',
    level: 'С нуля',
    hours: 20,
    desc: 'Описательная статистика, проверка гипотез, A/B-тесты от дизайна до решения, регрессия и прогноз.',
    outcomes: ['Объяснять p-value и доверительные интервалы', 'Рассчитывать размер выборки', 'Анализировать A/B-тест с проверкой SRM', 'Строить регрессию и простой прогноз'],
    modules: [
      { title: 'Описание данных', items: [L('stats-descriptive')] },
      { title: 'Гипотезы и A/B', items: [L('stats-hypothesis'), L('stats-ab'), LAB('stats-ab')] },
      { title: 'Регрессия и прогноз', items: [L('stats-regression')] },
      { title: 'Итоговый тест', items: [Q('stats')] },
    ],
  },
  {
    id: 'c-present',
    title: 'Презентации и сторителлинг',
    icon: '🎤',
    level: 'С нуля',
    hours: 12,
    desc: 'Структура по пирамиде Минто, заголовки-выводы, графики на слайдах, техника PowerPoint и защита анализа.',
    outcomes: ['Строить сторилайн «вывод → доказательства»', 'Писать action titles', 'Делать графики, которые читаются за 3 секунды', 'Уверенно защищать анализ'],
    modules: [
      { title: 'Структура и слайды', items: [L('present-structure'), L('present-slides'), L('present-charts')] },
      { title: 'Техника и защита', items: [L('present-powerpoint'), L('present-delivery'), LAB('present-redo')] },
      { title: 'Итоговый тест', items: [Q('present')] },
    ],
  },
  {
    id: 'c-career',
    title: 'Карьера, английский и собеседования',
    icon: '🚀',
    level: 'Финальный этап',
    hours: 15,
    desc: 'Роль и рынок, портфолио, резюме, личный бренд, финансовый английский и тренировка собеседований.',
    outcomes: ['Упаковать проекты в портфолио', 'Написать резюме на русском и английском', 'Вести личный бренд в LinkedIn и Telegram', 'Проходить SQL live-coding и кейсы'],
    modules: [
      { title: 'Роль и портфолио', items: [L('career-role'), L('career-portfolio'), { kind: 'project', id: 'bp-marketplace', title: 'Проект «Маркетплейс» — минимум 50%' }] },
      { title: 'Резюме и бренд', items: [L('career-resume'), L('career-brand'), L('english-statements'), L('english-career')] },
      { title: 'Собеседования', items: [L('career-interview'), Q('english')] },
    ],
  },
];
