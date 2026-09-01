import 'server-only';

import { isAdminAuthReadGateEnabled } from './access-endpoint';
import { runAdminIntegrationGate } from './integration-gate';
import { toAdminServerAccess } from './server-access';
import {
  createSupabaseAdminAuthReader,
  createSupabaseAdminCookieAuthProvider,
} from './supabase-auth-provider';
import type { AdminBrowserAccessState } from './browser-access';
import { isSupabaseConfigured } from '@/lib/supabase';
import { createAdminServerSupabase } from '@/lib/supabase/admin-server';

export async function readAdminServerAccess(): Promise<AdminBrowserAccessState> {
  if (!isAdminAuthReadGateEnabled()) return { state: 'disabled' };
  if (!isSupabaseConfigured()) return { state: 'unavailable' };

  const requestId = crypto.randomUUID();
  try {
    const client = await createAdminServerSupabase();
    const provider = createSupabaseAdminCookieAuthProvider(createSupabaseAdminAuthReader(client));
    const result = await runAdminIntegrationGate({
      provider,
      generatedAt: new Date().toISOString(),
      requestId,
      modules: [],
      syncOperations: [],
    });
    return toAdminServerAccess(result, requestId);
  } catch {
    return { state: 'unavailable' };
  }
}
