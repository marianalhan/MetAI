import type { AdminDomain, AdminRole } from './access-control.ts';
import type { AdminIdentity, AdminMembership } from './identity.ts';
import type { ReconciliationState } from '../sync/reconciliation.ts';

export const ADMIN_READ_MODEL_SCHEMA_VERSION = '1.0.0';

export type AdminModuleState = 'ready' | 'empty' | 'offline' | 'stale' | 'conflict';
export type AuditEventKind = 'membership_granted' | 'membership_revoked' | 'permission_denied' | 'sync_conflict' | 'sync_completed';

export interface AdminReadModelModule {
  domain: AdminDomain;
  state: AdminModuleState;
  lastUpdatedAt: string | null;
  source: 'metai' | 'github' | 'supabase' | 'mcp' | 'none';
  itemCount: number;
  requiresHumanAction: boolean;
}

export interface AdminAccessReadModel {
  identity: AdminIdentity;
  membership: AdminMembership | null;
  roles: AdminRole[];
  routeAccess: 'granted' | 'blocked';
}

export interface AdminSyncReadModel {
  contractId: string;
  entityType: string;
  state: ReconciliationState;
  source: string;
  lastReconciledAt: string | null;
  conflictFields: string[];
  requiresHumanAction: boolean;
}

export interface AdminAuditEvent {
  id: string;
  kind: AuditEventKind;
  actorId: string;
  targetId: string;
  occurredAt: string;
  metadata: Record<string, string>;
}

export interface AdminReadModel {
  schemaVersion: typeof ADMIN_READ_MODEL_SCHEMA_VERSION;
  generatedAt: string;
  access: AdminAccessReadModel;
  modules: AdminReadModelModule[];
  syncs: AdminSyncReadModel[];
  audit: AdminAuditEvent[];
}

export function buildAdminReadModel(input: Omit<AdminReadModel, 'schemaVersion'>): AdminReadModel {
  return {
    schemaVersion: ADMIN_READ_MODEL_SCHEMA_VERSION,
    generatedAt: input.generatedAt,
    access: input.access,
    modules: [...input.modules].sort((left, right) => left.domain.localeCompare(right.domain)),
    syncs: [...input.syncs].sort((left, right) => left.contractId.localeCompare(right.contractId)),
    audit: [...input.audit].sort((left, right) => right.occurredAt.localeCompare(left.occurredAt)),
  };
}

export function validateAdminReadModel(model: AdminReadModel): string[] {
  const errors: string[] = [];
  if (model.schemaVersion !== ADMIN_READ_MODEL_SCHEMA_VERSION) errors.push('schema_version_unsupported');
  if (!model.generatedAt.trim()) errors.push('generated_at_required');
  if (model.access.routeAccess === 'granted' && (!model.access.membership || model.access.membership.state !== 'active')) {
    errors.push('granted_route_requires_active_membership');
  }
  if (model.modules.some((module) => module.itemCount < 0)) errors.push('item_count_cannot_be_negative');
  if (model.syncs.some((sync) => sync.state === 'conflict' && !sync.requiresHumanAction)) {
    errors.push('conflict_requires_human_action');
  }
  return errors;
}
