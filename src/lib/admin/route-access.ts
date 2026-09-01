import {
  decidePermission,
  type AdminDomain,
  type AdminPrincipal,
  type AdminRole,
} from './access-control.ts';

export const ADMIN_REQUEST_PATH_HEADER = 'x-metai-admin-path';

export interface AdminRouteDefinition {
  href: string;
  label: string;
  domain: AdminDomain;
  exact?: boolean;
}

export interface AdminRouteAccessDecision {
  allowed: boolean;
  domain: AdminDomain | null;
  reason: 'permission_granted' | 'permission_not_granted' | 'route_not_recognized';
}

export const ADMIN_ROUTES: readonly AdminRouteDefinition[] = [
  { href: '/admin', label: 'Visão geral', domain: 'overview', exact: true },
  { href: '/admin/roadmap', label: 'Roadmap', domain: 'roadmap' },
  { href: '/admin/kanban', label: 'Operação', domain: 'scientific_operations' },
  { href: '/admin/leads', label: 'Leads e clientes', domain: 'leads_customers' },
  { href: '/admin/financeiro', label: 'Financeiro', domain: 'finance' },
  { href: '/admin/equipe', label: 'Equipe e acessos', domain: 'team_access' },
  { href: '/admin/auditoria', label: 'Auditoria', domain: 'audit' },
  { href: '/admin/configuracoes', label: 'Configurações', domain: 'settings' },
] as const;

function normalizePathname(pathname: string): string {
  if (pathname === '/') return pathname;
  return pathname.replace(/\/+$/, '');
}

export function resolveAdminRoute(pathname: string | null): AdminRouteDefinition | null {
  if (!pathname) return null;
  const normalized = normalizePathname(pathname);

  return ADMIN_ROUTES.find((route) => (
    route.exact
      ? normalized === route.href
      : normalized === route.href || normalized.startsWith(`${route.href}/`)
  )) ?? null;
}

function routePrincipal(roles: readonly AdminRole[]): AdminPrincipal {
  return {
    id: 'admin-route-access',
    displayName: 'Admin route access',
    roles: [...roles],
    isLeo: false,
  };
}

export function canViewAdminRoute(
  pathname: string | null,
  roles: readonly AdminRole[],
): AdminRouteAccessDecision {
  const route = resolveAdminRoute(pathname);
  if (!route) return { allowed: false, domain: null, reason: 'route_not_recognized' };

  const decision = decidePermission(routePrincipal(roles), { domain: route.domain, action: 'view' });
  return {
    allowed: decision.allowed,
    domain: route.domain,
    reason: decision.allowed ? 'permission_granted' : 'permission_not_granted',
  };
}

export function getVisibleAdminRoutes(roles: readonly AdminRole[]): readonly AdminRouteDefinition[] {
  const principal = routePrincipal(roles);
  return ADMIN_ROUTES.filter((route) => (
    decidePermission(principal, { domain: route.domain, action: 'view' }).allowed
  ));
}

export function createAdminForwardedHeaders(
  incoming: HeadersInit,
  pathname: string,
): Headers {
  const headers = new Headers(incoming);
  headers.set(ADMIN_REQUEST_PATH_HEADER, pathname);
  return headers;
}
