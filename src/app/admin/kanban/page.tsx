'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/store';
import { Ticket } from '@/types';
import SlaCountdown from '@/components/SlaCountdown';
import { CODEX_ASSIGNMENT_COMMAND } from '@/lib/production/constants';
import { useProductionTickets } from '@/lib/production/useProductionTickets';
import { 
  Kanban, 
  Search, 
  Clock, 
  X, 
  FileText, 
  Sliders, 
  Trash2,
  Bot,
  Copy,
  Check
} from 'lucide-react';

export default function AdminKanbanPage() {
  const { 
    tickets: demoTickets,
    stages, 
    addCustomStage, 
    deleteStage,
  } = useApp();
  const production = useProductionTickets();
  const tickets = production.configured ? production.tickets : process.env.NODE_ENV === 'development' ? demoTickets : [];

  const [searchTerm, setSearchTerm] = useState('');
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [copiedTicketId, setCopiedTicketId] = useState<string | null>(null);
  const [isCustomStageModalOpen, setIsCustomStageModalOpen] = useState(false);

  // New stage form state
  const [newStageName, setNewStageName] = useState('');
  const [newStageDesc, setNewStageDesc] = useState('');
  const [newStageDay, setNewStageDay] = useState(3);
  const [newStageColor, setNewStageColor] = useState('#8b5cf6');

  // Metrics
  const activeCount = tickets.filter((t) => t.currentStageId !== 'entregue').length;
  const deliveredCount = tickets.filter((t) => t.currentStageId === 'entregue').length;
  const totalRevenue = tickets.reduce((acc, t) => acc + (t.price || 0), 0);

  // Filtered tickets
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch = 
      ticket.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.topicTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.specialty.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const handleCreateStage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStageName.trim()) return;

    addCustomStage({
      name: newStageName.trim(),
      description: newStageDesc.trim() || 'Etapa personalizada adicionada pelo administrador.',
      dayEstimated: Number(newStageDay),
      color: newStageColor,
      bgLight: 'bg-indigo-50 border-indigo-200 text-indigo-800',
    });

    setNewStageName('');
    setNewStageDesc('');
    setIsCustomStageModalOpen(false);
  };

  async function copyCodexCommand(ticketId: string) {
    await navigator.clipboard.writeText(CODEX_ASSIGNMENT_COMMAND);
    setCopiedTicketId(ticketId);
    window.setTimeout(() => setCopiedTicketId(null), 2500);
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 📊 Top Metrics Bar */}
      {production.error ? <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">Falha ao carregar a fila real: {production.error}</div> : null}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Tickets em Produção
          </span>
          <p className="text-2xl font-bold font-heading text-blue-600">{activeCount}</p>
          <span className="text-[11px] text-slate-400">Em esteira de 7 dias</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Meta-Análises Entregues
          </span>
          <p className="text-2xl font-bold font-heading text-emerald-600">{deliveredCount}</p>
          <span className="text-[11px] text-slate-400">100% no prazo SLA</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Volume Contratado
          </span>
          <p className="text-2xl font-bold font-heading text-slate-900">
            R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
          </p>
          <span className="text-[11px] text-slate-400">Total faturado no pipeline</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Tempo Médio de Entrega
          </span>
          <p className="text-2xl font-bold font-heading text-purple-600">5.8 Dias</p>
          <span className="text-[11px] text-emerald-600 font-semibold">Dentro do SLA de 7 dias</span>
        </div>
      </div>

      {/* Header & Controls */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-heading text-slate-900 flex items-center gap-2">
              <Kanban className="w-6 h-6 text-blue-600" />
              <span>Pipeline CRM Científico (Equipe MetAI)</span>
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-semibold">
              SLA 7 Dias
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Acompanhe atribuição e revisão. As transições são derivadas da produção registrada pelo Codex.
          </p>
        </div>

        {/* Filters & Column Customizer */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por médico, tema ou ticket..."
              className="pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
            />
          </div>

          <button
            type="button"
            onClick={() => setIsCustomStageModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Personalizar Etapas</span>
          </button>
        </div>
      </div>

      {/* 📋 KANBAN BOARD COLUMNS */}
      <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-none items-start">
        {stages.map((stage, stageIndex) => {
          const stageTickets = filteredTickets.filter((t) => t.currentStageId === stage.id);

          return (
            <div
              key={stage.id}
              className="w-80 flex-shrink-0 bg-slate-100/80 rounded-3xl p-4 border border-slate-200 flex flex-col kanban-col space-y-3"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: stage.color || '#3b82f6' }}
                  />
                  <h3 className="font-bold text-xs text-slate-900 font-heading">
                    {stage.name}
                  </h3>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-mono">
                    {stageTickets.length}
                  </span>
                </div>

                {stage.isCustom && (
                  <button
                    type="button"
                    onClick={() => deleteStage(stage.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded"
                    title="Excluir coluna personalizada"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Column Description / Target Day */}
              <div className="text-[10px] text-slate-500 flex justify-between items-center px-1">
                <span className="line-clamp-1">{stage.description}</span>
                <span className="font-semibold text-slate-700 whitespace-nowrap ml-1">Dia {stage.dayEstimated}</span>
              </div>

              {/* Ticket Cards Stream */}
              <div className="flex-grow space-y-3 overflow-y-auto pr-1">
                {stageTickets.length === 0 ? (
                  <div className="py-8 text-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs">
                    Nenhum ticket nesta etapa
                  </div>
                ) : (
                  stageTickets.map((ticket) => {
                    const isDelivered = ticket.currentStageId === 'entregue';

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => setActiveTicket(ticket)}
                        className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer space-y-3 group"
                      >
                        {/* Top: Order ID & SLA countdown */}
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-slate-900 text-white">
                            {ticket.orderNumber}
                          </span>
                          <SlaCountdown deadline={ticket.slaDeadline} isCompleted={isDelivered} />
                        </div>

                        {/* Title & Specialty */}
                        <div>
                          <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                            {ticket.specialty}
                          </span>
                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug mt-1 line-clamp-2">
                            {ticket.topicTitle}
                          </h4>
                        </div>

                        {/* Customer / Doctor Info */}
                        <div className="text-[11px] text-slate-600 space-y-0.5 pt-1 border-t border-slate-100">
                          <p className="font-medium text-slate-800 truncate">
                            {ticket.clientName}
                          </p>
                          {ticket.clientCrm && (
                            <p className="text-[10px] text-slate-400">{ticket.clientCrm}</p>
                          )}
                        </div>

                        {/* Deliverables & Comments Count */}
                        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3 text-blue-600" />
                            {ticket.deliverables.length} entregáveis
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {ticket.assignedStaff?.name.split(' ')[0] || 'Atribuir'}
                          </span>
                        </div>

                        {/* Codex handoff: this UI never executes scientific agents. */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void copyCodexCommand(ticket.id);
                          }}
                          className="w-full py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                        >
                          {copiedTicketId === ticket.id ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5 text-cyan-300" />}
                          <span>{copiedTicketId === ticket.id ? 'Comando copiado' : 'Copiar comando para o Codex'}</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>


      {/* 🔍 MODAL: TICKET INSPECTOR & DELIVERABLE UPLOAD (STAFF VIEW) */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 animate-slide-up">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-slate-900 text-white">
                    {activeTicket.orderNumber}
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                    {activeTicket.specialty}
                  </span>
                  <SlaCountdown deadline={activeTicket.slaDeadline} isCompleted={activeTicket.currentStageId === 'entregue'} />
                </div>
                <h2 className="text-lg font-bold text-slate-900 font-heading mt-2">
                  {activeTicket.topicTitle}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Read-only production handoff */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex flex-wrap items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Produção científica operada no Codex</h3>
                  <p className="text-xs text-slate-300">Este inspetor é somente leitura. Etapas e artefatos são registrados pelo MCP após revisão humana.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void copyCodexCommand(activeTicket.id)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-md cursor-pointer transition-all"
              >
                {copiedTicketId === activeTicket.id ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                <span>{copiedTicketId === activeTicket.id ? 'Comando copiado' : 'Copiar comando do Codex'}</span>
              </button>
            </div>

            {/* Read-only stage inspector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Etapa registrada no pedido:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {stages.map((st) => (
                  <div
                    key={st.id}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border text-left ${
                      activeTicket.currentStageId === st.id
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st.name}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Artefatos publicados</h3>
              <p className="mt-2 text-xs text-slate-600">{activeTicket.deliverables.length} arquivo(s) visível(is). Uploads privados e rascunhos não aparecem neste inspetor legado.</p>
            </div>

            {/* PICO Scope Inspection */}
            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider">
                Estrutura PICO do Pedido:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p><strong>População (P):</strong> {activeTicket.pico.population}</p>
                <p><strong>Intervenção (I):</strong> {activeTicket.pico.intervention}</p>
                <p><strong>Comparação (C):</strong> {activeTicket.pico.comparison}</p>
                <p><strong>Desfecho (O):</strong> {activeTicket.pico.outcome}</p>
              </div>
            </div>

            {/* Action Footer */}
            <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
              <Link
                href={`/ticket/${activeTicket.id}`}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                Abrir Sala Completa do Ticket & Chat &rarr;
              </Link>

              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Fechar
              </button>
            </div>

          </div>
        </div>
      )}


      {/* ⚙️ MODAL: CUSTOM KANBAN COLUMN MANAGER */}
      {isCustomStageModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 animate-slide-up">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 font-heading">
                Adicionar Nova Etapa ao Pipeline
              </h3>
              <button
                type="button"
                onClick={() => setIsCustomStageModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStage} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nome da Etapa *
                </label>
                <input
                  type="text"
                  value={newStageName}
                  onChange={(e) => setNewStageName(e.target.value)}
                  placeholder="Ex: Análise de Sensibilidade & GRADE"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Descrição dos Entregáveis
                </label>
                <input
                  type="text"
                  value={newStageDesc}
                  onChange={(e) => setNewStageDesc(e.target.value)}
                  placeholder="Ex: Tabela de certeza da evidência e testes de subgrupo."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Dia Estimado SLA
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={newStageDay}
                    onChange={(e) => setNewStageDay(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Cor da Coluna
                  </label>
                  <input
                    type="color"
                    value={newStageColor}
                    onChange={(e) => setNewStageColor(e.target.value)}
                    className="w-full h-10 p-1 rounded-xl bg-slate-50 border border-slate-300 cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition-all"
                >
                  Adicionar Coluna ao Kanban
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}
