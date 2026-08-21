import { NextResponse } from 'next/server';
import { createSupabaseAdmin, hasServerSupabaseConfig } from '@/lib/supabase/server';

export const runtime = 'nodejs';

type AsaasWebhook = {
  id?: string;
  event?: string;
  payment?: { id?: string; externalReference?: string; billingType?: string; paymentDate?: string; confirmedDate?: string };
  checkout?: { id?: string; externalReference?: string };
};

const PAID_EVENTS = new Set(['PAYMENT_CONFIRMED', 'PAYMENT_RECEIVED']);
const BLOCKING_EVENTS = new Set(['PAYMENT_REFUNDED', 'PAYMENT_REFUND_IN_PROGRESS', 'PAYMENT_CHARGEBACK_REQUESTED', 'PAYMENT_CHARGEBACK_DISPUTE', 'PAYMENT_AWAITING_CHARGEBACK_REVERSAL']);

export async function POST(request: Request) {
  if (!hasServerSupabaseConfig()) return NextResponse.json({ error: 'Supabase not configured' }, { status: 503 });
  const expectedToken = process.env.ASAAS_WEBHOOK_TOKEN;
  if (!expectedToken || request.headers.get('asaas-access-token') !== expectedToken) {
    return NextResponse.json({ error: 'Invalid webhook token' }, { status: 401 });
  }

  const payload = await request.json().catch(() => null) as AsaasWebhook | null;
  if (!payload?.id || !payload.event) return NextResponse.json({ error: 'Invalid webhook payload' }, { status: 400 });
  const externalReference = payload.payment?.externalReference || payload.checkout?.externalReference || null;
  const admin = createSupabaseAdmin();
  const inbox = await admin.from('payment_webhook_events').insert({
    provider_event_id: payload.id, event_type: payload.event, external_reference: externalReference, payload,
  }).select('id').single();
  if (inbox.error?.code === '23505') return NextResponse.json({ ok: true, duplicate: true });
  if (inbox.error || !inbox.data) return NextResponse.json({ error: 'Could not persist webhook inbox' }, { status: 500 });

  if (!externalReference) {
    await admin.from('payment_webhook_events').update({ status: 'ignored', processed_at: new Date().toISOString(), error_message: 'externalReference missing' }).eq('id', inbox.data.id);
    return NextResponse.json({ ok: true, ignored: true });
  }

  try {
    const now = new Date();
    const update: Record<string, unknown> = { updated_at: now.toISOString() };
    if (PAID_EVENTS.has(payload.event)) {
      const paidAt = payload.payment?.paymentDate || payload.payment?.confirmedDate || now.toISOString();
      update.payment_status = 'paid'; update.work_status = 'ready_for_assignment'; update.paid_at = paidAt;
      update.sla_deadline = new Date(new Date(paidAt).getTime() + 7 * 86_400_000).toISOString();
      update.asaas_payment_id = payload.payment?.id || null;
      update.payment_method = payload.payment?.billingType === 'CREDIT_CARD' ? 'credit_card' : 'pix';
    } else if (payload.event === 'PAYMENT_OVERDUE') {
      update.payment_status = 'overdue'; update.work_status = 'awaiting_payment';
    } else if (BLOCKING_EVENTS.has(payload.event)) {
      update.payment_status = payload.event.includes('CHARGEBACK') ? 'chargeback' : 'refunded';
      update.work_status = 'blocked'; update.blocked_at = now.toISOString(); update.blocked_reason = payload.event;
    } else if (payload.event === 'PAYMENT_DELETED') {
      update.payment_status = 'failed'; update.work_status = 'cancelled';
    }

    const ticket = await admin.from('tickets').update(update).eq('id', externalReference).select('id').maybeSingle();
    if (ticket.error) throw new Error(ticket.error.message);
    if (!ticket.data) {
      await admin.from('payment_webhook_events').update({ status: 'ignored', processed_at: now.toISOString(), error_message: 'ticket not found' }).eq('id', inbox.data.id);
      return NextResponse.json({ ok: true, ignored: true });
    }
    await admin.from('production_events').insert({ ticket_id: ticket.data.id, event_type: `payment.${payload.event.toLowerCase()}`, actor_kind: 'asaas', data: { webhook_event_id: payload.id, payment_id: payload.payment?.id } });
    await admin.from('payment_webhook_events').update({ status: 'processed', processed_at: now.toISOString() }).eq('id', inbox.data.id);
  } catch (error) {
    await admin.from('payment_webhook_events').update({ status: 'failed', processed_at: new Date().toISOString(), error_message: error instanceof Error ? error.message : 'unknown error' }).eq('id', inbox.data.id);
  }

  // O evento já está persistido; falhas ficam disponíveis para recuperação administrativa.
  return NextResponse.json({ ok: true });
}
