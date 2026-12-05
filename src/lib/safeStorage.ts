import { useSyncExternalStore } from 'react';

/**
 * Безопасная запись в localStorage.
 * Память localStorage (~5 МБ) общая для ВСЕХ сайтов на одном домене — например, всех проектов
 * на username.github.io. Если её заполнил другой сайт, запись падает с QuotaExceededError.
 * Здесь ошибка не роняет приложение: данные остаются в памяти (и в облаке при входе), а пользователь видит предупреждение.
 */
let full = false;
const listeners = new Set<() => void>();

export function safeSet(key: string, value: string, storage: Storage = localStorage): boolean {
  try {
    storage.setItem(key, value);
    if (full && storage === localStorage) {
      full = false;
      listeners.forEach((l) => l());
    }
    return true;
  } catch {
    if (storage === localStorage && !full) {
      full = true;
      listeners.forEach((l) => l());
    }
    return false;
  }
}

export function useStorageFull() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => full,
  );
}

/** Хранилище для Supabase-клиента: не падает при переполнении. */
export const safeAuthStorage = {
  getItem: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  setItem: (k: string, v: string) => {
    safeSet(k, v);
  },
  removeItem: (k: string) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* нет доступа к хранилищу */
    }
  },
};

export interface StorageItem {
  key: string;
  bytes: number;
  ours: boolean;
}

/** Что занимает место в localStorage этого домена. */
export function storageUsage(): { items: StorageItem[]; total: number } {
  const items: StorageItem[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)!;
      const bytes = (key.length + (localStorage.getItem(key)?.length ?? 0)) * 2; // UTF-16
      items.push({ key, bytes, ours: key.startsWith('fda-') });
    }
  } catch {
    /* нет доступа */
  }
  items.sort((a, b) => b.bytes - a.bytes);
  return { items, total: items.reduce((a, x) => a + x.bytes, 0) };
}
