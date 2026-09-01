import type { AdminIntegrationGateResult } from './integration-gate.ts';
import type { AdminBrowserAccessState, AuthorizedAdminBrowserAccess } from './browser-access.ts';

export const ADMIN_SERVER_ACCESS_VERSION = '1.0.0';

export function toAdminServerAccess(
  result: AdminIntegrationGateResult,
  requestId: string,
): AdminBrowserAccessState {
  if (!result.allowed) {
    if (result.status === 401) return { state: 'signed_out' };
    return { state: 'blocked', reason: result.reason };
  }

  const { access } = result.readModel;
  if (!access.membership || access.membership.state !== 'active') {
    return { state: 'blocked', reason: 'membership_not_active' };
  }

  return {
    state: 'authorized',
    requestId,
    identity: {
      userId: access.identity.userId,
      displayName: access.identity.displayName,
    },
    membership: {
      state: 'active',
      roles: access.roles,
      grantedAt: access.membership.grantedAt,
    },
  };
}

export function canRenderAdminPayload(
  access: AdminBrowserAccessState,
): access is AuthorizedAdminBrowserAccess {
  return access.state === 'authorized';
}
