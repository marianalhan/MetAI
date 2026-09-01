import { handleAdminAccessRequest, isAdminAuthReadGateEnabled } from '@/lib/admin/access-endpoint';
import { observeAdminAccessResponse } from '@/lib/admin/auth-observability';
import { createSupabaseAdminAuthProvider, createSupabaseAdminAuthReader } from '@/lib/admin/supabase-auth-provider';
import { createSupabaseForAccessToken } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  const requestId = crypto.randomUUID();
  const now = new Date();
  const response = await handleAdminAccessRequest(request, {
    enabled: isAdminAuthReadGateEnabled(),
    createProvider(accessToken) {
      const client = createSupabaseForAccessToken(accessToken);
      return createSupabaseAdminAuthProvider(accessToken, createSupabaseAdminAuthReader(client));
    },
    now: () => now,
    requestId: () => requestId,
  });
  await observeAdminAccessResponse(response, {
    surface: 'access_endpoint',
    requestId,
    occurredAt: now.toISOString(),
  });
  return response;
}
