import { z } from 'zod';

export const checkoutRequestSchema = z.object({
  client: z.object({
    name: z.string().trim().min(3).max(200),
    email: z.string().email().max(320),
    cpfCnpj: z.string().regex(/^\d{11}$|^\d{14}$/).optional(),
    phone: z.string().max(30).optional(),
    crm: z.string().max(80).optional(),
  }),
  order: z.object({
    specialty: z.string().trim().min(2).max(200),
    topicTitle: z.string().trim().min(5).max(1000),
    pico: z.object({
      population: z.string().trim().min(2).max(4000),
      intervention: z.string().trim().min(2).max(4000),
      comparison: z.string().trim().min(2).max(4000),
      outcome: z.string().trim().min(2).max(4000),
      additionalNotes: z.string().max(8000).optional(),
    }),
    targetJournal: z.string().max(300).optional(),
    desiredLanguage: z.enum(['pt-BR', 'en-US', 'es-ES']).default('pt-BR'),
    price: z.number().positive().max(1_000_000),
  }),
});

export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export async function createAsaasCheckout(ticketId: string, orderNumber: string, input: CheckoutRequest) {
  const response = await fetch(`${process.env.ASAAS_API_URL || 'https://api-sandbox.asaas.com/v3'}/checkouts`, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      access_token: required('ASAAS_API_KEY'),
    },
    body: JSON.stringify({
      billingTypes: ['PIX', 'CREDIT_CARD'],
      chargeTypes: ['DETACHED'],
      minutesToExpire: 60,
      externalReference: ticketId,
      callback: {
        successUrl: required('ASAAS_CHECKOUT_SUCCESS_URL'),
        cancelUrl: required('ASAAS_CHECKOUT_CANCEL_URL'),
        expiredUrl: required('ASAAS_CHECKOUT_EXPIRED_URL'),
      },
      items: [{
        externalReference: orderNumber,
        name: 'Produção de meta-análise científica',
        description: input.order.topicTitle,
        quantity: 1,
        value: input.order.price,
      }],
      customerData: {
        name: input.client.name,
        email: input.client.email,
        ...(input.client.cpfCnpj ? { cpfCnpj: input.client.cpfCnpj } : {}),
        ...(input.client.phone ? { phone: input.client.phone.replace(/\D/g, '') } : {}),
      },
    }),
    cache: 'no-store',
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.id || !payload?.link) {
    throw new Error(`Asaas checkout failed (${response.status}): ${payload?.errors?.[0]?.description || 'invalid response'}`);
  }
  return payload as { id: string; link: string; status: string; externalReference: string };
}
