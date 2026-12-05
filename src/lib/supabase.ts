import { createClient } from '@supabase/supabase-js';
import { safeAuthStorage } from './safeStorage';

// Публичные ключи: доступ к данным защищён политиками RLS (каждый видит только свою строку).
const SUPABASE_URL = 'https://dcneuqtjulqyvtfslopa.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_7C_nW4d5xlLtJTVzL8qg0g_ybUwj8dm';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    flowType: 'pkce', // код приходит в ?code=…, не конфликтует с HashRouter (#/…)
    detectSessionInUrl: true,
    persistSession: true,
    autoRefreshToken: true,
    storageKey: 'fda-auth',
    storage: safeAuthStorage,
  },
});

/** Куда вернуть пользователя из письма: текущая страница без query и hash. */
export const redirectUrl = () => window.location.origin + window.location.pathname;
