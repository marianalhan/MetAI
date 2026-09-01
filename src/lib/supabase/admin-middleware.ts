import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isAdminAuthReadGateEnabled } from '@/lib/admin/access-endpoint';
import { shouldRefreshAdminSession } from '@/lib/admin/server-session';
import { isSupabaseConfigured } from '@/lib/supabase';

export async function updateAdminSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });
  if (!shouldRefreshAdminSession(isAdminAuthReadGateEnabled(), isSupabaseConfigured())) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  try {
    await supabase.auth.getClaims();
  } catch {
    // The server layout remains fail-closed when Auth is unavailable.
  }
  return response;
}
