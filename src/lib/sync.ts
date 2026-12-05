import { useSyncExternalStore } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, redirectUrl } from './supabase';
import { safeSet } from './safeStorage';
import { getState, applyRemoteState, onLocalChange, isFresh, type State } from './store';
import { mergeStates } from './merge';
import { publishProfile } from './profile';
import { pushDigest } from './telegram';

let lastProfilePush = 0;
function maybePublishProfile() {
  const st = getState();
  if (!st.profile?.enabled || Date.now() - lastProfilePush < 60_000) return;
  lastProfilePush = Date.now();
  publishProfile(st).catch(() => {});
}

/**
 * Автосинхронизация прогресса с Supabase.
 * - Локальные изменения отправляются через 1,5 с после последней правки.
 * - Облако проверяется при возврате на вкладку и каждые 30 с.
 * - Если менялись и устройство, и облако — данные сливаются (ничего не теряется).
 */

export type SyncStatus = 'off' | 'syncing' | 'saved' | 'offline' | 'error';

interface SyncInfo {
  status: SyncStatus;
  email: string | null;
  lastSync: number | null; // время последней успешной синхронизации (ms)
  error: string | null;
}

const META_KEY = 'fda-sync-meta';
interface Meta {
  remoteVersion: string | null; // updated_at облачной строки на момент последней синхронизации
  dirty: boolean; // есть локальные изменения, ещё не отправленные в облако
  userId: string | null;
}

function loadMeta(): Meta {
  try {
    return { remoteVersion: null, dirty: false, userId: null, ...JSON.parse(localStorage.getItem(META_KEY) ?? '{}') };
  } catch {
    return { remoteVersion: null, dirty: false, userId: null };
  }
}
let meta = loadMeta();
const saveMeta = () => safeSet(META_KEY, JSON.stringify(meta));

let info: SyncInfo = { status: 'off', email: null, lastSync: null, error: null };
const listeners = new Set<() => void>();
function setInfo(p: Partial<SyncInfo>) {
  info = { ...info, ...p };
  listeners.forEach((l) => l());
}

export function useSync(): SyncInfo {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => info,
  );
}

let userId: string | null = null;
let changeCounter = 0; // растёт при каждой локальной правке
let running: Promise<void> | null = null;
let rerun = false;
let timer: ReturnType<typeof setTimeout> | undefined;

async function doSync() {
  if (!userId) return;
  if (!navigator.onLine) {
    setInfo({ status: 'offline' });
    return;
  }
  setInfo({ status: 'syncing', error: null });

  const { data: row, error } = await supabase.from('findata_progress').select('state, updated_at').eq('user_id', userId).maybeSingle();
  if (error) throw error;

  const local = getState();
  if (row && row.updated_at !== meta.remoteVersion) {
    // В облаке есть изменения, которых это устройство ещё не видело
    const remote = row.state as State;
    const localHasOwnChanges = meta.remoteVersion === null ? !isFresh(local) : meta.dirty;
    if (!localHasOwnChanges) {
      if (meta.dirty) return void (rerun = true); // пользователь успел что-то отметить, пока шёл запрос
      applyRemoteState(remote);
      meta = { ...meta, remoteVersion: row.updated_at, dirty: false };
      saveMeta();
      setInfo({ status: 'saved', lastSync: Date.now() });
      return;
    }
    applyRemoteState(mergeStates(local, remote));
    meta.dirty = true;
  }

  if (!row || meta.dirty) {
    const counterAtSend = changeCounter;
    const { data, error: upErr } = await supabase
      .from('findata_progress')
      .upsert({ user_id: userId, state: getState() })
      .select('updated_at')
      .single();
    if (upErr) throw upErr;
    // Если пока шла отправка были новые правки — они уйдут следующим запуском
    meta = { ...meta, remoteVersion: data.updated_at, dirty: changeCounter !== counterAtSend };
    saveMeta();
    if (meta.dirty) rerun = true;
    maybePublishProfile();
    pushDigest().catch(() => {});
  }
  setInfo({ status: 'saved', lastSync: Date.now() });
}

export function syncNow(): Promise<void> {
  if (running) {
    rerun = true;
    return running;
  }
  running = doSync()
    .catch((e: Error) => setInfo({ status: navigator.onLine ? 'error' : 'offline', error: e.message }))
    .finally(() => {
      running = null;
      if (rerun) {
        rerun = false;
        void syncNow();
      }
    });
  return running;
}

function onSession(session: Session | null) {
  const uid = session?.user.id ?? null;
  if (uid === userId) return;
  userId = uid;
  if (!uid) {
    setInfo({ status: 'off', email: null });
    return;
  }
  if (meta.userId !== uid) {
    // Другой аккаунт на этом устройстве — начинаем синхронизацию с чистого листа
    meta = { remoteVersion: null, dirty: false, userId: uid };
    saveMeta();
  }
  setInfo({ email: session!.user.email ?? null });
  void syncNow();
}

let started = false;
export function initSync() {
  if (started) return;
  started = true;

  // Ошибка из ссылки в письме (например, ссылка устарела)
  // Supabase возвращает ошибку ссылки в ?query или в #hash (а #hash у нас занят роутером)
  const fromHash = window.location.hash.includes('error_description=') ? new URLSearchParams(window.location.hash.replace(/^#\/?/, '')) : null;
  const urlParams = new URLSearchParams(window.location.search);
  const urlError = urlParams.get('error_description') ?? fromHash?.get('error_description');
  const urlCode = urlParams.get('error_code') ?? fromHash?.get('error_code');
  if (urlError) {
    setInfo({ status: 'error', error: explainAuthError(urlCode, urlError) });
    window.history.replaceState(null, '', window.location.pathname + '#/settings');
  }

  supabase.auth.getSession().then(({ data, error }) => {
    if (error) setInfo({ status: 'error', error: explainAuthError(error.code ?? error.name, error.message) });
    onSession(data.session);
  });
  supabase.auth.onAuthStateChange((_event, session) => {
    onSession(session);
    // Убираем ?code=… из адреса после входа
    if (window.location.search) window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  });

  onLocalChange(() => {
    changeCounter++;
    meta.dirty = true;
    saveMeta();
    if (!userId) return;
    clearTimeout(timer);
    timer = setTimeout(() => void syncNow(), 1500);
  });

  const refresh = () => {
    if (userId && document.visibilityState === 'visible') void syncNow();
  };
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('online', refresh);
  setInterval(refresh, 30000);
}

/** Понятное объяснение типичных ошибок входа. */
export function explainAuthError(code: string | null | undefined, message: string): string {
  const c = (code ?? '') + ' ' + message;
  if (/otp_expired|expired|invalid/i.test(c)) return 'Ссылка или код устарели либо уже использованы. Запросите новое письмо и введите код из него.';
  if (/code verifier|PKCE|verifier/i.test(c)) return 'Ссылка открылась в другом браузере (например, во встроенном браузере почты). Введите 6-значный код из письма — он работает на любом устройстве.';
  if (/rate limit|too many|over_email_send_rate/i.test(c)) return 'Слишком много писем за короткое время. Подождите около часа и попробуйте снова.';
  return message;
}

export async function signIn(email: string) {
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectUrl() } });
  if (error) throw new Error(explainAuthError(error.code, error.message));
}

/** Вход по коду из письма: не зависит от браузера и устройства. */
export async function verifyCode(email: string, code: string) {
  const { error } = await supabase.auth.verifyOtp({ email, token: code.replace(/\s/g, ''), type: 'email' });
  if (error) throw new Error(explainAuthError(error.code, error.message));
  setInfo({ error: null });
}

export async function signOut() {
  await syncNow();
  await supabase.auth.signOut();
  meta = { remoteVersion: null, dirty: false, userId: null };
  saveMeta();
}
