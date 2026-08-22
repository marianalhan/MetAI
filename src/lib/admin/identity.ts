export const ADMIN_IDENTITY_SCHEMA_VERSION = '1.0.0';

export type RegistrationState = 'pending' | 'verified' | 'rejected';
export type MembershipState = 'invited' | 'active' | 'suspended' | 'revoked';

export interface AdminIdentity {
  schemaVersion: typeof ADMIN_IDENTITY_SCHEMA_VERSION;
  userId: string;
  email: string;
  displayName: string;
  registrationState: RegistrationState;
  verifiedAt: string | null;
}

export interface AdminMembership {
  userId: string;
  grantedBy: string;
  roles: string[];
  state: MembershipState;
  grantedAt: string;
  revokedAt: string | null;
}

export interface AdminRouteDecision {
  allowed: boolean;
  reason: 'identity_not_verified' | 'membership_not_active' | 'admin_access_granted';
}

export function decideAdminRouteAccess(identity: AdminIdentity, membership: AdminMembership | null): AdminRouteDecision {
  if (identity.registrationState !== 'verified') {
    return { allowed: false, reason: 'identity_not_verified' };
  }

  if (!membership || membership.userId !== identity.userId || membership.state !== 'active') {
    return { allowed: false, reason: 'membership_not_active' };
  }

  return { allowed: true, reason: 'admin_access_granted' };
}

export function canGrantAdminMembership(actorUserId: string, targetUserId: string, actorIsLeo: boolean): boolean {
  return actorIsLeo && actorUserId !== targetUserId;
}
