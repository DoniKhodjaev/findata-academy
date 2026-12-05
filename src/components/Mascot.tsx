import type { ReactNode } from 'react';

export type Pose = 'hello' | 'celebrate' | 'think' | 'teach' | 'cheer' | 'oops';

const ALT: Record<Pose, string> = {
  hello: 'Бари машет лапой',
  celebrate: 'Бари празднует с кубком',
  think: 'Бари размышляет с лупой',
  teach: 'Бари объясняет у доски',
  cheer: 'Бари показывает «класс» с пиалой чая',
  oops: 'Бари почёсывает голову',
};

export const mascotUrl = (pose: Pose) => `${import.meta.env.BASE_URL}mascot/${pose}.webp`;

/** Бари — снежный барс-аналитик, маскот платформы. */
export function Mascot({ pose = 'hello', size = 96, className = '' }: { pose?: Pose; size?: number; className?: string }) {
  return <img src={mascotUrl(pose)} alt={ALT[pose]} width={size} height={size} loading="lazy" className={`select-none ${className}`} draggable={false} />;
}

/** Маскот с репликой в «облачке». */
export function MascotSay({ pose = 'hello', size = 88, children, tone = 'light' }: { pose?: Pose; size?: number; children: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <div className="flex items-end gap-3">
      <Mascot pose={pose} size={size} className="shrink-0 animate-float" />
      <div className={`animate-pop relative mb-3 min-w-0 rounded-2xl px-4 py-3 text-[15px] leading-snug shadow-sm ${tone === 'dark' ? 'bg-white/10 text-white' : 'border border-line bg-white text-ink'}`}>
        <span className={`absolute -left-1.5 bottom-4 h-3 w-3 rotate-45 ${tone === 'dark' ? 'bg-white/10' : 'border-b border-l border-line bg-white'}`} />
        {children}
      </div>
    </div>
  );
}
