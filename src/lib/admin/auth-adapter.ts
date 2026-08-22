// Node's strip-types ESM loader requires the explicit extension at runtime.
import type { AdminIdentity, AdminMembership } from './identity.ts';
// @ts-expect-error TypeScript resolves this local module without the extension.
import { decideAdminRouteAccess } from './identity.ts';

export const ADMIN_AUTH_ADAPTER_VERSION = '1.0.0';

export interface AuthSession {
  sessionId: string;
  userId: string;
  expiresAt: string;
}

export interface AdminAuthProvider {
  getSession(): Promise<AuthSession | null>;
  getIdentity(userId: string): Promise<AdminIdentity | null>;
  getMembership(userId: string): Promise<AdminMembership | null>;
}

export type AdminMiddlewareDecision =
  | { allowed: true; identity: AdminIdentity; membership: AdminMembership }
  | { allowed: false; status: 401 | 403; reason: 'session_required' | 'identity_not_verified' | 'membership_not_active' };

export async function requireAdminRoute(provider: AdminAuthProvider): Promise<AdminMiddlewareDecision> {
  const session = await provider.getSession();
  if (!session) return { allowed: false, status: 401, reason: 'session_required' };

  const identity = await provider.getIdentity(session.userId);
  const membership = await provider.getMembership(session.userId);
  if (!identity) return { allowed: false, status: 403, reason: 'identity_not_verified' };

  const access = decideAdminRouteAccess(identity, membership);
  if (!access.allowed) {
    const reason = access.reason === 'identity_not_verified' ? 'identity_not_verified' : 'membership_not_active';
    return { allowed: false, status: 403, reason };
  }

  return { allowed: true, identity, membership: membership as AdminMembership };
}
