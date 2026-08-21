import { NextResponse } from 'next/server';

export function GET() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://invalid.supabase.co';
  return NextResponse.json({
    resource: `${appUrl}/api/mcp`,
    authorization_servers: [`${supabaseUrl}/auth/v1`],
    scopes_supported: ['openid', 'profile', 'email'],
    bearer_methods_supported: ['header'],
    resource_documentation: `${appUrl}/docs/architecture/ADR-001-codex-operated-production`,
  }, { headers: { 'Cache-Control': 'public, max-age=300' } });
}
