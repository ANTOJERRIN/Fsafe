import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSupabaseConfig } from './supabaseConfig';

test('missing and malformed configuration returns an error without throwing', () => {
  for (const url of [undefined, '', 'YOUR_PROJECT_REF', 'invalid', 'javascript:alert(1)', 'https://example.com/rest/v1', 'https://user:pass@example.com']) {
    assert.ok(readSupabaseConfig(url, 'sb_publishable_example').error);
  }
  assert.ok(readSupabaseConfig('https://example.supabase.co', '').error);
});

test('browser configuration rejects both forms of privileged credentials', () => {
  const jwt = `header.${btoa(JSON.stringify({ role: 'service_role' }))}.signature`;
  for (const key of ['sb_secret_example', jwt]) {
    assert.ok(readSupabaseConfig('https://example.supabase.co', key).error);
  }
});

test('publishable and legacy anon keys work with trimmed project settings', () => {
  const jwt = `header.${btoa(JSON.stringify({ role: 'anon' }))}.signature`;
  for (const key of ['sb_publishable_example', jwt]) {
    assert.deepEqual(readSupabaseConfig(' https://example.supabase.co \n', ` ${key} `), {
      url: 'https://example.supabase.co', key, error: null,
    });
  }
});
