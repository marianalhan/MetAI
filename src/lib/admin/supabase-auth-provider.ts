import type { SupabaseClient } from '@supabase/supabase-js';
import type { AdminAuthProvider, AuthSession } from './auth-adapter.ts';
import type { AdminIdentity, AdminMembership, MembershipState, RegistrationState } from './identity.ts';
// @ts-expect-error TypeScript resolves this local module without the extension.
import { ADMIN_IDENTITY_SCHEMA_VERSION } from './identity.ts';

export const SUPABASE_ADMIN_AUTH_PROVIDER_VERSION = '1.0.0';

export interface SupabaseVerifiedClaims {
  subject: string;
  sessionId: string;
  expiresAt: string;
}

export interface AdminIdentityRow {
  user_id: string;
  email: string;
  display_name: string;
  registration_state: string;
  verified_at: string | null;
}

export interface AdminMembershipRow {
  membership_id: string;
  user_id: string;
  granted_by: string;
  state: string;
  granted_at: string;
  revoked_at: string | null;
  admin_role_assignments: Array<{ role: string }> | null;
}

export interface SupabaseAdminAuthReader {
  getVerifiedClaims(accessToken?: string): Promise<SupabaseVerifiedClaims | null>;
  readIdentity(userId: string): Promise<AdminIdentityRow | null>;
  readMembership(userId: string): Promise<AdminMembershipRow | null>;
}

export class SupabaseAdminReadError extends Error {
  readonly code: 'identity_read_failed' | 'membership_read_failed';

  constructor(code: 'identity_read_failed' | 'membership_read_failed') {
    super(code);
    this.name = 'SupabaseAdminReadError';
    this.code = code;
  }
}

const REGISTRATION_STATES = new Set<RegistrationState>(['pending', 'verified', 'rejected']);
const MEMBERSHIP_STATES = new Set<MembershipState>(['invited', 'active', 'suspended', 'revoked']);

function asRegistrationState(value: string): RegistrationState | null {
  return REGISTRATION_STATES.has(value as RegistrationState) ? value as RegistrationState : null;
}

function asMembershipState(value: string): MembershipState | null {
  return MEMBERSHIP_STATES.has(value as MembershipState) ? value as MembershipState : null;
}

export function createSupabaseAdminAuthReader(client: SupabaseClient): SupabaseAdminAuthReader {
  return {
    async getVerifiedClaims(accessToken) {
      const claimsResult = await client.auth.getClaims(accessToken);
      if (claimsResult.error || !claimsResult.data?.claims) return null;

      const { sub, session_id: sessionId, exp } = claimsResult.data.claims;
      if (!sub || !sessionId || !Number.isFinite(exp)) return null;

      const userResult = await client.auth.getUser(accessToken);
      if (userResult.error || userResult.data.user?.id !== sub) return null;
      return { subject: sub, sessionId, expiresAt: new Date(exp * 1000).toISOString() };
    },

    async readIdentity(userId) {
      const { data, error } = await client
        .from('admin_identities')
        .select('user_id,email,display_name,registration_state,verified_at')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw new SupabaseAdminReadError('identity_read_failed');
      return data as AdminIdentityRow | null;
    },

    async readMembership(userId) {
      const { data, error } = await client
        .from('admin_memberships')
        .select('membership_id,user_id,granted_by,state,granted_at,revoked_at,admin_role_assignments(role)')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw new SupabaseAdminReadError('membership_read_failed');
      return data as AdminMembershipRow | null;
    },
  };
}

export function createSupabaseAdminAuthProvider(
  accessToken: string,
  reader: SupabaseAdminAuthReader,
): AdminAuthProvider {
  return createProvider(reader, accessToken);
}

export function createSupabaseAdminCookieAuthProvider(
  reader: SupabaseAdminAuthReader,
): AdminAuthProvider {
  return createProvider(reader);
}

function createProvider(
  reader: SupabaseAdminAuthReader,
  accessToken?: string,
): AdminAuthProvider {
  let claimsPromise: Promise<SupabaseVerifiedClaims | null> | null = null;
  const getClaims = () => {
    claimsPromise ??= reader.getVerifiedClaims(accessToken);
    return claimsPromise;
  };

  return {
    async getSession(): Promise<AuthSession | null> {
      const claims = await getClaims();
      if (!claims) return null;
      return { sessionId: claims.sessionId, userId: claims.subject, expiresAt: claims.expiresAt };
    },

    async getIdentity(userId): Promise<AdminIdentity | null> {
      const claims = await getClaims();
      if (!claims || claims.subject !== userId) return null;

      const row = await reader.readIdentity(userId);
      if (!row || row.user_id !== userId) return null;
      const registrationState = asRegistrationState(row.registration_state);
      if (!registrationState) return null;

      return {
        schemaVersion: ADMIN_IDENTITY_SCHEMA_VERSION,
        userId: row.user_id,
        email: row.email,
        displayName: row.display_name,
        registrationState,
        verifiedAt: row.verified_at,
      };
    },

    async getMembership(userId): Promise<AdminMembership | null> {
      const claims = await getClaims();
      if (!claims || claims.subject !== userId) return null;

      const row = await reader.readMembership(userId);
      if (!row || row.user_id !== userId) return null;
      const state = asMembershipState(row.state);
      if (!state) return null;

      return {
        userId: row.user_id,
        grantedBy: row.granted_by,
        roles: (row.admin_role_assignments ?? []).map(({ role }) => role),
        state,
        grantedAt: row.granted_at,
        revokedAt: row.revoked_at,
      };
    },
  };
}
