import { NextResponse } from 'next/server';

/** @deprecated Scientific execution moved to the employee Codex + MCP. */
export function POST() {
  return NextResponse.json({
    error: 'Legacy web inference is quarantined. Use the MetAI MCP production tools from Codex.',
    replacement: '/api/mcp',
  }, { status: 410 });
}
