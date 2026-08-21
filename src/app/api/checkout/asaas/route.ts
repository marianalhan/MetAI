import { NextResponse } from 'next/server';
import { checkoutRequestSchema, createAsaasCheckout } from '@/lib/asaas';
import { createSupabaseAdmin, hasServerSupabaseConfig } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!hasServerSupabaseConfig() || !process.env.ASAAS_API_KEY) {
    return NextResponse.json({ error: 'Asaas/Supabase staging is not configured' }, { status: 503 });
  }
  const parsed = checkoutRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid checkout data', details: parsed.error.flatten() }, { status: 400 });

  const admin = createSupabaseAdmin();
  const orderNumber = `METAI-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const input = parsed.data;
  const ticketInsert = await admin.from('tickets').insert({
    order_number: orderNumber,
    client_name: input.client.name,
    client_email: input.client.email,
    client_crm: input.client.crm || null,
    client_phone: input.client.phone || null,
    specialty: input.order.specialty,
    topic_title: input.order.topicTitle,
    pico_population: input.order.pico.population,
    pico_intervention: input.order.pico.intervention,
    pico_comparison: input.order.pico.comparison,
    pico_outcome: input.order.pico.outcome,
    pico_notes: input.order.pico.additionalNotes || null,
    target_journal: input.order.targetJournal || null,
    desired_language: input.order.desiredLanguage,
    price: input.order.price,
    payment_status: 'pending',
    payment_method: null,
    work_status: 'awaiting_payment',
    paid_at: null,
    sla_deadline: null,
  }).select('id,order_number').single();

  if (ticketInsert.error || !ticketInsert.data) {
    return NextResponse.json({ error: 'Could not create order', detail: ticketInsert.error?.message }, { status: 500 });
  }

  try {
    const checkout = await createAsaasCheckout(ticketInsert.data.id, orderNumber, input);
    const update = await admin.from('tickets').update({
      asaas_checkout_id: checkout.id,
      asaas_checkout_url: checkout.link,
      updated_at: new Date().toISOString(),
    }).eq('id', ticketInsert.data.id);
    if (update.error) throw new Error(update.error.message);
    return NextResponse.json({ ticketId: ticketInsert.data.id, orderNumber, checkoutUrl: checkout.link }, { status: 201 });
  } catch (error) {
    await admin.from('production_events').insert({
      ticket_id: ticketInsert.data.id, event_type: 'payment.checkout_failed', actor_kind: 'system',
      data: { message: error instanceof Error ? error.message : 'unknown error' },
    });
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not create checkout' }, { status: 502 });
  }
}
