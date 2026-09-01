import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isAdminAuthReadGateEnabled } from '@/lib/admin/access-endpoint';
import { createAdminForwardedHeaders } from '@/lib/admin/route-access';
import { shouldRefreshAdminSession } from '@/lib/admin/server-session';
import { isSupabaseConfigured } from '@/lib/supabase';

function nextAdminResponse(request: NextRequest): NextResponse {
  return NextResponse.next({
    request: {
      headers: createAdminForwardedHeaders(request.headers, request.nextUrl.pathname),
    },
  });
}

export async function updateAdminSession(request: NextRequest): Promise<NextResponse> {
  let response = nextAdminResponse(request);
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
          response = nextAdminResponse(request);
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
