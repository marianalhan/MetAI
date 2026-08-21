'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock3, XCircle } from 'lucide-react';

type Status = { order_number: string; payment_status: string; work_status: string };

export default function CheckoutStatusPage() {
  const [status, setStatus] = useState<Status | null>(null);
  const [result, setResult] = useState('waiting');
  useEffect(() => {
    setResult(new URLSearchParams(window.location.search).get('result') || 'waiting');
    const ticketId = sessionStorage.getItem('metai:lastCheckoutTicket');
    if (!ticketId) return;
    let cancelled = false;
    const poll = async () => {
      const response = await fetch(`/api/checkout/status/${ticketId}`, { cache: 'no-store' });
      if (response.ok && !cancelled) setStatus(await response.json());
    };
    poll(); const timer = window.setInterval(poll, 3000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, []);
  const paid = status?.payment_status === 'paid';
  const cancelled = ['cancelled','expired'].includes(result);
  const Icon = paid ? CheckCircle2 : cancelled ? XCircle : Clock3;
  return <main className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-16"><section className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl"><Icon className={`mx-auto h-12 w-12 ${paid?'text-emerald-500':cancelled?'text-red-500':'text-amber-500'}`}/><h1 className="mt-4 text-2xl font-bold">{paid?'Pagamento confirmado':cancelled?'Checkout encerrado':'Aguardando confirmação'}</h1><p className="mt-3 text-sm text-slate-600">{paid?'O SLA foi iniciado e o pedido já está disponível para atribuição.':cancelled?'Nenhum trabalho científico foi liberado. Você pode retornar ao checkout.':'A página é atualizada quando o webhook do Asaas confirmar o pagamento.'}</p>{status?.order_number?<p className="mt-5 font-mono text-xs font-bold text-slate-500">{status.order_number}</p>:null}<Link href={paid?'/pedidos':'/checkout'} className="mt-7 inline-block rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white">{paid?'Ver meus pedidos':'Voltar ao checkout'}</Link></section></main>;
}
