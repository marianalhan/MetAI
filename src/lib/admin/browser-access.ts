import { isAdminRole, type AdminRole } from './access-control.ts';

export const ADMIN_BROWSER_ACCESS_VERSION = '1.0.0';

export interface AuthorizedAdminBrowserAccess {
  state: 'authorized';
  requestId: string;
  identity: { userId: string; displayName: string };
  membership: { state: 'active'; roles: AdminRole[]; grantedAt: string };
}

export type AdminBrowserAccessState =
  | { state: 'checking' }
  | { state: 'signed_out' }
  | { state: 'disabled' }
  | { state: 'unavailable' }
  | { state: 'blocked'; reason: string }
  | AuthorizedAdminBrowserAccess;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function parseAdminAccessResponse(status: number, payload: unknown): AdminBrowserAccessState {
  if (status === 401) return { state: 'signed_out' };
  if (status === 404) return { state: 'disabled' };
  if (status === 503) return { state: 'unavailable' };
  if (!isRecord(payload)) return { state: 'unavailable' };

  if (status === 403) {
    return { state: 'blocked', reason: typeof payload.reason === 'string' ? payload.reason : 'access_denied' };
  }
  if (status !== 200 || payload.allowed !== true) return { state: 'unavailable' };
  if (!isRecord(payload.identity) || !isRecord(payload.membership)) return { state: 'unavailable' };

  const { identity, membership } = payload;
  if (
    typeof payload.requestId !== 'string'
    || typeof identity.userId !== 'string'
    || typeof identity.displayName !== 'string'
    || membership.state !== 'active'
    || !Array.isArray(membership.roles)
    || !membership.roles.every(isAdminRole)
    || typeof membership.grantedAt !== 'string'
  ) return { state: 'unavailable' };

  return {
    state: 'authorized',
    requestId: payload.requestId,
    identity: { userId: identity.userId, displayName: identity.displayName },
    membership: { state: 'active', roles: membership.roles, grantedAt: membership.grantedAt },
  };
}

export function adminAccessMessage(state: AdminBrowserAccessState): { title: string; description: string } {
  if (state.state === 'disabled') {
    return { title: 'Acesso ainda não ativado', description: 'O gate administrativo está desligado neste ambiente.' };
  }
  if (state.state === 'unavailable') {
    return { title: 'Acesso temporariamente indisponível', description: 'Não foi possível validar a sessão administrativa agora.' };
  }
  if (state.state === 'blocked') {
    const descriptions: Record<string, string> = {
      identity_not_verified: 'Sua identidade administrativa ainda não foi verificada.',
      membership_not_active: 'Sua autorização administrativa não está ativa.',
      membership_roles_invalid: 'Os papéis atribuídos à sua conta precisam de revisão.',
    };
    return { title: 'Acesso não autorizado', description: descriptions[state.reason] ?? 'Sua conta não possui acesso administrativo.' };
  }
  return { title: 'Validando acesso', description: 'Confirmando sua sessão e permissões.' };
}
