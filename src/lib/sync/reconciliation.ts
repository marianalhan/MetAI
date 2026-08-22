export const RECONCILIATION_SCHEMA_VERSION = '1.0.0';
export const RECONCILIATION_CONTRACT_VERSION = '2026-08-22';

export const RECONCILIATION_STATES = ['draft', 'approved', 'synced', 'stale', 'offline', 'conflict'] as const;
export type ReconciliationState = (typeof RECONCILIATION_STATES)[number];

export type ReconciliationSource = 'github' | 'supabase' | 'mcp' | 'metai';
export type ReconciliationAuthority = 'github' | 'supabase' | 'mcp' | 'metai' | 'human';
export type ReconciliationResolution = 'accepted' | 'conflict' | 'pending_human_review';

export interface SourceRegistryEntry {
  source: ReconciliationSource;
  authorityFor: string[];
  readOnly: boolean;
  lastObservedAt: string | null;
}

export interface FieldObservation {
  field: string;
  value: unknown;
  source: ReconciliationSource;
  observedAt: string;
  sourceVersion: string;
}

export interface FieldResolution {
  field: string;
  authority: ReconciliationAuthority;
  value: unknown;
  resolution: ReconciliationResolution;
  reason: string;
}

export interface ReconciliationContract {
  schemaVersion: typeof RECONCILIATION_SCHEMA_VERSION;
  contractVersion: typeof RECONCILIATION_CONTRACT_VERSION;
  entityType: string;
  stableId: string;
  idempotencyKey: string;
  state: ReconciliationState;
  sourceRegistry: SourceRegistryEntry[];
  observations: FieldObservation[];
  resolutions: FieldResolution[];
  writesCustomerData: boolean;
  requiresHumanApproval: boolean;
  lastReconciledAt: string | null;
}

export interface ReconciliationResult {
  state: ReconciliationState;
  resolutions: FieldResolution[];
  conflictFields: string[];
  requiresHumanApproval: boolean;
}

function stableValue(value: unknown): string {
  return JSON.stringify(value) ?? 'undefined';
}

function sourceAuthority(contract: ReconciliationContract, field: string): ReconciliationAuthority | null {
  const entry = contract.sourceRegistry.find((item) => item.authorityFor.includes(field));
  return entry?.source ?? null;
}

export function validateReconciliationContract(contract: ReconciliationContract): string[] {
  const errors: string[] = [];
  if (contract.schemaVersion !== RECONCILIATION_SCHEMA_VERSION) errors.push('schema_version_unsupported');
  if (contract.contractVersion !== RECONCILIATION_CONTRACT_VERSION) errors.push('contract_version_unsupported');
  if (!contract.entityType.trim()) errors.push('entity_type_required');
  if (!contract.stableId.trim()) errors.push('stable_id_required');
  if (!contract.idempotencyKey.trim()) errors.push('idempotency_key_required');
  if (contract.writesCustomerData && !contract.requiresHumanApproval) errors.push('customer_write_requires_human_approval');
  return errors;
}

export function reconcileFields(contract: ReconciliationContract): ReconciliationResult {
  const validationErrors = validateReconciliationContract(contract);
  if (validationErrors.length > 0) {
    throw new Error(`invalid_reconciliation_contract:${validationErrors.join(',')}`);
  }

  const fields = [...new Set(contract.observations.map((observation) => observation.field))].sort();
  const resolutions = fields.map((field) => {
    const observations = contract.observations.filter((observation) => observation.field === field);
    const authority = sourceAuthority(contract, field);
    const authoritative = observations.filter((observation) => observation.source === authority);
    const candidates = authoritative.length > 0 ? authoritative : observations;
    const values = [...new Set(candidates.map((observation) => stableValue(observation.value)))];
    const hasConflict = values.length > 1 || (authoritative.length === 0 && observations.length > 1);
    const selected = [...candidates].sort((left, right) => right.observedAt.localeCompare(left.observedAt))[0];

    return {
      field,
      authority: authority ?? 'human',
      value: hasConflict ? null : selected.value,
      resolution: hasConflict ? 'conflict' : 'accepted',
      reason: hasConflict
        ? 'multiple_values_require_human_review'
        : authority
          ? 'authoritative_source_selected'
          : 'single_observation_selected',
    } satisfies FieldResolution;
  });

  const conflictFields = resolutions.filter((resolution) => resolution.resolution === 'conflict').map((resolution) => resolution.field);
  return {
    state: conflictFields.length > 0 ? 'conflict' : contract.state === 'offline' ? 'offline' : 'synced',
    resolutions,
    conflictFields,
    requiresHumanApproval: contract.requiresHumanApproval || conflictFields.length > 0,
  };
}
