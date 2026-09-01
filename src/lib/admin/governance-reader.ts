import 'server-only';

import { cache } from 'react';
import {
  ADMIN_AUDIT_SELECT,
  ADMIN_IDENTITIES_SELECT,
  ADMIN_MEMBERSHIPS_SELECT,
  ADMIN_ROLE_ASSIGNMENTS_SELECT,
  loadAdminAuditReadModel,
  loadAdminTeamReadModel,
} from './governance-read-model';
import { readAdminServerAccess } from './server-access-reader';
import { createAdminServerSupabase } from '@/lib/supabase/admin-server';

async function readDatabaseGovernancePermission(): Promise<boolean> {
  const client = await createAdminServerSupabase();
  const leo = await client.rpc('is_leo_admin');
  if (leo.error) throw new Error('governance_permission_read_failed');
  if (leo.data === true) return true;
  const auditor = await client.rpc('has_admin_role', { target_role: 'auditor' });
  if (auditor.error) throw new Error('governance_permission_read_failed');
  return auditor.data === true;
}

export const readAdminAudit = cache(async () => loadAdminAuditReadModel({
  readAccess: readAdminServerAccess,
  readDatabasePermission: readDatabaseGovernancePermission,
  async readAuditRows() {
    const client = await createAdminServerSupabase();
    const { data, error } = await client
      .from('admin_audit_events')
      .select(ADMIN_AUDIT_SELECT)
      .order('occurred_at', { ascending: false })
      .limit(100);
    if (error) throw new Error('admin_audit_read_failed');
    return data ?? [];
  },
  now: () => new Date(),
}));

export const readAdminTeam = cache(async () => loadAdminTeamReadModel({
  readAccess: readAdminServerAccess,
  readDatabasePermission: readDatabaseGovernancePermission,
  async readTeamRows() {
    const client = await createAdminServerSupabase();
    const [identities, memberships, roles] = await Promise.all([
      client.from('admin_identities').select(ADMIN_IDENTITIES_SELECT).order('display_name'),
      client.from('admin_memberships').select(ADMIN_MEMBERSHIPS_SELECT),
      client.from('admin_role_assignments').select(ADMIN_ROLE_ASSIGNMENTS_SELECT),
    ]);
    if (identities.error || memberships.error || roles.error) throw new Error('admin_team_read_failed');
    return {
      identities: identities.data ?? [],
      memberships: memberships.data ?? [],
      roles: roles.data ?? [],
    };
  },
  now: () => new Date(),
}));
