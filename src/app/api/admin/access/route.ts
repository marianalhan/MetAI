import { handleAdminAccessRequest, isAdminAuthReadGateEnabled } from '@/lib/admin/access-endpoint';
import { createSupabaseAdminAuthProvider, createSupabaseAdminAuthReader } from '@/lib/admin/supabase-auth-provider';
import { createSupabaseForAccessToken } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  return handleAdminAccessRequest(request, {
    enabled: isAdminAuthReadGateEnabled(),
    createProvider(accessToken) {
      const client = createSupabaseForAccessToken(accessToken);
      return createSupabaseAdminAuthProvider(accessToken, createSupabaseAdminAuthReader(client));
    },
    now: () => new Date(),
    requestId: () => crypto.randomUUID(),
  });
}
