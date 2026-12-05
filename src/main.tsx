import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { ErrorBoundary, isChunkError, reloadOnce } from './components/ErrorBoundary';
import { initSync } from './lib/sync';

initSync();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

// Приложение на телефон: сервис-воркер для установки и работы без интернета (только в собранной версии)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

// Vite сообщает, что не смог загрузить часть приложения (файлы старой версии удалены после обновления)
window.addEventListener('vite:preloadError', (e) => {
  e.preventDefault();
  reloadOnce();
});
window.addEventListener('unhandledrejection', (e) => {
  if (isChunkError(e.reason)) reloadOnce();
});
(window as unknown as { __fdaMounted?: boolean }).__fdaMounted = true;
