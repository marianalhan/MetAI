export const ADMIN_AUTH_OBSERVATION_VERSION = '1.0.0';

export type AdminAuthObservationReason =
  | 'session_required'
  | 'identity_not_verified'
  | 'membership_not_active'
  | 'membership_roles_invalid'
  | 'route_permission_not_granted'
  | 'admin_access_source_unavailable';

export interface AdminAuthObservation {
  schemaVersion: typeof ADMIN_AUTH_OBSERVATION_VERSION;
  kind: 'admin_auth_denied' | 'admin_auth_unavailable';
  surface: 'access_endpoint' | 'server_layout';
  status: 401 | 403 | 503;
  reason: AdminAuthObservationReason;
  requestId: string;
  occurredAt: string;
}

export interface AdminAuthObservationSink {
  write(event: AdminAuthObservation): void | Promise<void>;
}

const REASONS = new Set<AdminAuthObservationReason>([
  'session_required',
  'identity_not_verified',
  'membership_not_active',
  'membership_roles_invalid',
  'route_permission_not_granted',
  'admin_access_source_unavailable',
]);

export function isAdminAuthObservabilityEnabled(
  value = process.env.ADMIN_AUTH_OBSERVABILITY_ENABLED,
): boolean {
  return value === 'true';
}

function normalizeReason(status: 401 | 403 | 503, reason: unknown): AdminAuthObservationReason {
  if (typeof reason === 'string' && REASONS.has(reason as AdminAuthObservationReason)) {
    return reason as AdminAuthObservationReason;
  }
  if (status === 401) return 'session_required';
  return status === 503 ? 'admin_access_source_unavailable' : 'membership_not_active';
}

export function createAdminAuthObservation(input: {
  surface: AdminAuthObservation['surface'];
  status: AdminAuthObservation['status'];
  reason: unknown;
  requestId: string;
  occurredAt: string;
}): AdminAuthObservation {
  return {
    schemaVersion: ADMIN_AUTH_OBSERVATION_VERSION,
    kind: input.status === 503 ? 'admin_auth_unavailable' : 'admin_auth_denied',
    surface: input.surface,
    status: input.status,
    reason: normalizeReason(input.status, input.reason),
    requestId: input.requestId,
    occurredAt: input.occurredAt,
  };
}

const consoleSink: AdminAuthObservationSink = {
  write(event) {
    console.warn(JSON.stringify({ channel: 'metai.admin.auth', ...event }));
  },
};

export async function emitAdminAuthObservation(
  event: AdminAuthObservation,
  options: { enabled?: boolean; sink?: AdminAuthObservationSink } = {},
): Promise<void> {
  const enabled = options.enabled ?? isAdminAuthObservabilityEnabled();
  if (!enabled) return;

  try {
    await (options.sink ?? consoleSink).write(event);
  } catch {
    // Observability must never change an authorization decision.
  }
}

export async function observeAdminAccessResponse(
  response: Response,
  input: {
    surface: 'access_endpoint';
    requestId: string;
    occurredAt: string;
  },
  options?: { enabled?: boolean; sink?: AdminAuthObservationSink },
): Promise<AdminAuthObservation | null> {
  if (![401, 403, 503].includes(response.status)) return null;

  const payload = await response.clone().json().catch(() => null) as Record<string, unknown> | null;
  const status = response.status as 401 | 403 | 503;
  const event = createAdminAuthObservation({
    ...input,
    status,
    reason: payload?.reason ?? payload?.error,
  });
  await emitAdminAuthObservation(event, options);
  return event;
}
