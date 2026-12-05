/** Лёгкое конфетти без библиотек. Учитывает «уменьшение движения» в настройках системы. */
const COLORS = ['#10b981', '#34d399', '#f59e0b', '#fbbf24', '#0f1b2d', '#38bdf8', '#f472b6'];

export function celebrate(count = 90) {
  if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div');
  box.className = 'confetti-box';
  box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    const size = 6 + Math.random() * 7;
    p.style.left = `${Math.random() * 100}vw`;
    p.style.width = `${size}px`;
    p.style.height = `${size * (0.4 + Math.random() * 0.6)}px`;
    p.style.background = COLORS[i % COLORS.length];
    p.style.setProperty('--dx', `${(Math.random() - 0.5) * 240}px`);
    p.style.setProperty('--rot', `${(Math.random() - 0.5) * 1080}deg`);
    p.style.animationDuration = `${1.6 + Math.random() * 1.4}s`;
    p.style.animationDelay = `${Math.random() * 0.25}s`;
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3400);
}

/** Конфетти один раз на событие (например, «курс пройден»). */
const shown = new Set<string>();
export function celebrateOnce(key: string) {
  const k = `fda-celebrated:${key}`;
  try {
    if (shown.has(k) || localStorage.getItem(k)) return;
    shown.add(k);
    localStorage.setItem(k, '1');
  } catch {
    /* хранилище переполнено — помним в памяти */
  }
  celebrate();
}
