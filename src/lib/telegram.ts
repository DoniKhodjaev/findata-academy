import { supabase } from './supabase';
import { getState, currentWeek, journalStreak, today } from './store';
import { todayPlan } from './today';
import { WEEKS } from '../data/roadmap';
import { REFERENCE } from '../data/reference';

const FN = 'https://dcneuqtjulqyvtfslopa.supabase.co/functions/v1/findata-bot';

export interface BotInfo { configured: boolean; username?: string | null }
export interface ReminderRow { chat_id: number | null; enabled: boolean; hour: number; link_code: string | null }

export async function botInfo(): Promise<BotInfo> {
  try {
    return await (await fetch(`${FN}?task=info`)).json();
  } catch {
    return { configured: false };
  }
}

export async function myReminder(): Promise<ReminderRow | null> {
  const { data } = await supabase.from('findata_reminders').select('chat_id, enabled, hour, link_code').maybeSingle();
  return data as ReminderRow | null;
}

/** Краткая сводка плана на сегодня — её бот пришлёт в выбранный час. */
export function buildDigest() {
  const s = getState();
  const wk = currentWeek(s);
  const plan = todayPlan(s, wk);
  return {
    date: today(),
    week: wk,
    weekTitle: WEEKS[wk].title,
    items: plan.map((x) => x.title),
    done: plan.filter((x) => s.done[x.key]).length,
    total: plan.length,
    streak: journalStreak(s.journal),
    dueCards: REFERENCE.filter((r) => !s.cards[r.id] || s.cards[r.id].due <= today()).length,
  };
}

/** Создаёт (или обновляет) запись напоминания и возвращает ссылку t.me для привязки чата. */
export async function connectTelegram(hour: number, username: string): Promise<string> {
  const { data: sess } = await supabase.auth.getSession();
  if (!sess.session) throw new Error('Сначала войдите в аккаунт в блоке «Синхронизация».');
  const code = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
  const { error } = await supabase
    .from('findata_reminders')
    .upsert({ user_id: sess.session.user.id, link_code: code, hour, enabled: true, digest: buildDigest() }, { onConflict: 'user_id' });
  if (error) throw new Error(error.message);
  return `https://t.me/${username}?start=${code}`;
}

export async function updateReminder(patch: Partial<Pick<ReminderRow, 'enabled' | 'hour'>>) {
  const { data: sess } = await supabase.auth.getSession();
  if (!sess.session) return;
  const { error } = await supabase.from('findata_reminders').update(patch).eq('user_id', sess.session.user.id);
  if (error) throw new Error(error.message);
}

export async function disconnectTelegram() {
  const { data: sess } = await supabase.auth.getSession();
  if (!sess.session) return;
  await supabase.from('findata_reminders').delete().eq('user_id', sess.session.user.id);
}

let lastDigest = 0;
/** Вызывается после синхронизации: обновляет сводку для бота (если бот подключён). */
export async function pushDigest() {
  if (Date.now() - lastDigest < 120_000) return;
  lastDigest = Date.now();
  const { data: sess } = await supabase.auth.getSession();
  if (!sess.session) return;
  await supabase.from('findata_reminders').update({ digest: buildDigest() }).eq('user_id', sess.session.user.id);
}
