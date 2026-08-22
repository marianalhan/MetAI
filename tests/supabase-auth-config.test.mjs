import assert from 'node:assert/strict';
import { test } from 'node:test';

const { createDefaultSupabaseAdminAuthConfig, validateSupabaseAdminAuthConfig } = await import('../src/lib/admin/supabase-auth-config.ts');

test('Supabase Auth config accepts localhost and HTTPS callbacks only', () => {
  const config = createDefaultSupabaseAdminAuthConfig({
    loginMethods: ['magic_link', 'password', 'password'],
    callbackUrls: ['http://localhost:3001/auth/callback', 'https://admin.example.com/auth/callback'],
    productionUrl: 'https://admin.example.com',
  });
  assert.deepEqual(config.loginMethods, ['magic_link', 'password']);
  assert.deepEqual(validateSupabaseAdminAuthConfig(config), []);
});

test('Supabase Auth config fails closed for unsafe or missing redirects', () => {
  const config = createDefaultSupabaseAdminAuthConfig({ loginMethods: [], callbackUrls: ['http://admin.example.com/auth/callback'], productionUrl: null });
  assert.deepEqual(validateSupabaseAdminAuthConfig(config), ['login_method_required', 'unsafe_callback_url']);
});
