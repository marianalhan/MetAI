import { NextResponse } from 'next/server';

/** @deprecated n8n callbacks are quarantined by ADR-001. */
export function POST() {
  return NextResponse.json({ error: 'Legacy pipeline callbacks are no longer accepted.' }, { status: 410 });
}
