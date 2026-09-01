import assert from 'node:assert/strict';
import { test } from 'node:test';

const {
  ADMIN_REQUEST_PATH_HEADER,
  ADMIN_ROUTES,
  canViewAdminRoute,
  createAdminForwardedHeaders,
  getVisibleAdminRoutes,
  resolveAdminRoute,
} = await import('../src/lib/admin/route-access.ts');

test('every administrative route maps to one explicit permission domain', () => {
  assert.equal(ADMIN_ROUTES.length, 8);
  for (const route of ADMIN_ROUTES) {
    assert.equal(resolveAdminRoute(route.href)?.domain, route.domain);
    assert.equal(resolveAdminRoute(`${route.href}/`)?.domain, route.domain);
  }
});

test('scientific staff only sees and opens overview, roadmap and operations', () => {
  const roles = ['scientific_operator', 'scientific_reviewer'];
  assert.deepEqual(
    getVisibleAdminRoutes(roles).map((route) => route.href),
    ['/admin', '/admin/roadmap', '/admin/kanban'],
  );
  assert.equal(canViewAdminRoute('/admin/kanban/pedido-123', roles).allowed, true);
  assert.deepEqual(canViewAdminRoute('/admin/equipe', roles), {
    allowed: false,
    domain: 'team_access',
    reason: 'permission_not_granted',
  });
});

test('founder and auditor can view every route while action controls remain separate', () => {
  assert.deepEqual(getVisibleAdminRoutes(['founder']), ADMIN_ROUTES);
  assert.deepEqual(getVisibleAdminRoutes(['auditor']), ADMIN_ROUTES);
});

test('domain-specific operators cannot cross into unrelated administrative routes', () => {
  assert.equal(canViewAdminRoute('/admin/financeiro', ['finance_operator']).allowed, true);
  assert.equal(canViewAdminRoute('/admin/kanban', ['finance_operator']).allowed, false);
  assert.equal(canViewAdminRoute('/admin/equipe', ['finance_operator']).allowed, false);
});

test('missing, unknown and prefix-confusion paths fail closed', () => {
  for (const pathname of [null, '', '/admin/desconhecido', '/admin/roadmap-evil', '/administrator']) {
    assert.deepEqual(canViewAdminRoute(pathname, ['founder']), {
      allowed: false,
      domain: null,
      reason: 'route_not_recognized',
    });
  }
});

test('trusted path forwarding overwrites a client-supplied administrative path', () => {
  const headers = createAdminForwardedHeaders(
    { [ADMIN_REQUEST_PATH_HEADER]: '/admin/equipe', authorization: 'redacted' },
    '/admin/kanban',
  );

  assert.equal(headers.get(ADMIN_REQUEST_PATH_HEADER), '/admin/kanban');
  assert.equal(headers.get('authorization'), 'redacted');
});
