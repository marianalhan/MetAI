import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { safeAdminNextPath } from '@/lib/admin/server-session';
import { createAdminServerSupabase } from '@/lib/supabase/admin-server';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type') as EmailOtpType | null;
  const next = safeAdminNextPath(url.searchParams.get('next'));
  const supabase = await createAdminServerSupabase();

  const result = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
      : { error: new Error('missing_auth_confirmation') };

  const destination = new URL(result.error ? '/admin?auth=confirmation_failed' : next, url.origin);
  return NextResponse.redirect(destination);
}
