import { useEffect, useRef, useState, type ReactNode } from 'react';

export type Pose = 'hello' | 'celebrate' | 'think' | 'teach' | 'cheer' | 'oops';

const ALT: Record<Pose, string> = {
  hello: 'Бари машет лапой',
  celebrate: 'Бари празднует с кубком',
  think: 'Бари размышляет с лупой',
  teach: 'Бари объясняет у доски',
  cheer: 'Бари показывает «класс» с пиалой чая',
  oops: 'Бари почёсывает голову',
};

/** Позы, для которых есть живая анимация (Higgsfield → WebM с прозрачностью). */
const ANIMATED: Partial<Record<Pose, true>> = { hello: true, celebrate: true, teach: true };

export const mascotUrl = (pose: Pose) => `${import.meta.env.BASE_URL}mascot/${pose}.webp`;
const animUrl = (pose: Pose) => `${import.meta.env.BASE_URL}mascot/anim/${pose}.webm`;

let alphaVideo: boolean | undefined;
/** WebM VP9 с прозрачностью умеют Chrome, Edge, Firefox и Android. Safari и все браузеры на iOS — нет (там был бы чёрный фон). */
function canPlayAlphaVideo() {
  if (alphaVideo !== undefined) return alphaVideo;
  try {
    const ua = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const safari = /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(ua);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    alphaVideo = !ios && !safari && !reduced && !saveData && document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== '';
  } catch {
    alphaVideo = false;
  }
  return alphaVideo;
}

/** Бари — снежный барс-аналитик, маскот платформы. Для части поз — живая анимация, иначе картинка. */
export function Mascot({ pose = 'hello', size = 96, className = '', still = false }: { pose?: Pose; size?: number; className?: string; still?: boolean }) {
  const [failed, setFailed] = useState(false);
  const animate = !still && !failed && size >= 56 && !!ANIMATED[pose] && canPlayAlphaVideo();
  if (!animate) {
    return <img src={mascotUrl(pose)} alt={ALT[pose]} width={size} height={size} loading="lazy" className={`select-none ${className}`} draggable={false} />;
  }
  // У видео своё движение — «парение» поверх него выглядит суетливо
  return <MascotVideo pose={pose} size={size} className={className.replace(/\banimate-float\b/g, '')} onFail={() => setFailed(true)} />;
}

function MascotVideo({ pose, size, className, onFail }: { pose: Pose; size: number; className: string; onFail: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  // Играем только когда Бари на экране — экономим батарею
  useEffect(() => {
    const v = ref.current;
    if (!v || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [pose]);
  return (
    <video
      ref={ref}
      key={pose}
      src={animUrl(pose)}
      poster={mascotUrl(pose)}
      width={size}
      height={size}
      muted
      loop
      playsInline
      autoPlay
      preload="metadata"
      disablePictureInPicture
      aria-label={ALT[pose]}
      role="img"
      onError={onFail}
      className={`pointer-events-none select-none object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** Маскот с репликой в «облачке». */
export function MascotSay({ pose = 'hello', size = 88, children, tone = 'light' }: { pose?: Pose; size?: number; children: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <div className="flex items-end gap-3">
      <Mascot pose={pose} size={size} className="shrink-0 animate-float" />
      <div className={`speech animate-pop relative mb-3 min-w-0 rounded-2xl px-4 py-3 text-[15px] leading-snug ${tone === 'dark' ? 'bg-white/10 text-white' : 'border border-line bg-white text-ink shadow-[0_6px_20px_-10px_rgba(15,27,45,0.25)]'}`}>
        <span className={`absolute -left-1.5 bottom-4 h-3 w-3 rotate-45 ${tone === 'dark' ? 'bg-white/10' : 'border-b border-l border-line bg-white'}`} />
        {children}
      </div>
    </div>
  );
}
