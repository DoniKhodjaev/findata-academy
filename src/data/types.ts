export type ResKind = 'course' | 'video' | 'practice' | 'doc' | 'book' | 'tool';

export interface Resource {
  t: string; // название
  u: string; // ссылка
  k: ResKind;
  ru?: boolean; // на русском
  free?: boolean;
}

export interface Week {
  n: number;
  month: number; // 0..5
  title: string;
  goal: string;
  theory: string[];
  practice: string[];
  deliverable: string;
  resources: Resource[];
  lessons: string[]; // id уроков
  certs?: string[]; // id сертификатов
  quiz?: string; // id теста
  labs?: string[]; // id практикумов
}

export interface Lesson {
  id: string;
  module: string;
  title: string;
  minutes: number;
  body: string; // markdown
}

export interface Module {
  id: string;
  title: string;
  icon: string;
  color: string; // tailwind-класс акцента
  desc: string;
}

export const r = (t: string, u: string, k: ResKind, opts: { ru?: boolean; free?: boolean } = {}): Resource => ({
  t,
  u,
  k,
  free: opts.free ?? true,
  ru: opts.ru,
});

export const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
