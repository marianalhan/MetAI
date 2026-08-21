import { NextResponse } from 'next/server';
import { createSupabaseAdmin, hasServerSupabaseConfig } from '@/lib/supabase/server';

export async function GET(_: Request, { params }: { params: Promise<{ ticketId: string }> }) {
  if (!hasServerSupabaseConfig()) return NextResponse.json({ error: 'Supabase not configured' }, { status: 503 });
  const { ticketId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(ticketId)) return NextResponse.json({ error: 'Invalid ticket' }, { status: 400 });
  const result = await createSupabaseAdmin().from('tickets').select('order_number,payment_status,work_status,paid_at').eq('id', ticketId).single();
  if (result.error || !result.data) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  return NextResponse.json(result.data, { headers: { 'Cache-Control': 'no-store' } });
}
