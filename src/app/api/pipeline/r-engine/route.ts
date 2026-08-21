import { NextResponse } from 'next/server';

/** @deprecated The deterministic R engine remains in the repository for validation against metafor. */
export function POST() {
  return NextResponse.json({ error: 'R engine API is quarantined until scientific validation is complete.' }, { status: 410 });
}
