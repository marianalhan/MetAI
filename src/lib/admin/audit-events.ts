export const AUDIT_EVENT_SCHEMA_VERSION = '1.0.0';
export type AuditEventKind = 'membership_granted' | 'membership_revoked' | 'permission_denied' | 'sync_conflict' | 'sync_completed';

export interface AuditEvent {
  schemaVersion: typeof AUDIT_EVENT_SCHEMA_VERSION;
  id: string;
  kind: AuditEventKind;
  actorId: string;
  targetId: string;
  occurredAt: string;
  requestId: string;
  metadata: Record<string, string>;
}

export function createAuditEvent(input: Omit<AuditEvent, 'schemaVersion'>): AuditEvent {
  return { schemaVersion: AUDIT_EVENT_SCHEMA_VERSION, ...input, metadata: { ...input.metadata } };
}

export function redactAuditMetadata(metadata: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(metadata).map(([key, value]) => {
    const sensitive = /token|secret|password|key/i.test(key);
    return [key, sensitive ? '[redacted]' : value];
  }));
}
