import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Null keeps the existing anonymous app usable until a project is configured.
export const supabase = url && publishableKey && !url.includes('YOUR_PROJECT_REF') && !publishableKey.includes('YOUR_PUBLISHABLE_KEY')
  ? createClient(url, publishableKey)
  : null;

export function requireSupabase() {
  if (!supabase) throw new Error('Configure the Supabase URL and publishable key first.');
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
