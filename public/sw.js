// Сервис-воркер FinData Academy: работа без интернета.
// Страница и ассеты: сначала сеть, при ошибке — кеш (свежая версия, но офлайн тоже работает).
// Тяжёлые неизменяемые файлы (хешированные ассеты, wasm, маскот, практикумы) — сначала кеш.
const CACHE = 'findata-v2';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './mascot/hello.webp'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Supabase и прочие API — только сеть
  if (url.origin !== self.location.origin && !url.hostname.includes('jsdelivr') && !url.hostname.includes('fonts.')) return;
  const immutable = /\/assets\/.+-[\w-]{6,}\.|\.wasm$|\.data$|\/mascot\/|\/icons\/|\/practice\/|jsdelivr|fonts\./.test(req.url);
  if (immutable) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok || res.type === 'opaque') caches.open(CACHE).then((c) => c.put(req, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }
  // Страница (index.html) — всегда свежая с сервера, иначе она может ссылаться на удалённые файлы старой версии
  const fresh = req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/') ? new Request(req, { cache: 'no-store' }) : req;
  e.respondWith(
    fetch(fresh)
      .then((res) => {
        if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()));
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))),
  );
});
