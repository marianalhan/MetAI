'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { BASE_META_ANALYSIS_PRICE } from '@/data/specialties';
import confetti from 'canvas-confetti';
import { 
  ShoppingBag, 
  CreditCard, 
  QrCode, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Trash2, 
  Sparkles, 
  Lock, 
  Copy, 
  Check,
  AlertCircle,
  FileCheck2
} from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, removeFromCart, createTicketFromCart, currentUser } = useApp();

  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'credit_card'>('pix');
  const [installments, setInstallments] = useState(1);
  const [clientName, setClientName] = useState(currentUser.name || 'Dr. Lucas Albuquerque');
  const [clientEmail, setClientEmail] = useState(currentUser.email || 'lucas.albuquerque@cardio.med.br');
  const [clientCrm, setClientCrm] = useState(currentUser.crm || 'CRM/SP 184.920');
  const [clientPhone, setClientPhone] = useState(currentUser.phone || '(11) 98452-9910');

  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8892');
  const [cardHolder, setCardHolder] = useState('LUCAS ALBUQUERQUE');
  const [cardExpiry, setCardExpiry] = useState('11/29');
  const [cardCvv, setCardCvv] = useState('482');

  const [copiedPix, setCopiedPix] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const cartItem = cart[0];
  const totalPrice = cartItem ? cartItem.price : BASE_META_ANALYSIS_PRICE;

  // Calculate 7-day delivery
  const today = new Date();
  const deliveryDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const formattedDelivery = deliveryDate.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const pixCode = `00020126580014br.gov.bcb.pix0136metai-${Date.now()}520400005303986540${totalPrice.toFixed(2)}5802BR5915MetAI Scientific6009Sao Paulo62070503***6304E8F2`;

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixCode);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 3000);
  };

  const handleCompleteOrder = () => {
    setIsProcessing(true);

    // Trigger celebration confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });

    setTimeout(() => {
      const newTicket = createTicketFromCart({
        method: paymentMethod,
        installments: paymentMethod === 'credit_card' ? installments : 1,
        clientName,
        clientEmail,
        clientCrm,
        clientPhone,
      });

      setIsProcessing(false);
      router.push(`/ticket/${newTicket.id}`);
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      
      {/* Top Breadcrumb & Heading */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <Link href="/" className="hover:text-slate-800">Início</Link>
          <span>/</span>
          <Link href="/especialidades" className="hover:text-slate-800">Especialidades</Link>
          <span>/</span>
          <span className="text-slate-900 font-semibold">Carrinho & Checkout</span>
        </div>
        <h1 className="text-3xl font-bold font-heading text-slate-900">
          Finalização do Pedido & Emissão do Ticket de Produção
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Customer Details & Payment (8 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* 1. Customer Information Form */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3 font-heading">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-mono">
                1
              </span>
              <span>Identificação do Pesquisador / Autor Principal</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  CRM / Registro Profissional
                </label>
                <input
                  type="text"
                  value={clientCrm}
                  onChange={(e) => setClientCrm(e.target.value)}
                  placeholder="Ex: CRM/SP 123.456"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  E-mail para Recebimento dos Entregáveis *
                </label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  WhatsApp / Telefone para Atualizações
                </label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* 2. Payment Method Selector */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 font-heading">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-mono">
                  2
                </span>
                <span>Forma de Pagamento (Gateway Asaas / Mercado Pago)</span>
              </h2>
              <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-semibold">
                <Lock className="w-3.5 h-3.5" />
                <span>Ambiente Seguro 256-bit</span>
              </div>
            </div>

            {/* Payment Tabs */}
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('pix')}
                className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                  paymentMethod === 'pix'
                    ? 'border-emerald-500 bg-emerald-50/50 text-emerald-950 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  paymentMethod === 'pix' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-sm block">PIX Instantâneo</span>
                  <span className="text-xs text-slate-500">Aprovação imediata do Ticket</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('credit_card')}
                className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                  paymentMethod === 'credit_card'
                    ? 'border-blue-600 bg-blue-50/50 text-blue-950 ring-2 ring-blue-600/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  paymentMethod === 'credit_card' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-sm block">Cartão de Crédito</span>
                  <span className="text-xs text-slate-500">Em até 6x sem juros</span>
                </div>
              </button>
            </div>

            {/* PIX Details View */}
            {paymentMethod === 'pix' && (
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  {/* QR Code Canvas Representation */}
                  <div className="w-36 h-36 bg-white p-3 rounded-2xl border border-slate-300 shadow-inner flex flex-col items-center justify-center flex-shrink-0">
                    <div className="grid grid-cols-5 gap-1 w-full h-full p-1 bg-slate-900 rounded-lg">
                      <div className="bg-white rounded-sm col-span-2 row-span-2" />
                      <div className="bg-emerald-400 rounded-sm" />
                      <div className="bg-white rounded-sm col-span-2 row-span-2" />
                      <div className="bg-white rounded-sm" />
                      <div className="bg-white rounded-sm" />
                      <div className="bg-emerald-400 rounded-sm" />
                      <div className="bg-white rounded-sm col-span-2 row-span-2" />
                      <div className="bg-white rounded-sm" />
                      <div className="bg-white rounded-sm col-span-2 row-span-2" />
                    </div>
                  </div>

                  <div className="space-y-2 text-center sm:text-left flex-grow">
                    <h4 className="text-sm font-bold text-slate-900">
                      Escaneie com o app do seu Banco
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      O pagamento é processado instantaneamente e emite seu <strong>Ticket de Produção</strong> no mesmo segundo, disparando o cronômetro do SLA de 7 dias.
                    </p>
                    
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleCopyPix}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold transition-all shadow-sm"
                      >
                        {copiedPix ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-600" />
                            <span className="text-emerald-700">Código PIX Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 text-slate-600" />
                            <span>Copiar Código Copia e Cola</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Credit Card Details View */}
            {paymentMethod === 'credit_card' && (
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Número do Cartão
                    </label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Nome no Cartão
                    </label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Validade
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-mono text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        CVV
                      </label>
                      <input
                        type="text"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-mono text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Parcelamento
                    </label>
                    <select
                      value={installments}
                      onChange={(e) => setInstallments(Number(e.target.value))}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                    >
                      <option value={1}>1x de R$ {totalPrice.toFixed(2)} (à vista)</option>
                      <option value={2}>2x de R$ {(totalPrice / 2).toFixed(2)} sem juros</option>
                      <option value={3}>3x de R$ {(totalPrice / 3).toFixed(2)} sem juros</option>
                      <option value={6}>6x de R$ {(totalPrice / 6).toFixed(2)} sem juros (Recomendado)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Action Trigger Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleCompleteOrder}
                disabled={isProcessing}
                className="w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-base shadow-xl transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isProcessing ? (
                  <span>Emitindo Ticket Científico & Ativando SLA...</span>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>
                      {paymentMethod === 'pix'
                        ? 'Simular Aprovação do PIX & Emitir Ticket'
                        : 'Confirmar Pagamento no Cartão & Emitir Ticket'}
                    </span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>

          </div>
        </div>

        {/* Right Column: Order Summary & SLA Guarantee (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 font-heading flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-blue-600" />
              <span>Resumo do Pedido</span>
            </h3>

            {/* Selected Meta-Analysis Item */}
            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                    {cartItem ? cartItem.specialtyName : 'Cardiologia'}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    SLA: 7 Dias
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                  {cartItem
                    ? cartItem.topicTitle
                    : 'Eficácia dos Inibidores de SGLT2 na Redução de Mortalidade em Pacientes com ICpFE'}
                </h4>

                <div className="text-[11px] text-slate-600 space-y-0.5 pt-1">
                  <p>• Protocolo PRISMA 2020 & Registro PROSPERO</p>
                  <p>• Modelagem estatística em R (metafor) & Forest Plots</p>
                  <p>• Manuscrito completo em .DOCX e .PDF</p>
                </div>
              </div>

              {/* Delivery SLA Guarantee Box */}
              <div className="bg-slate-900 text-white p-4 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  <Clock className="w-4 h-4 text-emerald-400" />
                  <span>Prazo Contratual de Entrega</span>
                </div>
                <p className="text-base font-bold capitalize text-slate-100">
                  {formattedDelivery}
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Entrega de todos os relatórios parciais e manuscrito final direto no seu painel em até 7 dias corridos.
                </p>
              </div>

              {/* Price Calculation Breakdown */}
              <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Produção Científica Ponta a Ponta:</span>
                  <span className="font-semibold text-slate-900">
                    R$ {totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Revisão por Pares & Estatístico Sênior:</span>
                  <span className="text-emerald-600 font-semibold">Incluso</span>
                </div>
                <div className="flex justify-between">
                  <span>Emissão de Forest Plots em Alta Resolução (300 DPI):</span>
                  <span className="text-emerald-600 font-semibold">Incluso</span>
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-slate-900">Total a Pagar:</span>
                  <div className="text-right">
                    <span className="text-2xl font-bold font-heading text-slate-900 block">
                      R$ {totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-[10px] text-slate-500">em até 6x sem juros</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Guarantees Box */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3 text-xs text-slate-600">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Garantias MetAI Scientific:</span>
            </div>
            <ul className="space-y-1.5 pl-6 list-disc text-slate-600">
              <li>Revisões ilimitadas de formatação antes da submissão editorial.</li>
              <li>Confidencialidade de dados e conformidade total com LGPD.</li>
              <li>Acompanhamento diário das fases pelo painel do pesquisador.</li>
            </ul>
          </div>

        </div>

      </div>

    </div>
  );
}
