'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/store';
import { Ticket, PipelineStage, StageId } from '@/types';
import SlaCountdown from '@/components/SlaCountdown';
import { 
  Kanban, 
  Plus, 
  ArrowRight, 
  ArrowLeft, 
  Search, 
  Filter, 
  FileSpreadsheet, 
  User, 
  Shield, 
  Upload, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  MoreVertical, 
  X, 
  Sparkles, 
  BarChart3, 
  FileText, 
  Send, 
  Sliders, 
  Trash2,
  Bot,
  Zap
} from 'lucide-react';
import { AgentOrchestratorModal } from '@/components/AgentOrchestratorModal';

export default function AdminKanbanPage() {
  const { 
    tickets, 
    stages, 
    updateTicketStage, 
    assignStaff, 
    addDeliverable, 
    addComment, 
    addCustomStage, 
    deleteStage,
    updateTicketAgentPipeline,
    currentUser 
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('all');
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [orchestratorTicket, setOrchestratorTicket] = useState<Ticket | null>(null);
  const [isCustomStageModalOpen, setIsCustomStageModalOpen] = useState(false);

  // New stage form state
  const [newStageName, setNewStageName] = useState('');
  const [newStageDesc, setNewStageDesc] = useState('');
  const [newStageDay, setNewStageDay] = useState(3);
  const [newStageColor, setNewStageColor] = useState('#8b5cf6');

  // File upload form state inside modal
  const [newFileName, setNewFileName] = useState('');
  const [newFileType, setNewFileType] = useState<'protocol' | 'extraction_sheet' | 'forest_plot' | 'manuscript_docx' | 'manuscript_pdf'>('forest_plot');
  const [modalComment, setModalComment] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Metrics
  const totalTickets = tickets.length;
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
    const matchesSpecialty = selectedSpecialty === 'all' || ticket.specialty === selectedSpecialty;
    return matchesSearch && matchesSpecialty;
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

  const handleUploadDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !newFileName.trim()) return;

    const fileExt = newFileType === 'forest_plot' ? '.png' : newFileType === 'extraction_sheet' ? '.xlsx' : newFileType === 'manuscript_docx' ? '.docx' : '.pdf';
    const finalName = newFileName.includes('.') ? newFileName : `${newFileName}${fileExt}`;

    addDeliverable(activeTicket.id, {
      name: finalName,
      type: newFileType,
      fileUrl: '#',
      fileSize: '2.5 MB',
      uploadedBy: currentUser.name,
    });

    setUploadSuccess(true);
    setNewFileName('');
    setTimeout(() => setUploadSuccess(false), 3000);

    // Refresh active ticket reference
    const updated = tickets.find((t) => t.id === activeTicket.id);
    if (updated) setActiveTicket(updated);
  };

  const handleSendModalComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !modalComment.trim()) return;

    addComment(activeTicket.id, modalComment.trim());
    setModalComment('');

    const updated = tickets.find((t) => t.id === activeTicket.id);
    if (updated) setActiveTicket(updated);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 📊 Top Metrics Bar */}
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
            Arraste ou avance os tickets entre as etapas científicas de PRISMA, extração e Forest Plots.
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

                        {/* Direct Agent Orchestrator Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOrchestratorTicket(ticket);
                          }}
                          className="w-full py-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-gradient-to-r hover:from-cyan-600 hover:to-blue-600 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm group/btn cursor-pointer"
                        >
                          <Bot className="w-3.5 h-3.5 text-cyan-400 group-hover/btn:text-white" />
                          <span>Orquestrar Agentes (IA & R)</span>
                        </button>

                        {/* Fast Column Shift Buttons */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1">
                          {stageIndex > 0 ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateTicketStage(ticket.id, stages[stageIndex - 1].id);
                              }}
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center gap-1"
                              title="Voltar etapa"
                            >
                              <ArrowLeft className="w-3 h-3" />
                              <span>Voltar</span>
                            </button>
                          ) : <div />}

                          {stageIndex < stages.length - 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateTicketStage(ticket.id, stages[stageIndex + 1].id);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold flex items-center gap-1 shadow-sm"
                              title="Avançar etapa"
                            >
                              <span>Avançar</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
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

            {/* AI Agent Orchestration Callout */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex flex-wrap items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Produção Automatizada com Agentes & R</h3>
                  <p className="text-xs text-slate-300">Execute os 6 agentes científicos, edite schemas JSON e audite scripts R com Forest Plot.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOrchestratorTicket(activeTicket);
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-md cursor-pointer transition-all"
              >
                <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
                <span>Abrir Console de Agentes</span>
              </button>
            </div>

            {/* Quick Stage Selector in Modal */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Mudar Etapa Atual no Pipeline:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {stages.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      updateTicketStage(activeTicket.id, st.id);
                      setActiveTicket({ ...activeTicket, currentStageId: st.id });
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border text-left ${
                      activeTicket.currentStageId === st.id
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Upload Deliverable File Box */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 font-heading">
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span>Anexar Entregável Científico (Disponibilizar ao Cliente)</span>
                </h3>
                {uploadSuccess && (
                  <span className="text-xs text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                    Arquivo anexado com sucesso!
                  </span>
                )}
              </div>

              <form onSubmit={handleUploadDeliverable} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    placeholder="Nome do arquivo (ex: Forest_Plot_Mortalidade_Geral)"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <select
                    value={newFileType}
                    onChange={(e) => setNewFileType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="forest_plot">Forest Plot (.PNG 300DPI)</option>
                    <option value="protocol">Protocolo PRISMA (.PDF)</option>
                    <option value="extraction_sheet">Planilha Extração (.XLSX)</option>
                    <option value="manuscript_docx">Manuscrito Final (.DOCX)</option>
                    <option value="manuscript_pdf">Relatório Completo (.PDF)</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-2"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Publicar Entregável no Portal do Cliente</span>
                  </button>
                </div>
              </form>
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

      {/* 🤖 MODAL: AGENT ORCHESTRATION CONSOLE */}
      {orchestratorTicket && (
        <AgentOrchestratorModal
          isOpen={true}
          onClose={() => setOrchestratorTicket(null)}
          ticket={orchestratorTicket}
          onUpdatePipeline={(updatedPipeline, newDeliverables) => {
            updateTicketAgentPipeline(orchestratorTicket.id, updatedPipeline);
            if (newDeliverables && newDeliverables.length > 0) {
              newDeliverables.forEach(d => {
                addDeliverable(orchestratorTicket.id, {
                  name: d.name,
                  type: d.type,
                  fileUrl: d.fileUrl,
                  fileSize: d.fileSize,
                  uploadedBy: d.uploadedBy
                });
              });
            }

            // Sync activeTicket if open
            if (activeTicket && activeTicket.id === orchestratorTicket.id) {
              setActiveTicket(prev => prev ? {
                ...prev,
                agentPipelineData: updatedPipeline,
                deliverables: newDeliverables ? [...prev.deliverables, ...newDeliverables] : prev.deliverables
              } : null);
            }
          }}
        />
      )}

    </div>
  );
}
