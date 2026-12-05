// Сервис-воркер FinData Academy: работа без интернета.
// Страница — всегда свежая с сервера (иначе она может ссылаться на удалённые файлы старой версии), офлайн — из кеша.
// Тяжёлые неизменяемые файлы (хешированные ассеты, wasm, маскот, практикумы) — сначала кеш.
const CACHE = 'findata-v3';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './mascot/hello.webp'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(CORE))
      .catch(() => {}) // нет места или нет сети — работаем без предзагрузки
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('findata-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** Кладём копию ответа в кеш. Копию делаем сразу — до того, как страница прочитает тело ответа. */
function remember(req, res) {
  if (!(res.ok || res.type === 'opaque')) return;
  const copy = res.clone();
  caches
    .open(CACHE)
    .then((c) => c.put(req, copy))
    .catch(() => {}); // переполнен кеш — не страшно
}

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
            remember(req, res);
            return res;
          }),
      ),
    );
    return;
  }

  const isPage = req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/');
  // Для страницы — мимо HTTP-кеша браузера (запрос навигации нельзя пересоздать с параметрами, поэтому fetch по URL)
  const network = isPage ? fetch(url.href, { cache: 'no-store', credentials: 'same-origin' }) : fetch(req);
  e.respondWith(
    network
      .then((res) => {
        remember(isPage ? './index.html' : req, res);
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))),
  );
});
