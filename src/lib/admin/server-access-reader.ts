import 'server-only';

import { isAdminAuthReadGateEnabled } from './access-endpoint';
import { createAdminAuthObservation, emitAdminAuthObservation } from './auth-observability';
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

  const requestId = crypto.randomUUID();
  const occurredAt = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    await emitAdminAuthObservation(createAdminAuthObservation({
      surface: 'server_layout',
      status: 503,
      reason: 'admin_access_source_unavailable',
      requestId,
      occurredAt,
    }));
    return { state: 'unavailable' };
  }

  try {
    const client = await createAdminServerSupabase();
    const provider = createSupabaseAdminCookieAuthProvider(createSupabaseAdminAuthReader(client));
    const result = await runAdminIntegrationGate({
      provider,
      generatedAt: occurredAt,
      requestId,
      modules: [],
      syncOperations: [],
    });
    if (!result.allowed) {
      await emitAdminAuthObservation(createAdminAuthObservation({
        surface: 'server_layout',
        status: result.status,
        reason: result.reason,
        requestId,
        occurredAt,
      }));
    }
    return toAdminServerAccess(result, requestId);
  } catch {
    await emitAdminAuthObservation(createAdminAuthObservation({
      surface: 'server_layout',
      status: 503,
      reason: 'admin_access_source_unavailable',
      requestId,
      occurredAt,
    }));
    return { state: 'unavailable' };
  }
}
