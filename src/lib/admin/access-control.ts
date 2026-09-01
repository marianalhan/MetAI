export const ADMIN_DOMAINS = [
  'overview',
  'roadmap',
  'scientific_operations',
  'leads_customers',
  'finance',
  'team_access',
  'audit',
  'settings',
] as const;

export const ADMIN_ACTIONS = [
  'view',
  'draft',
  'review',
  'approve',
  'sync',
  'manage',
  'export',
] as const;

export const ADMIN_ROLES = [
  'founder',
  'scientific_operator',
  'scientific_reviewer',
  'commercial_operator',
  'finance_operator',
  'marketing_operator',
  'support_operator',
  'auditor',
] as const;

export type AdminDomain = (typeof ADMIN_DOMAINS)[number];
export type AdminAction = (typeof ADMIN_ACTIONS)[number];
export type AdminRole = (typeof ADMIN_ROLES)[number];

const ADMIN_ROLE_SET = new Set<string>(ADMIN_ROLES);

export function isAdminRole(value: unknown): value is AdminRole {
  return typeof value === 'string' && ADMIN_ROLE_SET.has(value);
}

export type RiskLevel = 'standard' | 'high';

export interface Permission {
  domain: AdminDomain;
  action: AdminAction;
}

export interface PermissionDecision {
  allowed: boolean;
  requiresLeoApproval: boolean;
  reason: string;
}

export interface AdminPrincipal {
  id: string;
  displayName: string;
  roles: AdminRole[];
  isLeo: boolean;
}

export type SyncSource = 'github' | 'supabase' | 'mcp' | 'email' | 'payments';
export type SyncDirection = 'read' | 'write' | 'bidirectional';
export type SyncContractState = 'draft' | 'approved' | 'connected';

export interface SyncContract {
  source: SyncSource;
  direction: SyncDirection;
  state: SyncContractState;
  idempotencyKey: string;
  writesCustomerData: boolean;
  requiresRls: boolean;
}

export const HIGH_RISK_PERMISSIONS: readonly Permission[] = [
  { domain: 'team_access', action: 'manage' },
  { domain: 'settings', action: 'manage' },
  { domain: 'finance', action: 'approve' },
  { domain: 'scientific_operations', action: 'approve' },
  { domain: 'scientific_operations', action: 'export' },
  { domain: 'roadmap', action: 'sync' },
] as const;

const ROLE_PERMISSIONS: Record<AdminRole, readonly Permission[]> = {
  founder: ADMIN_DOMAINS.flatMap((domain) => ADMIN_ACTIONS.map((action) => ({ domain, action }))),
  scientific_operator: [
    { domain: 'overview', action: 'view' },
    { domain: 'scientific_operations', action: 'view' },
    { domain: 'scientific_operations', action: 'draft' },
    { domain: 'roadmap', action: 'view' },
  ],
  scientific_reviewer: [
    { domain: 'overview', action: 'view' },
    { domain: 'scientific_operations', action: 'view' },
    { domain: 'scientific_operations', action: 'review' },
    { domain: 'roadmap', action: 'view' },
  ],
  commercial_operator: [
    { domain: 'overview', action: 'view' },
    { domain: 'leads_customers', action: 'view' },
    { domain: 'leads_customers', action: 'draft' },
    { domain: 'leads_customers', action: 'manage' },
  ],
  finance_operator: [
    { domain: 'overview', action: 'view' },
    { domain: 'finance', action: 'view' },
    { domain: 'finance', action: 'review' },
  ],
  marketing_operator: [
    { domain: 'overview', action: 'view' },
    { domain: 'roadmap', action: 'view' },
    { domain: 'roadmap', action: 'draft' },
    { domain: 'leads_customers', action: 'view' },
  ],
  support_operator: [
    { domain: 'overview', action: 'view' },
    { domain: 'leads_customers', action: 'view' },
    { domain: 'scientific_operations', action: 'view' },
  ],
  auditor: [
    { domain: 'overview', action: 'view' },
    { domain: 'roadmap', action: 'view' },
    { domain: 'scientific_operations', action: 'view' },
    { domain: 'leads_customers', action: 'view' },
    { domain: 'finance', action: 'view' },
    { domain: 'team_access', action: 'view' },
    { domain: 'audit', action: 'view' },
    { domain: 'settings', action: 'view' },
  ],
};

function samePermission(left: Permission, right: Permission): boolean {
  return left.domain === right.domain && left.action === right.action;
}

export function isHighRiskPermission(permission: Permission): boolean {
  return HIGH_RISK_PERMISSIONS.some((item) => samePermission(item, permission));
}

export function getRolePermissions(role: AdminRole): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}

export function decidePermission(
  principal: AdminPrincipal,
  permission: Permission,
  risk: RiskLevel = 'standard',
): PermissionDecision {
  const hasPermission = principal.roles.some((role) => ROLE_PERMISSIONS[role].some((item) => samePermission(item, permission)));
  if (!hasPermission) {
    return { allowed: false, requiresLeoApproval: false, reason: 'permission_not_granted' };
  }

  const requiresLeoApproval = risk === 'high' || isHighRiskPermission(permission);
  if (requiresLeoApproval && !principal.isLeo) {
    return { allowed: false, requiresLeoApproval: true, reason: 'leo_approval_required' };
  }

  return { allowed: true, requiresLeoApproval, reason: requiresLeoApproval ? 'leo_confirmed' : 'permission_granted' };
}

export function assertSyncContractReady(contract: SyncContract): { ready: boolean; reason: string } {
  if (contract.state === 'connected') return { ready: false, reason: 'already_connected' };
  if (contract.state !== 'approved') return { ready: false, reason: 'contract_not_approved' };
  if (!contract.idempotencyKey.trim()) return { ready: false, reason: 'idempotency_key_required' };
  if (contract.writesCustomerData && !contract.requiresRls) return { ready: false, reason: 'rls_required_for_customer_data' };

  return { ready: true, reason: 'ready_for_manual_integration_review' };
}
