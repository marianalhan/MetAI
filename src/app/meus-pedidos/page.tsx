'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/store';
import { useProductionTickets } from '@/lib/production/useProductionTickets';
import SlaCountdown from '@/components/SlaCountdown';
import { 
  FileSpreadsheet, 
  Clock, 
  ArrowRight, 
  PlusCircle, 
  CheckCircle2, 
  Layers, 
  FileText, 
  MessageSquare,
  Sparkles,
  Download
} from 'lucide-react';

export default function MeusPedidosPage() {
  const { tickets: demoTickets, stages, currentUser } = useApp();
  const production = useProductionTickets({ clientSafeProgress: true });
  const tickets = production.configured ? production.tickets : process.env.NODE_ENV === 'development' ? demoTickets : [];

  const userTickets = tickets; // Show all relevant tickets

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Portal do Médico & Pesquisador</span>
          </div>
          <h1 className="text-3xl font-bold font-heading text-slate-900">
            Meus Projetos de Meta-Análise
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Acompanhe o andamento em tempo real das suas revisões sistemáticas e baixe os relatórios das fases concluídas.
          </p>
        </div>

        <Link
          href="/novo-projeto"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Solicitar Nova Meta-Análise</span>
        </Link>
      </div>

      {/* Tickets List */}
      <div className="space-y-6">
        {userTickets.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Nenhum projeto em andamento</h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Você ainda não possui tickets de meta-análise ativos. Escolha uma especialidade ou monte sua pergunta PICO para iniciar.
            </p>
            <Link
              href="/novo-projeto"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Iniciar Minha Primeira Meta-Análise</span>
            </Link>
          </div>
        ) : (
          userTickets.map((ticket) => {
            const currentStageObj = stages.find((s) => s.id === ticket.currentStageId) || stages[0];
            const isDelivered = ticket.currentStageId === 'entregue';

            return (
              <div
                key={ticket.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all space-y-6 shadow-sm"
              >
                {/* Top Row: Ticket ID, Specialty & SLA */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-lg bg-slate-900 text-white font-mono font-bold text-xs">
                      {ticket.orderNumber}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                      {ticket.specialty}
                    </span>
                    <span className="text-xs text-slate-500 hidden sm:inline">
                      Contratado em {new Date(ticket.createdAt).toLocaleDateString('pt-BR')}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <SlaCountdown deadline={ticket.slaDeadline} isCompleted={isDelivered} />
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                      Pago (R$ {ticket.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                    </span>
                  </div>
                </div>

                {/* Middle: Title & Current Stage */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-8 space-y-2">
                    <h2 className="text-lg font-bold text-slate-900 leading-snug">
                      {ticket.topicTitle}
                    </h2>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      <strong>PICO:</strong> {ticket.pico.population} • {ticket.pico.intervention} vs {ticket.pico.comparison}
                    </p>
                    
                    {ticket.assignedStaff && (
                      <p className="text-xs text-slate-500 pt-1">
                        Cientista Responsável: <strong className="text-slate-800">{ticket.assignedStaff.name}</strong> ({ticket.assignedStaff.role})
                      </p>
                    )}
                  </div>

                  {/* Current Stage Badge / Visual */}
                  <div className="lg:col-span-4 bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Etapa Atual no Pipeline
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${isDelivered ? 'bg-emerald-500' : 'bg-blue-600 animate-pulse'}`} />
                      <strong className="text-sm text-slate-900 font-semibold">
                        {currentStageObj.name}
                      </strong>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      {currentStageObj.description}
                    </p>
                  </div>
                </div>

                {/* Bottom Row: Deliverables Summary & CTA Button */}
                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 text-xs text-slate-600">
                    <span className="flex items-center gap-1.5 font-medium">
                      <FileText className="w-4 h-4 text-blue-600" />
                      {ticket.deliverables.length} {ticket.deliverables.length === 1 ? 'Arquivo disponível' : 'Arquivos disponíveis'}
                    </span>
                    <span className="flex items-center gap-1.5 font-medium">
                      <MessageSquare className="w-4 h-4 text-slate-500" />
                      {ticket.comments.length} mensagens
                    </span>
                  </div>

                  <Link
                    href={`/ticket/${ticket.id}`}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-all shadow-sm"
                  >
                    <span>Abrir Sala de Acompanhamento & Downloads</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
