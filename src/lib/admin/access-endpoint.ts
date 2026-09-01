import type { AdminAuthProvider } from './auth-adapter.ts';
// @ts-expect-error TypeScript resolves this local module without the extension.
import { runAdminIntegrationGate } from './integration-gate.ts';

export const ADMIN_ACCESS_ENDPOINT_VERSION = '1.0.0';

export interface AdminAccessEndpointDependencies {
  enabled: boolean;
  createProvider(accessToken: string): AdminAuthProvider;
  now(): Date;
  requestId(): string;
}

export function isAdminAuthReadGateEnabled(value = process.env.ADMIN_AUTH_READ_GATE_ENABLED): boolean {
  return value === 'true';
}

function bearerToken(request: Request): string | null {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return null;
  const token = authorization.slice('Bearer '.length).trim();
  return token || null;
}

function json(status: number, body: Record<string, unknown>): Response {
  return Response.json(body, {
    status,
    headers: {
      'cache-control': 'no-store, max-age=0',
      'x-content-type-options': 'nosniff',
    },
  });
}

export async function handleAdminAccessRequest(
  request: Request,
  dependencies: AdminAccessEndpointDependencies,
): Promise<Response> {
  if (!dependencies.enabled) return json(404, { error: 'not_found' });

  const accessToken = bearerToken(request);
  if (!accessToken) return json(401, { error: 'session_required' });

  const generatedAt = dependencies.now().toISOString();
  const requestId = dependencies.requestId();
  try {
    const result = await runAdminIntegrationGate({
      provider: dependencies.createProvider(accessToken),
      generatedAt,
      requestId,
      modules: [],
      syncOperations: [],
    });

    if (!result.allowed) {
      return json(result.status, {
        schemaVersion: ADMIN_ACCESS_ENDPOINT_VERSION,
        allowed: false,
        reason: result.reason,
        requestId,
      });
    }

    return json(200, {
      schemaVersion: ADMIN_ACCESS_ENDPOINT_VERSION,
      allowed: true,
      requestId,
      generatedAt,
      identity: {
        userId: result.readModel.access.identity.userId,
        displayName: result.readModel.access.identity.displayName,
      },
      membership: {
        state: result.readModel.access.membership?.state,
        roles: result.readModel.access.roles,
        grantedAt: result.readModel.access.membership?.grantedAt,
      },
    });
  } catch {
    return json(503, {
      schemaVersion: ADMIN_ACCESS_ENDPOINT_VERSION,
      allowed: false,
      reason: 'admin_access_source_unavailable',
      requestId,
    });
  }
}
