import type { AdminRole } from './access-control.ts';
import type { AdminAuthProvider, AdminMiddlewareDecision } from './auth-adapter.ts';
import type { AuditEvent } from './audit-events.ts';
import type {
  AdminAuditEvent,
  AdminReadModel,
  AdminReadModelModule,
  AdminSyncReadModel,
} from './read-model.ts';
import type { ReadAdapter } from '../sync/read-adapter.ts';
import type { FieldObservation, ReconciliationContract, ReconciliationSource } from '../sync/reconciliation.ts';
// @ts-expect-error TypeScript resolves these local modules without the extension.
import { ADMIN_ROLES } from './access-control.ts';
// @ts-expect-error TypeScript resolves these local modules without the extension.
import { requireAdminRoute } from './auth-adapter.ts';
// @ts-expect-error TypeScript resolves these local modules without the extension.
import { createAuditEvent, redactAuditMetadata } from './audit-events.ts';
// @ts-expect-error TypeScript resolves these local modules without the extension.
import { buildAdminReadModel, validateAdminReadModel } from './read-model.ts';
// @ts-expect-error TypeScript resolves these local modules without the extension.
import { reconcileFields } from '../sync/reconciliation.ts';

export const ADMIN_INTEGRATION_GATE_VERSION = '1.0.0';

export interface AdminReadSyncOperation {
  contractId: string;
  source: ReconciliationSource;
  readOnly: true;
  contract: ReconciliationContract;
  readObservations(): Promise<FieldObservation[]>;
}

export interface AdminIntegrationGateInput {
  provider: AdminAuthProvider;
  generatedAt: string;
  requestId: string;
  modules: AdminReadModelModule[];
  syncOperations: AdminReadSyncOperation[];
  existingAudit?: AdminAuditEvent[];
  auditMetadata?: Record<string, string>;
}

export type AdminIntegrationDeniedReason =
  | Extract<AdminMiddlewareDecision, { allowed: false }>['reason']
  | 'membership_roles_invalid';

export type AdminIntegrationGateResult =
  | {
      allowed: false;
      status: 401 | 403;
      reason: AdminIntegrationDeniedReason;
      auditEvents: AuditEvent[];
    }
  | {
      allowed: true;
      readModel: AdminReadModel;
      auditEvents: AuditEvent[];
    };

export function createReadSyncOperation<TSnapshot>(
  contractId: string,
  contract: ReconciliationContract,
  adapter: ReadAdapter<TSnapshot>,
): AdminReadSyncOperation {
  return {
    contractId,
    contract,
    source: adapter.source,
    readOnly: true,
    async readObservations() {
      const snapshot = await adapter.fetchSnapshot(contract.stableId);
      return adapter.toObservations(snapshot);
    },
  };
}

function isAdminRole(role: string): role is AdminRole {
  return ADMIN_ROLES.some((candidate) => candidate === role);
}

function toReadModelAuditEvent(event: AuditEvent): AdminAuditEvent {
  return {
    id: event.id,
    kind: event.kind,
    actorId: event.actorId,
    targetId: event.targetId,
    occurredAt: event.occurredAt,
    metadata: event.metadata,
  };
}

function auditEvent(
  input: AdminIntegrationGateInput,
  sequence: number,
  kind: AuditEvent['kind'],
  actorId: string,
  targetId: string,
  metadata: Record<string, string>,
): AuditEvent {
  return createAuditEvent({
    id: `${input.requestId}:${sequence}`,
    kind,
    actorId,
    targetId,
    occurredAt: input.generatedAt,
    requestId: input.requestId,
    metadata: redactAuditMetadata({ ...input.auditMetadata, ...metadata }),
  });
}

function assertReadOnlyOperation(operation: AdminReadSyncOperation): void {
  if (!operation.readOnly) throw new Error(`sync_operation_not_read_only:${operation.contractId}`);
  if (operation.contract.state !== 'approved') throw new Error(`sync_contract_not_approved:${operation.contractId}`);
  if (operation.contract.writesCustomerData) throw new Error(`customer_write_not_allowed:${operation.contractId}`);

  const registeredSource = operation.contract.sourceRegistry.find((entry) => entry.source === operation.source);
  if (!registeredSource?.readOnly) throw new Error(`read_only_source_not_registered:${operation.contractId}`);
}

async function executeReadSync(
  operation: AdminReadSyncOperation,
  generatedAt: string,
): Promise<AdminSyncReadModel> {
  assertReadOnlyOperation(operation);

  let observations: FieldObservation[];
  try {
    observations = await operation.readObservations();
  } catch {
    return {
      contractId: operation.contractId,
      entityType: operation.contract.entityType,
      state: 'offline',
      source: operation.source,
      lastReconciledAt: null,
      conflictFields: [],
      requiresHumanAction: false,
    };
  }

  const result = reconcileFields({
    ...operation.contract,
    observations: [...operation.contract.observations, ...observations],
    lastReconciledAt: generatedAt,
  });

  return {
    contractId: operation.contractId,
    entityType: operation.contract.entityType,
    state: result.state,
    source: operation.source,
    lastReconciledAt: generatedAt,
    conflictFields: result.conflictFields,
    requiresHumanAction: result.requiresHumanApproval,
  };
}

export async function runAdminIntegrationGate(
  input: AdminIntegrationGateInput,
): Promise<AdminIntegrationGateResult> {
  const access = await requireAdminRoute(input.provider);
  if (!access.allowed) {
    return {
      allowed: false,
      status: access.status,
      reason: access.reason,
      auditEvents: [auditEvent(input, 1, 'permission_denied', 'anonymous', 'admin_route', {
        reason: access.reason,
        status: String(access.status),
      })],
    };
  }

  const roles = access.membership.roles.filter(isAdminRole);
  if (roles.length === 0 || roles.length !== access.membership.roles.length) {
    return {
      allowed: false,
      status: 403,
      reason: 'membership_roles_invalid',
      auditEvents: [auditEvent(input, 1, 'permission_denied', access.identity.userId, 'admin_route', {
        reason: 'membership_roles_invalid',
        status: '403',
      })],
    };
  }

  const syncs: AdminSyncReadModel[] = [];
  const auditEvents: AuditEvent[] = [];
  for (const operation of input.syncOperations) {
    const sync = await executeReadSync(operation, input.generatedAt);
    syncs.push(sync);
    auditEvents.push(auditEvent(
      input,
      auditEvents.length + 1,
      sync.state === 'conflict' ? 'sync_conflict' : 'sync_completed',
      access.identity.userId,
      operation.contract.stableId,
      { contractId: operation.contractId, source: operation.source, state: sync.state },
    ));
  }

  const readModel = buildAdminReadModel({
    generatedAt: input.generatedAt,
    access: {
      identity: access.identity,
      membership: access.membership,
      roles,
      routeAccess: 'granted',
    },
    modules: input.modules,
    syncs,
    audit: [...(input.existingAudit ?? []), ...auditEvents.map(toReadModelAuditEvent)],
  });
  const errors = validateAdminReadModel(readModel);
  if (errors.length > 0) throw new Error(`invalid_admin_read_model:${errors.join(',')}`);

  return { allowed: true, readModel, auditEvents };
}
