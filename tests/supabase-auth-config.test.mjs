import assert from 'node:assert/strict';
import { test } from 'node:test';

const { createDefaultSupabaseAdminAuthConfig, validateSupabaseAdminAuthConfig } = await import('../src/lib/admin/supabase-auth-config.ts');

test('Supabase Auth config exposes password as the only admin login method', () => {
  const config = createDefaultSupabaseAdminAuthConfig({
    productionUrl: 'https://admin.example.com',
  });
  assert.deepEqual(config.loginMethods, ['password']);
  assert.deepEqual(validateSupabaseAdminAuthConfig(config), []);
});

test('Supabase Auth config fails closed for non-password methods and unsafe production URLs', () => {
  const config = {
    provider: 'supabase',
    version: '1.1.0',
    loginMethods: ['magic_link'],
    productionUrl: 'http://admin.example.com',
    failClosed: true,
  };
  assert.deepEqual(validateSupabaseAdminAuthConfig(config), ['password_login_required', 'unsafe_production_url']);
});
