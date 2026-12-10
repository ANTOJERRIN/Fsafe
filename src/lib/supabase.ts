import { createClient } from '@supabase/supabase-js';

import { readSupabaseConfig } from './supabaseConfig';

const config = readSupabaseConfig(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
export const supabaseConfigError = config.error;

// Null keeps the existing anonymous app usable until a project is configured.
export const supabase = !config.error
  ? createClient(config.url!, config.key!)
  : null;

export function requireSupabase() {
  if (!supabase) throw new Error(supabaseConfigError ?? 'Supabase is not configured.');
  return supabase;
}

export async function signUp(email: string, password: string) {
  return requireSupabase().auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + window.location.pathname } });
}

export async function signIn(email: string, password: string) {
  return requireSupabase().auth.signInWithPassword({ email, password });
}

export async function signOut() {
  return requireSupabase().auth.signOut();
}
