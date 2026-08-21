import type { SupabaseClient, User } from '@supabase/supabase-js';
import { createSupabaseAdmin, createSupabaseForAccessToken } from '@/lib/supabase/server';

export interface ProductionPrincipal {
  accessToken: string;
  user: User;
  profile: { id: string; name: string; email: string; role: 'staff' | 'admin' };
  db: SupabaseClient;
}

export class ProductionAuthError extends Error {
  constructor(message: string, public readonly status = 401) {
    super(message);
  }
}

export async function authenticateProductionRequest(request: Request): Promise<ProductionPrincipal> {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) throw new ProductionAuthError('Bearer token required');

  const accessToken = authorization.slice('Bearer '.length).trim();
  const admin = createSupabaseAdmin();
  const { data: userData, error: userError } = await admin.auth.getUser(accessToken);
  if (userError || !userData.user) throw new ProductionAuthError('Invalid or revoked access token');

  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('id,name,email,role')
    .eq('id', userData.user.id)
    .single();

  if (profileError || !profile || !['staff', 'admin'].includes(profile.role)) {
    throw new ProductionAuthError('Only active staff or administrators may use production tools', 403);
  }

  return {
    accessToken,
    user: userData.user,
    profile: profile as ProductionPrincipal['profile'],
    db: createSupabaseForAccessToken(accessToken),
  };
}
