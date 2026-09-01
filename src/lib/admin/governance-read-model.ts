import { z } from 'zod';
import { isAdminRole, type AdminRole } from './access-control.ts';
import { redactAuditMetadata } from './audit-events.ts';
import type { AdminBrowserAccessState } from './browser-access.ts';
import { canViewAdminRoute } from './route-access.ts';

export const ADMIN_GOVERNANCE_READ_MODEL_VERSION = '1.0.0';

export const ADMIN_AUDIT_SELECT = 'event_id,kind,actor_id,target_id,request_id,occurred_at,metadata';
export const ADMIN_IDENTITIES_SELECT = 'user_id,email,display_name,is_leo,registration_state,verified_at,created_at';
export const ADMIN_MEMBERSHIPS_SELECT = 'membership_id,user_id,granted_by,state,granted_at,revoked_at';
export const ADMIN_ROLE_ASSIGNMENTS_SELECT = 'membership_id,role,assigned_by,assigned_at';

type GovernanceBase = {
  schemaVersion: typeof ADMIN_GOVERNANCE_READ_MODEL_VERSION;
  generatedAt: string;
  source: 'supabase';
};

type GovernanceDenied = GovernanceBase & {
  state: 'denied';
  reason: 'admin_access_required' | 'governance_permission_required';
};

type GovernanceOffline = GovernanceBase & {
  state: 'offline';
  reason: 'admin_access_source_unavailable' | 'governance_source_unavailable';
};

export interface AdminAuditRecord {
  id: string;
  kind: 'membership_granted' | 'membership_revoked' | 'permission_denied' | 'sync_conflict' | 'sync_completed';
  actorId: string | null;
  targetId: string;
  requestId: string;
  occurredAt: string;
  metadata: Record<string, string>;
}

export interface AdminTeamMemberRecord {
  userId: string;
  email: string;
  displayName: string;
  isLeo: boolean;
  registrationState: 'pending' | 'verified' | 'rejected';
  verifiedAt: string | null;
  createdAt: string;
  membership: null | {
    membershipId: string;
    state: 'invited' | 'active' | 'suspended' | 'revoked';
    grantedBy: string;
    grantedAt: string;
    revokedAt: string | null;
    roles: AdminRole[];
  };
}

export type AdminAuditReadModel =
  | (GovernanceBase & { state: 'ready'; events: AdminAuditRecord[] })
  | (GovernanceBase & { state: 'empty'; events: [] })
  | GovernanceDenied
  | GovernanceOffline;

export type AdminTeamReadModel =
  | (GovernanceBase & { state: 'ready'; members: AdminTeamMemberRecord[] })
  | (GovernanceBase & { state: 'empty'; members: [] })
  | GovernanceDenied
  | GovernanceOffline;

interface GovernanceDependencies {
  readAccess(): Promise<AdminBrowserAccessState>;
  readDatabasePermission(): Promise<boolean>;
  now(): Date;
}

export interface AdminAuditReadDependencies extends GovernanceDependencies {
  readAuditRows(): Promise<unknown>;
}

export interface AdminTeamReadDependencies extends GovernanceDependencies {
  readTeamRows(): Promise<{
    identities: unknown;
    memberships: unknown;
    roles: unknown;
  }>;
}

const auditKindSchema = z.enum([
  'membership_granted',
  'membership_revoked',
  'permission_denied',
  'sync_conflict',
  'sync_completed',
]);

const metadataSchema = z.record(z.string(), z.string());

const auditRowsSchema = z.array(z.object({
  event_id: z.string(),
  kind: auditKindSchema,
  actor_id: z.string().nullable(),
  target_id: z.string(),
  request_id: z.string(),
  occurred_at: z.string(),
  metadata: metadataSchema,
}));

const registrationStateSchema = z.enum(['pending', 'verified', 'rejected']);
const membershipStateSchema = z.enum(['invited', 'active', 'suspended', 'revoked']);

const identityRowsSchema = z.array(z.object({
  user_id: z.string(),
  email: z.string(),
  display_name: z.string(),
  is_leo: z.boolean(),
  registration_state: registrationStateSchema,
  verified_at: z.string().nullable(),
  created_at: z.string(),
}));

const membershipRowsSchema = z.array(z.object({
  membership_id: z.string(),
  user_id: z.string(),
  granted_by: z.string(),
  state: membershipStateSchema,
  granted_at: z.string(),
  revoked_at: z.string().nullable(),
}));

const roleRowsSchema = z.array(z.object({
  membership_id: z.string(),
  role: z.string().refine(isAdminRole),
  assigned_by: z.string(),
  assigned_at: z.string(),
}));

function base(now: Date): GovernanceBase {
  return {
    schemaVersion: ADMIN_GOVERNANCE_READ_MODEL_VERSION,
    generatedAt: now.toISOString(),
    source: 'supabase',
  };
}

async function authorizeGovernanceRead(
  dependencies: GovernanceDependencies,
  pathname: '/admin/auditoria' | '/admin/equipe',
): Promise<'allowed' | GovernanceDenied | GovernanceOffline> {
  const readModelBase = base(dependencies.now());
  let access: AdminBrowserAccessState;
  try {
    access = await dependencies.readAccess();
  } catch {
    return { ...readModelBase, state: 'offline', reason: 'admin_access_source_unavailable' };
  }

  if (access.state === 'unavailable') {
    return { ...readModelBase, state: 'offline', reason: 'admin_access_source_unavailable' };
  }
  if (access.state !== 'authorized') {
    return { ...readModelBase, state: 'denied', reason: 'admin_access_required' };
  }
  if (!access.membership.roles.every(isAdminRole) || !canViewAdminRoute(pathname, access.membership.roles).allowed) {
    return { ...readModelBase, state: 'denied', reason: 'governance_permission_required' };
  }

  try {
    if (!await dependencies.readDatabasePermission()) {
      return { ...readModelBase, state: 'denied', reason: 'governance_permission_required' };
    }
  } catch {
    return { ...readModelBase, state: 'offline', reason: 'governance_source_unavailable' };
  }
  return 'allowed';
}

export function mapAdminAuditRows(value: unknown): AdminAuditRecord[] {
  return auditRowsSchema.parse(value).map((row) => ({
    id: row.event_id,
    kind: row.kind,
    actorId: row.actor_id,
    targetId: row.target_id,
    requestId: row.request_id,
    occurredAt: row.occurred_at,
    metadata: redactAuditMetadata(row.metadata),
  }));
}

export function mapAdminTeamRows(input: {
  identities: unknown;
  memberships: unknown;
  roles: unknown;
}): AdminTeamMemberRecord[] {
  const identities = identityRowsSchema.parse(input.identities);
  const memberships = membershipRowsSchema.parse(input.memberships);
  const roles = roleRowsSchema.parse(input.roles);
  const membershipByUser = new Map(memberships.map((membership) => [membership.user_id, membership]));
  const rolesByMembership = new Map<string, AdminRole[]>();
  for (const assignment of roles) {
    const current = rolesByMembership.get(assignment.membership_id) ?? [];
    current.push(assignment.role as AdminRole);
    rolesByMembership.set(assignment.membership_id, current);
  }

  return identities.map((identity) => {
    const membership = membershipByUser.get(identity.user_id);
    return {
      userId: identity.user_id,
      email: identity.email,
      displayName: identity.display_name,
      isLeo: identity.is_leo,
      registrationState: identity.registration_state,
      verifiedAt: identity.verified_at,
      createdAt: identity.created_at,
      membership: membership ? {
        membershipId: membership.membership_id,
        state: membership.state,
        grantedBy: membership.granted_by,
        grantedAt: membership.granted_at,
        revokedAt: membership.revoked_at,
        roles: [...(rolesByMembership.get(membership.membership_id) ?? [])].sort(),
      } : null,
    };
  }).sort((left, right) => left.displayName.localeCompare(right.displayName));
}

export async function loadAdminAuditReadModel(
  dependencies: AdminAuditReadDependencies,
): Promise<AdminAuditReadModel> {
  const authorization = await authorizeGovernanceRead(dependencies, '/admin/auditoria');
  if (authorization !== 'allowed') return authorization;
  const readModelBase = base(dependencies.now());
  try {
    const events = mapAdminAuditRows(await dependencies.readAuditRows());
    return events.length > 0
      ? { ...readModelBase, state: 'ready', events }
      : { ...readModelBase, state: 'empty', events: [] };
  } catch {
    return { ...readModelBase, state: 'offline', reason: 'governance_source_unavailable' };
  }
}

export async function loadAdminTeamReadModel(
  dependencies: AdminTeamReadDependencies,
): Promise<AdminTeamReadModel> {
  const authorization = await authorizeGovernanceRead(dependencies, '/admin/equipe');
  if (authorization !== 'allowed') return authorization;
  const readModelBase = base(dependencies.now());
  try {
    const members = mapAdminTeamRows(await dependencies.readTeamRows());
    return members.length > 0
      ? { ...readModelBase, state: 'ready', members }
      : { ...readModelBase, state: 'empty', members: [] };
  } catch {
    return { ...readModelBase, state: 'offline', reason: 'governance_source_unavailable' };
  }
}
