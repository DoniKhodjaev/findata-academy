import { useState } from 'react';
import { useStore, currentWeek, journalStreak, toISO } from '../lib/store';
import { WEEKS } from '../data/roadmap';
import { counters, levelOf, xpOf, unlocked } from '../lib/gamification';
import { Button, Card, Tabs } from './ui';
import { MascotSay } from './Mascot';
import { plural } from '../lib/plural';

type Channel = 'linkedin' | 'telegram';

/** Черновик поста «Итоги недели» из реального прогресса — для LinkedIn и Telegram. */
export function WeeklyPost() {
  const s = useStore((x) => x);
  const [ch, setCh] = useState<Channel>('linkedin');
  const [copied, setCopied] = useState(false);
  const wk = currentWeek(s);
  const week = WEEKS[wk];
  const weekAgo = toISO(new Date(Date.now() - 7 * 86400000));
  const entries = s.journal.filter((e) => e.date > weekAgo);
  const hours = entries.reduce((a, e) => a + (e.hours || 0), 0);
  const topics = [...new Set(entries.flatMap((e) => e.topics.split(/[,;]/).map((t) => t.trim()).filter(Boolean)))].slice(0, 5);
  const c = counters(s);
  const lv = levelOf(xpOf(s));
  const ach = unlocked(s).slice(-2).map((a) => a.title);
  const streak = journalStreak(s.journal);
  const profile = s.profile?.enabled && s.profile.slug ? `${window.location.origin}${window.location.pathname}#/u/${s.profile.slug}` : '';

  const linkedin = [
    `Неделя ${wk} моего пути в финансовую аналитику 📊`,
    '',
    `Тема недели: ${week.title}.`,
    hours ? `За 7 дней — ${Math.round(hours)} ч практики${streak >= 3 ? `, серия ${plural(streak, ['день', 'дня', 'дней'])} подряд 🔥` : ''}.` : '',
    topics.length ? `\nЧто разобрал:\n${topics.map((t) => `• ${t}`).join('\n')}` : `\nЧто разобрал:\n${week.theory.slice(0, 3).map((t) => `• ${t}`).join('\n')}`,
    '',
    (() => {
      const parts = [c.lessons && plural(c.lessons, ['урок', 'урока', 'уроков']), c.tasks && `${plural(c.tasks, ['задача', 'задачи', 'задач'])} с автопроверкой (SQL, Excel, Python)`, c.labs && `${plural(c.labs, ['практикум', 'практикума', 'практикумов'])} на реальных данных`].filter(Boolean);
      return parts.length ? `Всего на пути: ${parts.join(', ')}.` : '';
    })(),
    ach.length ? `Последние достижения: ${ach.join(', ')}.` : '',
    '',
    'Главный вывод недели: [одна мысль, которую ты понял — своими словами]',
    '',
    'Буду рад советам от аналитиков финтеха и e-commerce: что бы вы добавили в мою программу?',
    profile ? `\nМой прогресс: ${profile}` : '',
    '',
    '#dataanalytics #финансоваяаналитика #SQL #PowerBI #Python #Uzbekistan',
  ].filter((x, i, arr) => !(x === '' && arr[i - 1] === '')).join('\n').replace(/\n{3,}/g, '\n\n');

  const telegram = [
    `📊 Неделя ${wk}: ${week.title}`,
    hours ? `⏱ ${Math.round(hours)} ч за неделю${streak >= 3 ? ` · 🔥 серия ${streak} дн.` : ''}` : '',
    `⭐ Уровень ${lv.n} — ${lv.title}`,
    '',
    topics.length ? topics.map((t) => `✅ ${t}`).join('\n') : week.theory.slice(0, 3).map((t) => `📖 ${t}`).join('\n'),
    '',
    '💡 Инсайт недели: [одна мысль своими словами]',
    profile ? `\n👉 ${profile}` : '',
  ].filter(Boolean).join('\n');

  const text = ch === 'linkedin' ? linkedin : telegram;
  return (
    <Card className="mt-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <MascotSay pose="teach" size={64}>
          <b>Пост «Итоги недели»</b> — я собрал черновик из твоего прогресса. Допиши главный вывод своими словами и публикуй.
        </MascotSay>
        <Tabs value={ch} onChange={setCh} tabs={[{ id: 'linkedin', label: 'LinkedIn' }, { id: 'telegram', label: 'Telegram' }]} />
      </div>
      <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-paper p-4 font-sans text-[14px] scrollbar-thin">{text}</pre>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? 'Скопировано ✓' : 'Копировать текст'}</Button>
        {ch === 'linkedin' && <a href="https://www.linkedin.com/feed/?shareActive=true" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-bold hover:bg-slate-50">Открыть LinkedIn ↗</a>}
      </div>
      <p className="mt-2 text-xs text-slate-500">Темы берутся из записей дневника за 7 дней. Пиши в дневник, что изучил, — пост станет точнее.</p>
    </Card>
  );
}
