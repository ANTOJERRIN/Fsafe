import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

config({ path: '.env.local', quiet: true });
config({ quiet: true });
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error('Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY before running this check.');

// Read-only checks using the same public credentials as the web app.
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
let failed = false;
try {
  const response = await fetch(`${url.replace(/\/$/, '')}/auth/v1/settings`, {
    headers: { apikey: key }, signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Auth returned HTTP ${response.status}`);
  console.log('PASS Auth API reachable and public key accepted');
} catch (error) {
  failed = true;
  console.error(`FAIL Auth connectivity: ${error.message}`);
}
for (const [table, columns] of [
  ['activities', 'id,user_id,module,summary,risk_level,created_at'],
  ['quiz_attempts', 'id,user_id,category,difficulty,score,total,created_at'],
  ['emergency_contacts', 'id,user_id,label,phone,description'],
]) {
  const { data, error } = await db.from(table).select(columns).limit(1).abortSignal(AbortSignal.timeout(15_000));
  if (error && error.code === '42501') {
    console.log(`PASS ${table}: anonymous access denied`);
  } else if (error || data?.length) {
    failed = true;
    console.error(`FAIL ${table}: ${error ? `${error.code ?? ''} ${error.message}` : 'anonymous client can read private rows'}`);
  } else {
    console.log(`PASS ${table}: query succeeded with no anonymous rows`);
  }
}
console.log('Authenticated writes, account isolation and email links require separate signed-in checks.');
process.exitCode = failed ? 1 : 0;
