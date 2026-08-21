'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ExternalLink, Loader2, Lock, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { useApp } from '@/lib/store';

export default function CheckoutPage() {
  const { cart, removeFromCart, currentUser } = useApp();
  const item = cart[0];
  const [clientName, setClientName] = useState(currentUser.name || '');
  const [clientEmail, setClientEmail] = useState(currentUser.email || '');
  const [clientCrm, setClientCrm] = useState(currentUser.crm || '');
  const [clientPhone, setClientPhone] = useState(currentUser.phone || '');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function beginCheckout() {
    if (!item) return;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/checkout/asaas', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          client: {
            name: clientName, email: clientEmail, crm: clientCrm || undefined,
            phone: clientPhone || undefined, cpfCnpj: cpfCnpj.replace(/\D/g, '') || undefined,
          },
          order: {
            specialty: item.specialtyName, topicTitle: item.topicTitle, pico: item.pico,
            targetJournal: item.targetJournal, desiredLanguage: item.desiredLanguage, price: item.price,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.checkoutUrl) throw new Error(data.error || 'Não foi possível abrir o checkout.');
      sessionStorage.setItem('metai:lastCheckoutTicket', data.ticketId);
      window.location.assign(data.checkoutUrl);
    } catch (checkoutError) {
      setError(checkoutError instanceof Error ? checkoutError.message : 'Falha ao iniciar pagamento.');
      setBusy(false);
    }
  }

  if (!item) {
    return <main className="mx-auto max-w-3xl px-4 py-24 text-center"><ShoppingBag className="mx-auto h-10 w-10 text-slate-300"/><h1 className="mt-4 text-2xl font-bold">Seu carrinho está vazio</h1><Link href="/especialidades" className="mt-6 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white">Escolher meta-análise</Link></main>;
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8"><p className="text-xs font-bold uppercase tracking-widest text-blue-600">Checkout seguro</p><h1 className="mt-2 text-3xl font-bold text-slate-950">Confirme o pedido e pague no Asaas</h1><p className="mt-2 text-sm text-slate-600">PIX e cartão são processados na página hospedada do Asaas. O MetAI não coleta dados do cartão.</p></div>
      <div className="grid gap-8 lg:grid-cols-[1.3fr_.7fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
          <h2 className="text-lg font-bold">Dados do pesquisador</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Nome completo *" value={clientName} onChange={setClientName} />
            <Field label="E-mail *" value={clientEmail} onChange={setClientEmail} type="email" />
            <Field label="CPF/CNPJ" value={cpfCnpj} onChange={setCpfCnpj} placeholder="Solicitado pelo meio de pagamento" />
            <Field label="CRM/registro" value={clientCrm} onChange={setClientCrm} />
            <Field label="Telefone" value={clientPhone} onChange={setClientPhone} />
          </div>
          <div className="mt-7 rounded-2xl border border-blue-100 bg-blue-50 p-5">
            <div className="flex items-start gap-3"><ExternalLink className="mt-0.5 h-5 w-5 text-blue-600"/><div><h3 className="font-bold text-blue-950">Você será redirecionado</h3><p className="mt-1 text-sm text-blue-800">O pedido nasce como “aguardando pagamento”. Apenas o webhook confirmado pelo Asaas inicia o SLA e libera o trabalho para a equipe.</p></div></div>
          </div>
          {error ? <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
          <button onClick={beginCheckout} disabled={busy || !clientName || !clientEmail} className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-4 text-sm font-bold text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin"/> : <Lock className="h-4 w-4"/>}{busy ? 'Criando checkout…' : 'Continuar para o Asaas'}<ArrowRight className="h-4 w-4"/>
          </button>
        </section>
        <aside className="rounded-3xl bg-slate-950 p-7 text-white shadow-xl">
          <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider text-cyan-300">{item.specialtyName}</p><h2 className="mt-2 font-bold leading-snug">{item.topicTitle}</h2></div><button onClick={() => removeFromCart(item.id)} aria-label="Remover do carrinho" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><Trash2 className="h-4 w-4"/></button></div>
          <dl className="mt-6 space-y-3 border-y border-white/10 py-5 text-sm"><Summary label="População" value={item.pico.population}/><Summary label="Intervenção" value={item.pico.intervention}/><Summary label="Desfecho" value={item.pico.outcome}/></dl>
          <div className="mt-6 flex items-end justify-between"><span className="text-sm text-slate-400">Total</span><strong className="text-3xl">{item.price.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</strong></div>
          <div className="mt-7 flex gap-3 rounded-2xl bg-white/5 p-4 text-xs text-slate-300"><ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400"/><p>Pagamento confirmado exclusivamente por webhook. Nenhuma aprovação é simulada no navegador.</p></div>
        </aside>
      </div>
    </main>
  );
}

function Field({ label, value, onChange, type='text', placeholder }: { label:string; value:string; onChange:(value:string)=>void; type?:string; placeholder?:string }) {
  return <label className="text-xs font-bold uppercase tracking-wider text-slate-700"><span>{label}</span><input type={type} value={value} onChange={event=>onChange(event.target.value)} placeholder={placeholder} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-normal normal-case tracking-normal text-slate-950 outline-none focus:ring-2 focus:ring-blue-500"/></label>;
}
function Summary({ label, value }:{label:string;value:string}) { return <div><dt className="text-xs font-bold text-slate-400">{label}</dt><dd className="mt-0.5 line-clamp-2 text-slate-100">{value}</dd></div>; }
