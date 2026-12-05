// FinData Academy — Telegram-бот напоминаний.
// Маршруты:
//   GET  ?task=info    → имя бота (для кнопки «Подключить» в приложении)
//   GET  ?task=setup   → регистрирует webhook и команды бота (один раз после добавления токена)
//   POST ?task=remind  → ежечасный вызов из pg_cron (проверяется секрет из Vault)
//   POST (webhook)     → сообщения от Telegram (проверяется секретный заголовок)
// Секрет: FINDATA_BOT_TOKEN (Supabase → Edge Functions → Secrets).
import { createClient } from 'npm:@supabase/supabase-js@2';

const TOKEN = Deno.env.get('FINDATA_BOT_TOKEN') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const SITE = 'https://donikhodjaev.github.io/findata-academy/';
const SELF = `${SUPABASE_URL}/functions/v1/findata-bot`;
const TZ_OFFSET_HOURS = 5; // Ташкент, UTC+5

const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization' };
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...cors } });

async function sha256hex(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const webhookSecret = async () => (await sha256hex('findata-webhook:' + TOKEN)).slice(0, 48);

/** Сравнение секретов за постоянное время (без утечки по времени ответа). */
function safeEqual(a: string, b: string) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

async function tg(method: string, body: Record<string, unknown>) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return r.json();
}

const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function tashkentNow() {
  const d = new Date(Date.now() + TZ_OFFSET_HOURS * 3600_000);
  return { hour: d.getUTCHours(), date: d.toISOString().slice(0, 10) };
}

interface Digest { date?: string; week?: number; weekTitle?: string; items?: string[]; streak?: number; dueCards?: number; done?: number; total?: number }

function digestText(d: Digest, intro = '🐆 <b>Бари на связи!</b> Время учёбы.') {
  const { date } = tashkentNow();
  const lines = [intro, ''];
  if (d.week !== undefined) lines.push(`🗺 Неделя ${d.week}: ${esc(d.weekTitle)}`);
  if (d.streak) lines.push(`🔥 Серия: ${d.streak} дн. подряд — не прерывай!`);
  if (d.date === date && d.items?.length) {
    lines.push('', `<b>План на сегодня</b> (${d.done ?? 0}/${d.total ?? d.items.length}):`);
    d.items.slice(0, 7).forEach((x) => lines.push(`• ${esc(x)}`));
  } else {
    lines.push('', 'Открой платформу — Бари соберёт план на сегодня: урок, задачи, карточки и пост.');
  }
  if (d.dueCards) lines.push('', `🧠 Карточек к повторению: ${d.dueCards}`);
  lines.push('', `👉 <a href="${SITE}">Открыть FinData Academy</a>`);
  return lines.join('\n');
}

async function handleUpdate(update: any) {
  const msg = update.message ?? update.edited_message;
  if (!msg?.text) return;
  const chatId = msg.chat.id as number;
  const text = String(msg.text).trim();
  const [cmd, arg] = text.split(/\s+/, 2);

  if (cmd === '/start' && arg) {
    const { data: row } = await db.from('findata_reminders').select('user_id, hour').eq('link_code', arg).maybeSingle();
    if (!row) {
      await tg('sendMessage', { chat_id: chatId, text: 'Код подключения не найден или устарел. Нажми «Подключить Telegram» в настройках платформы ещё раз.' });
      return;
    }
    // Один чат — один аккаунт: отвязываем этот чат от других записей
    await db.from('findata_reminders').update({ chat_id: null }).eq('chat_id', chatId).neq('user_id', row.user_id);
    await db.from('findata_reminders').update({ chat_id: chatId, enabled: true, link_code: null }).eq('user_id', row.user_id);
    await tg('sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: `✅ Готово! Я Бари и буду напоминать об учёбе каждый день в <b>${String(row.hour).padStart(2, '0')}:00</b> (Ташкент).\n\nКоманды:\n/today — план на сегодня\n/stop — выключить напоминания\n/start — включить снова`,
    });
    return;
  }

  const { data: row } = await db.from('findata_reminders').select('user_id, digest, enabled, hour').eq('chat_id', chatId).maybeSingle();
  if (!row) {
    await tg('sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: `Привет! Я Бари 🐆 — бот напоминаний FinData Academy.\n\nЧтобы подключиться, открой <a href="${SITE}#/settings">Настройки</a> → «Напоминания в Telegram» → «Подключить».` });
    return;
  }
  if (cmd === '/stop') {
    await db.from('findata_reminders').update({ enabled: false }).eq('chat_id', chatId);
    await tg('sendMessage', { chat_id: chatId, text: 'Напоминания выключены. Включить снова — /start' });
  } else if (cmd === '/start') {
    await db.from('findata_reminders').update({ enabled: true }).eq('chat_id', chatId);
    await tg('sendMessage', { chat_id: chatId, text: `Напоминания включены: каждый день в ${String(row.hour).padStart(2, '0')}:00 по Ташкенту.` });
  } else if (cmd === '/today') {
    await tg('sendMessage', { chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true, text: digestText(row.digest ?? {}, '🐆 <b>План от Бари</b>') });
  } else {
    await tg('sendMessage', { chat_id: chatId, text: 'Команды: /today — план на сегодня, /stop — выключить напоминания, /start — включить.' });
  }
}

async function remind() {
  const { hour, date } = tashkentNow();
  const { data: rows, error } = await db
    .from('findata_reminders')
    .select('user_id, chat_id, digest, last_sent')
    .eq('enabled', true)
    .eq('hour', hour)
    .not('chat_id', 'is', null);
  if (error) return { error: error.message };
  let sent = 0;
  for (const r of rows ?? []) {
    if (r.last_sent === date) continue;
    const res = await tg('sendMessage', { chat_id: r.chat_id, parse_mode: 'HTML', disable_web_page_preview: true, text: digestText(r.digest ?? {}) });
    if (res.ok) {
      sent++;
      await db.from('findata_reminders').update({ last_sent: date }).eq('user_id', r.user_id);
    } else if (res.error_code === 403) {
      // Пользователь заблокировал бота — выключаем
      await db.from('findata_reminders').update({ enabled: false }).eq('user_id', r.user_id);
    }
  }
  return { hour, due: rows?.length ?? 0, sent };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const url = new URL(req.url);
  const task = url.searchParams.get('task');

  if (task === 'info') {
    if (!TOKEN) return json({ configured: false });
    const me = await tg('getMe', {});
    return json({ configured: !!me.ok, username: me.result?.username ?? null });
  }
  if (!TOKEN) return json({ error: 'FINDATA_BOT_TOKEN не задан в секретах Edge Functions' }, 503);

  if (task === 'setup') {
    const hook = await tg('setWebhook', { url: SELF, secret_token: await webhookSecret(), allowed_updates: ['message'], drop_pending_updates: true });
    const cmds = await tg('setMyCommands', { commands: [
      { command: 'today', description: 'План на сегодня' },
      { command: 'stop', description: 'Выключить напоминания' },
      { command: 'start', description: 'Включить напоминания' },
    ] });
    return json({ webhook: hook.ok, commands: cmds.ok, description: hook.description });
  }

  if (task === 'remind') {
    const secret = req.headers.get('x-cron-secret') ?? '';
    const { data: ok } = await db.rpc('findata_cron_secret_ok', { p_secret: secret });
    if (!ok) return json({ error: 'forbidden' }, 403);
    return json(await remind());
  }

  if (req.method === 'POST') {
    if (!safeEqual(req.headers.get('x-telegram-bot-api-secret-token') ?? '', await webhookSecret())) return json({ error: 'forbidden' }, 403);
    try {
      await handleUpdate(await req.json());
    } catch (e) {
      console.error('update failed', e);
    }
    return json({ ok: true });
  }
  return json({ error: 'not found' }, 404);
});
