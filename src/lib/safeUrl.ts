/** Разрешает только http/https-ссылки. Защита от javascript:/data: в пользовательских данных. */
export function safeUrl(u?: string | null): string | undefined {
  if (!u) return undefined;
  try {
    const x = new URL(u.trim());
    return x.protocol === 'http:' || x.protocol === 'https:' ? x.href : undefined;
  } catch {
    return undefined;
  }
}

/** Telegram: @username, username или ссылка t.me → безопасная https-ссылка. */
export function telegramUrl(v?: string | null): string | undefined {
  if (!v) return undefined;
  const t = v.trim();
  if (/^https?:\/\//i.test(t)) return safeUrl(t);
  const name = t.replace(/^@/, '');
  return /^[A-Za-z0-9_]{3,32}$/.test(name) ? `https://t.me/${name}` : undefined;
}

/** mailto только для значения, похожего на email. */
export function mailtoUrl(v?: string | null): string | undefined {
  if (!v) return undefined;
  const e = v.trim();
  return /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(e) ? `mailto:${encodeURIComponent(e).replace('%40', '@')}` : undefined;
}
