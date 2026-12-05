import { Component, type ReactNode } from 'react';

/** Вместо пустого экрана — понятное сообщение и кнопки восстановления. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    // Старая версия страницы ссылается на удалённые после обновления файлы — перезагружаемся один раз
    if (isChunkError(error)) reloadOnce();
    console.error(error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return <Fallback error={this.state.error} />;
  }
}

export const isChunkError = (e: unknown) => /dynamically imported module|Failed to fetch|Importing a module script failed|error loading dynamically|ChunkLoadError|Unable to preload/i.test(String((e as Error)?.message ?? e));

export function reloadOnce() {
  const key = 'fda-reloaded-at';
  let last = 0;
  try { last = Number(sessionStorage.getItem(key) || 0); } catch { /* нет доступа */ }
  if (Date.now() - last < 30_000) return; // защита от бесконечной перезагрузки
  try { sessionStorage.setItem(key, String(Date.now())); } catch { return; } // без отметки не перезагружаемся, чтобы не зациклиться
  location.reload();
}

export async function hardRefresh() {
  try {
    const regs = (await navigator.serviceWorker?.getRegistrations?.()) ?? [];
    await Promise.all(regs.map((r) => r.unregister()));
    const keys = (await caches?.keys?.()) ?? [];
    await Promise.all(keys.map((k) => caches.delete(k)));
  } finally {
    location.reload();
  }
}

function Fallback({ error }: { error: Error }) {
  const exportData = () => {
    const blob = new Blob([localStorage.getItem('fda-state-v1') ?? '{}'], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'findata-progress-backup.json';
    a.click();
  };
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, fontFamily: 'Manrope, system-ui, sans-serif', background: '#f6f4ee', color: '#0f1b2d' }}>
      <div style={{ maxWidth: 520, background: 'white', borderRadius: 24, padding: 28, boxShadow: '0 10px 40px rgba(15,27,45,0.12)', textAlign: 'center' }}>
        <img src={`${import.meta.env.BASE_URL}mascot/oops.webp`} alt="" width={120} height={120} style={{ margin: '0 auto' }} />
        <h1 style={{ fontSize: 24, fontWeight: 800, marginTop: 8 }}>Упс, что-то пошло не так</h1>
        <p style={{ marginTop: 8, color: '#475569' }}>Чаще всего это старая версия сайта в кэше браузера после обновления. Твой прогресс в безопасности.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 16 }}>
          <button onClick={() => location.reload()} style={btn('#10b981', 'white')}>Обновить страницу</button>
          <button onClick={() => void hardRefresh()} style={btn('#0f1b2d', 'white')}>Очистить кэш и обновить</button>
          <button onClick={exportData} style={btn('white', '#0f1b2d', true)}>Скачать резервную копию прогресса</button>
        </div>
        <details style={{ marginTop: 16, textAlign: 'left', fontSize: 12, color: '#64748b' }}>
          <summary style={{ cursor: 'pointer' }}>Подробности ошибки</summary>
          <pre style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{String(error?.stack ?? error)}</pre>
        </details>
      </div>
    </div>
  );
}

const btn = (bg: string, color: string, border = false) => ({ background: bg, color, border: border ? '1px solid #e4e0d5' : 'none', borderRadius: 12, padding: '10px 16px', fontWeight: 700, cursor: 'pointer' });
