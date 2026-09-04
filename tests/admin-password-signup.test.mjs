import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const {
  normalizeAdminAuthEmail,
  validateAdminPasswordSignup,
} = await import('../src/lib/admin/password-auth.ts');

test('password signup normalizes email and rejects weak credentials', () => {
  assert.equal(normalizeAdminAuthEmail('  Leo@MetAI.com.br '), 'leo@metai.com.br');
  assert.equal(validateAdminPasswordSignup({
    email: 'leo@metai.com.br',
    password: 'short',
    passwordConfirmation: 'short',
  }), 'A senha deve ter pelo menos 12 caracteres.');
  assert.equal(validateAdminPasswordSignup({
    email: 'leo@metai.com.br',
    password: 'password-only',
    passwordConfirmation: 'password-only',
  }), 'Use letras maiúsculas e minúsculas, número e símbolo na senha.');
  assert.equal(validateAdminPasswordSignup({
    email: 'leo@metai.com.br',
    password: 'Senha-Segura1',
    passwordConfirmation: 'Outra-Senha1',
  }), 'As senhas não coincidem.');
  assert.equal(validateAdminPasswordSignup({
    email: 'leo@metai.com.br',
    password: 'Senha-Segura1',
    passwordConfirmation: 'Senha-Segura1',
  }), null);
});

test('admin boundary offers password login and signup without privileged or email-link flows', async () => {
  const boundary = await readFile(new URL('../src/components/admin/AdminAccessBoundary.tsx', import.meta.url), 'utf8');
  const confirmationRoute = await readFile(new URL('../src/app/auth/confirm/route.ts', import.meta.url), 'utf8');

  assert.match(boundary, /auth\.signInWithPassword/);
  assert.match(boundary, /auth\.signUp/);
  assert.match(boundary, /Criar conta/);
  assert.match(boundary, /precisa ser liberada por Leo/);
  assert.doesNotMatch(boundary, /signInWithOtp|signInWithOAuth|service_role|admin_identities|admin_memberships|admin_role_assignments/);
  assert.doesNotMatch(confirmationRoute, /exchangeCodeForSession|verifyOtp|createAdminServerSupabase/);
  assert.match(confirmationRoute, /auth=password_only/);
});
