export function readSupabaseConfig(rawUrl?: string, rawKey?: string) {
  const url = rawUrl?.trim();
  const key = rawKey?.trim();
  if (!url || !key || url.includes('YOUR_PROJECT_REF') || key.includes('YOUR_PUBLISHABLE_KEY')) {
    return { error: 'Configure the Supabase URL and publishable key in the app environment.' };
  }
  try {
    const parsed = new URL(url);
    if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) throw new Error();
  } catch {
    return { error: 'The Supabase URL must be a valid HTTP or HTTPS project URL.' };
  }
  let role: string | undefined;
  try { role = JSON.parse(atob(key.split('.')[1])).role; } catch { /* Publishable keys are not JWTs. */ }
  if (key.startsWith('sb_secret_') || role === 'service_role') {
    return { error: 'Use a Supabase publishable key in the browser. Server secret keys are not supported.' };
  }
  return { url, key, error: null };
}
