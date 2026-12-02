export interface Cert {
  id: string;
  name: string;
  provider: string;
  url: string;
  cost: string;
  tier: 'free' | 'aid' | 'paid' | 'long';
  priority: 1 | 2 | 3;
  week: string;
  note: string;
}

export const CERTS: Cert[] = [
  { id: 'hackerrank-sql-basic', name: 'SQL (Basic)', provider: 'HackerRank', url: 'https://www.hackerrank.com/skills-verification', cost: 'Бесплатно', tier: 'free', priority: 3, week: 'Нед. 6', note: 'Быстрый проверяемый бейдж для LinkedIn' },
  { id: 'hackerrank-sql-intermediate', name: 'SQL (Intermediate)', provider: 'HackerRank', url: 'https://www.hackerrank.com/skills-verification', cost: 'Бесплатно', tier: 'free', priority: 3, week: 'Нед. 7', note: '' },
  { id: 'hackerrank-sql-advanced', name: 'SQL (Advanced)', provider: 'HackerRank', url: 'https://www.hackerrank.com/skills-verification', cost: 'Бесплатно', tier: 'free', priority: 3, week: 'Нед. 8', note: 'Контрольная точка месяца 2' },
  { id: 'kaggle-sql', name: 'Intro to SQL + Advanced SQL', provider: 'Kaggle Learn', url: 'https://www.kaggle.com/learn', cost: 'Бесплатно', tier: 'free', priority: 2, week: 'Нед. 8', note: '' },
  { id: 'kaggle-python', name: 'Python', provider: 'Kaggle Learn', url: 'https://www.kaggle.com/learn/python', cost: 'Бесплатно', tier: 'free', priority: 2, week: 'Нед. 13', note: '' },
  { id: 'kaggle-pandas', name: 'Pandas + Data Visualization', provider: 'Kaggle Learn', url: 'https://www.kaggle.com/learn/pandas', cost: 'Бесплатно', tier: 'free', priority: 2, week: 'Нед. 14', note: '' },
  { id: 'kaggle-ml', name: 'Intro to Machine Learning', provider: 'Kaggle Learn', url: 'https://www.kaggle.com/learn/intro-to-machine-learning', cost: 'Бесплатно', tier: 'free', priority: 1, week: 'Нед. 16', note: 'Полезно для скоринга' },
  { id: 'fcc-data-analysis', name: 'Data Analysis with Python', provider: 'freeCodeCamp', url: 'https://www.freecodecamp.org/learn/data-analysis-with-python/', cost: 'Бесплатно', tier: 'free', priority: 2, week: 'Нед. 14–16', note: '5 проектов в GitHub' },
  { id: 'ms-applied-skills', name: 'Microsoft Applied Skills (Power BI / Fabric)', provider: 'Microsoft Learn', url: 'https://learn.microsoft.com/en-us/credentials/applied-skills/', cost: 'Бесплатно', tier: 'free', priority: 2, week: 'Нед. 11', note: 'Проверь доступный набор Applied Skills' },
  { id: 'cfi-free', name: 'Бесплатные курсы CFI (Excel, Accounting)', provider: 'Corporate Finance Institute', url: 'https://corporatefinanceinstitute.com', cost: 'Бесплатно', tier: 'free', priority: 1, week: 'Нед. 1–4', note: 'Сертификаты о прохождении' },
  { id: 'coursera-excel', name: 'Excel Skills for Business', provider: 'Coursera · Macquarie', url: 'https://www.coursera.org/specializations/excel', cost: 'Financial Aid / ~$49 в мес.', tier: 'aid', priority: 2, week: 'Нед. 1–4', note: '' },
  { id: 'google-da', name: 'Google Data Analytics', provider: 'Coursera · Google', url: 'https://www.coursera.org/professional-certificates/google-data-analytics', cost: 'Financial Aid / ~$49 в мес.', tier: 'aid', priority: 3, week: 'Нед. 1–18', note: 'Самый узнаваемый «входной» сертификат' },
  { id: 'coursera-powerbi', name: 'Microsoft Power BI Data Analyst', provider: 'Coursera · Microsoft', url: 'https://www.coursera.org/professional-certificates/microsoft-power-bi-data-analyst', cost: 'Financial Aid / ~$49 в мес.', tier: 'aid', priority: 3, week: 'Нед. 9–12', note: 'Подготовка к PL-300' },
  { id: 'wharton-modeling', name: 'Business & Financial Modeling', provider: 'Coursera · Wharton', url: 'https://www.coursera.org/specializations/wharton-business-financial-modeling', cost: 'Financial Aid / ~$49 в мес.', tier: 'aid', priority: 2, week: 'Нед. 4+', note: 'Бренд Wharton в резюме' },
  { id: 'pl-300', name: 'PL-300: Power BI Data Analyst Associate', provider: 'Microsoft', url: 'https://learn.microsoft.com/en-us/credentials/certifications/power-bi-data-analyst-associate/', cost: '~$165 в США; цена зависит от страны', tier: 'paid', priority: 3, week: 'Нед. 12–13', note: 'ОБЯЗАТЕЛЬНО. Самый ценный сертификат для BI и финансовой аналитики' },
  { id: 'mos-excel', name: 'MOS: Excel Expert (MO-211)', provider: 'Certiport', url: 'https://certiport.pearsonvue.com', cost: '~$100–150', tier: 'paid', priority: 2, week: 'Нед. 18', note: 'Желательно для финансовых ролей' },
  { id: 'oracle-071', name: 'Oracle Database SQL (1Z0-071)', provider: 'Oracle', url: 'https://mylearn.oracle.com', cost: '~$245', tier: 'paid', priority: 1, week: 'Нед. 18+', note: 'Только если цель — банки на Oracle' },
  { id: 'cfi-fmva', name: 'FMVA или BIDA', provider: 'CFI', url: 'https://corporatefinanceinstitute.com', cost: 'подписка ~$500 в год', tier: 'paid', priority: 1, week: 'После найма', note: 'Сильный финансовый бренд, но дорого' },
  { id: 'acca', name: 'ACCA (FA, MA, FR) / DipIFR', provider: 'ACCA', url: 'https://www.accaglobal.com', cost: 'по модулям', tier: 'long', priority: 2, week: '1–3 года', note: 'Очень ценится в финсекторе Узбекистана' },
  { id: 'cfa', name: 'CFA Level I', provider: 'CFA Institute', url: 'https://www.cfainstitute.org', cost: '~$1 000+', tier: 'long', priority: 1, week: '1–3 года', note: 'Для инвестиционной аналитики' },
  { id: 'dp-600', name: 'DP-600: Fabric Analytics Engineer', provider: 'Microsoft', url: 'https://learn.microsoft.com/credentials/', cost: 'по стране', tier: 'long', priority: 1, week: 'После PL-300', note: 'Следующий шаг после PL-300' },
];

export const TIER_LABEL: Record<Cert['tier'], string> = {
  free: 'Бесплатно',
  aid: 'Coursera (Financial Aid)',
  paid: 'Платные ключевые',
  long: 'Долгосрочные',
};

export interface Project {
  id: string;
  n: number;
  title: string;
  week: string;
  stack: string;
  goal: string;
  checklist: string[];
}

export const PROJECTS: Project[] = [
  { id: 'p1', n: 1, title: 'FP&A-модель сервиса рассрочки', week: 'Нед. 4', stack: 'Excel', goal: 'Драйверная модель с P&L, сценариями и чувствительностью.', checklist: ['Лист Assumptions: клиенты, чек, срок, комиссия магазина, дефолтность, фондирование', 'Revenue и Credit losses по месяцам', 'P&L и Cash Flow', 'Переключатель сценариев base / bull / bear', 'Таблица чувствительности (ставка × дефолтность)', 'График платежей и эффективная ставка «0%»', 'Дашборд + README на GitHub'] },
  { id: 'p2', n: 2, title: 'SQL-анализ маркетплейса (Olist)', week: 'Нед. 8', stack: 'PostgreSQL', goal: '20+ бизнес-вопросов: GMV, когорты, воронка, продавцы, RFM.', checklist: ['Загрузить Olist в PostgreSQL', 'GMV и заказы по месяцам, MoM', 'Когортный retention', 'Влияние скорости доставки на рейтинг', 'Топ продавцов и категорий', 'RFM-сегментация', 'insights.md с выводами', 'README с ключевыми цифрами'] },
  { id: 'p3', n: 3, title: 'Финансовый дашборд (Power BI)', week: 'Нед. 11', stack: 'Power BI, DAX', goal: 'Executive Summary, P&L, план-факт, продавцы, когорты.', checklist: ['Модель «звезда» + календарь', '25+ мер DAX (YoY, YTD, rolling 12M, план-факт)', 'Страница Executive Summary с KPI', 'Waterfall P&L', 'Drill-through по продавцу', 'Скриншоты + видео-демо', 'pbix и README на GitHub'] },
  { id: 'p4', n: 4, title: 'Кредитный риск рассрочки', week: 'Нед. 16', stack: 'Python, SQL', goal: 'Винтажи, roll rates, скоринг, порог по прибыли.', checklist: ['Данные Home Credit или Lending Club', 'Корзины DPD и винтажные кривые', 'Roll rate-матрица', 'Логистическая регрессия: AUC, Gini', 'Выбор порога по экономике', 'Ноутбук + README с выводами'] },
  { id: 'p5', n: 5, title: 'Макро- и валютный дашборд Узбекистана', week: 'Нед. 16', stack: 'Python, API, Power BI / Streamlit', goal: 'Автозагрузка курсов ЦБ РУз и статистики.', checklist: ['Скрипт загрузки из API ЦБ РУз', 'Данные stat.uz (инфляция)', 'Автообновление по расписанию', 'Дашборд: динамика сума, волатильность', 'README + пост в LinkedIn'] },
  { id: 'p6', n: 6, title: 'A/B-тест чекаута', week: 'Нед. 15', stack: 'Python, статистика', goal: 'Дизайн → SRM → тест → bootstrap → рекомендация.', checklist: ['Расчёт размера выборки и MDE', 'Проверка SRM', 't-тест / z-тест', 'Bootstrap-интервал', 'Guardrail-метрики', 'Вывод в формате для бизнеса'] },
  { id: 'p7', n: 7, title: '🏆 Capstone «Экосистема в миниатюре»', week: 'Нед. 17', stack: 'SQL, Python, Power BI', goal: 'Маркетплейс + рассрочка + доставка на синтетических данных.', checklist: ['Генератор данных (Faker, numpy)', 'Хранилище в PostgreSQL (звезда)', 'SQL-витрины', 'Дашборд CFO', 'Дашборд риска', 'Кейс-стади: 3 инсайта, 3 рекомендации', 'Статья + видео на 3 минуты'] },
  { id: 'p8', n: 8, title: 'Эта обучающая платформа', week: 'Весь путь', stack: 'React, TypeScript', goal: 'Показывает системность и доведение дел до конца.', checklist: ['Опубликовать на GitHub Pages', 'README с описанием и скриншотами', 'Ссылка в резюме и LinkedIn'] },
];

export const POST_IDEAS: string[] = [
  'Итоги недели: 3 вещи, которые я понял про оконные функции SQL',
  'XNPV против NPV: почему в финмодели нужна XNPV (карусель)',
  'Как посчитать эффективную ставку «рассрочки 0%»: разбор на одном примере',
  'Средневзвешенная ставка портфеля: почему AVERAGE врёт',
  'Мой дашборд P&L в Power BI: 3 инсайта из данных маркетплейса',
  'Когортный анализ в SQL за 15 минут: шаблон запроса',
  'Что такое винтажный анализ и почему банки смотрят на него раньше NPL',
  'Юнит-экономика доставки: из чего складывается маржа одного заказа',
  'Как я готовился к PL-300 за 4 недели',
  '5 ошибок новичка в DAX, которые я совершил',
  'Курс сума за год: дашборд на открытых данных ЦБ РУз',
  'A/B-тест: почему нельзя останавливать тест при первой значимости',
  'LTV считают по марже, а не по выручке: пример с цифрами',
  'Мой путь в финансовую аналитику: месяц 1 — что получилось и что нет',
  'Power Query «из папки»: как перестать склеивать отчёты руками',
];

export const TEMPLATES: { title: string; text: string }[] = [
  {
    title: 'Аналитику из Uzum (просьба о совете)',
    text: 'Здравствуйте, [Имя]! Я изучаю финансовую аналитику и собрал проект по кредитному риску рассрочки (винтажи и скоринг): [ссылка]. Вы работаете в аналитике Uzum. Можно задать 2 вопроса: какие навыки вы считаете ключевыми для джуна в вашей команде и что бы вы улучшили в моём проекте? Буду благодарен за 10 минут вашего времени.',
  },
  {
    title: 'Рекрутеру',
    text: 'Здравствуйте, [Имя]! Я Finance/Data Analyst (SQL, Power BI — сертификат PL-300, Python). Вижу, что Uzum активно растёт в финтехе. Мне особенно интересны [Uzum Nasiya / Uzum Bank]. Портфолио: [ссылка] (дашборд CFO, анализ кредитного риска, финмодель). Если появятся junior-позиции в аналитике, буду рад пообщаться.',
  },
  {
    title: 'После митапа',
    text: 'Здравствуйте, [Имя]! Был сегодня на [мероприятие], очень понравился ваш доклад про [тема] — особенно мысль о [деталь]. Я сейчас изучаю финансовую аналитику и делаю проекты на похожие темы: [ссылка]. Буду рад оставаться на связи!',
  },
  {
    title: 'Сопроводительное письмо (коротко)',
    text: 'Здравствуйте! Откликаюсь на позицию [название]. За последние 5 месяцев я системно освоил SQL (PostgreSQL, ClickHouse), Power BI (сертификат PL-300), Excel-моделирование и Python. Самый релевантный проект для вас — [проект]: [1 строка с результатом в цифрах]. Мне интересна [компания], потому что [конкретная причина]. Портфолио: [ссылка]. Буду рад обсудить, чем могу быть полезен.',
  },
];

export const INTERVIEW: { cat: string; q: string; a: string }[] = [
  { cat: 'SQL', q: 'Разница WHERE и HAVING?', a: 'WHERE фильтрует строки до группировки, HAVING — группы после агрегации.' },
  { cat: 'SQL', q: 'Разница ROW_NUMBER, RANK, DENSE_RANK?', a: '1,2,3,4 / 1,2,2,4 / 1,2,2,3 при одинаковых значениях.' },
  { cat: 'SQL', q: 'Как найти дубликаты?', a: 'GROUP BY ключ HAVING COUNT(*) > 1 или ROW_NUMBER() OVER (PARTITION BY ключ) > 1.' },
  { cat: 'SQL', q: 'Чем LEFT JOIN отличается от INNER?', a: 'LEFT сохраняет все строки левой таблицы, подставляя NULL; INNER — только совпадения.' },
  { cat: 'SQL', q: 'Как посчитать retention когорт?', a: 'CTE: месяц первого заказа клиента → активность по месяцам → число активных / размер когорты.' },
  { cat: 'Статистика', q: 'Что такое p-value?', a: 'Вероятность получить такой или более экстремальный результат при верной нулевой гипотезе.' },
  { cat: 'Статистика', q: 'Как определить длительность A/B-теста?', a: 'Рассчитать размер выборки по базовой метрике, MDE, α и мощности; поделить на трафик; минимум 1–2 полные недели.' },
  { cat: 'Статистика', q: 'Среднее или медиана для чека?', a: 'Медиана устойчива к выбросам; показывать обе и распределение.' },
  { cat: 'Финансы', q: 'Как связаны три формы отчётности?', a: 'Чистая прибыль → CF и капитал в балансе; денежные средства на конец периода в CF = строке баланса.' },
  { cat: 'Финансы', q: 'EBITDA против чистой прибыли?', a: 'EBITDA — до процентов, налогов и амортизации: операционная эффективность без учёта структуры капитала и инвестиций.' },
  { cat: 'Финансы', q: 'Как считать LTV?', a: 'ARPU × маржа × время жизни (≈ ARPU × маржа / churn). Обязательно по марже.' },
  { cat: 'Финансы', q: 'Что такое NPL и cost of risk?', a: 'NPL — доля кредитов с просрочкой 90+; CoR — резервы за период / средний портфель.' },
  { cat: 'Финансы', q: 'На чём зарабатывает рассрочка 0%?', a: 'Комиссия магазина (MDR), штрафы за просрочку, кросс-продажи, иногда комиссия клиента.' },
  { cat: 'Кейс', q: 'GMV упал на 15% за неделю. Действия?', a: 'Уточнить → проверить данные → декомпозиция (покупатели × частота × чек, срезы) → гипотезы → проверка → вывод.' },
  { cat: 'Кейс', q: 'Approval rate вырос, через 3 месяца выросла просрочка. Что анализировать?', a: 'Винтажи до и после, изменение скоринга и порога, сегменты и каналы новых одобрений, roll rates.' },
  { cat: 'Кейс', q: 'Какие 5 метрик на дашборд CFO маркетплейса?', a: 'GMV, выручка и take rate, contribution margin, CAC и LTV/CAC (или payback), cash burn / EBITDA.' },
  { cat: 'Поведение', q: 'Расскажите о себе', a: 'Кто вы (1 фраза) → что умеете с примером → почему эта компания → что ищете. 60–90 секунд.' },
  { cat: 'Поведение', q: 'Почему аналитика и почему Uzum?', a: 'Личная мотивация + конкретика о бизнесе компании (продукты, рост, финтех) + чем ваш опыт полезен.' },
];

export const JOB_STAGES: { id: string; title: string }[] = [
  { id: 'wishlist', title: 'Хочу откликнуться' },
  { id: 'applied', title: 'Отклик' },
  { id: 'screening', title: 'Скрининг' },
  { id: 'test', title: 'Тестовое' },
  { id: 'interview', title: 'Интервью' },
  { id: 'offer', title: 'Оффер 🎉' },
  { id: 'rejected', title: 'Отказ' },
];
