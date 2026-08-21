'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useApp } from '@/lib/store';
import SlaCountdown from '@/components/SlaCountdown';
import { useProductionTickets } from '@/lib/production/useProductionTickets';
import { 
  ArrowLeft, 
  Clock, 
  FileSpreadsheet, 
  FileText, 
  Download, 
  CheckCircle2, 
  Send, 
  User, 
  Shield, 
  BarChart3, 
  BookOpen, 
  Layers, 
  AlertCircle,
  ExternalLink,
  Sparkles,
  Paperclip
} from 'lucide-react';

export default function TicketDetailPage() {
  const params = useParams();
  const ticketId = params.id as string;
  const { tickets: demoTickets, stages, addComment, currentUser } = useApp();
  const production = useProductionTickets({ clientSafeProgress: true });
  const tickets = production.configured ? production.tickets : process.env.NODE_ENV === 'development' ? demoTickets : [];

  const [commentInput, setCommentInput] = useState('');
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const ticket = tickets.find((t) => t.id === ticketId);

  if (!ticket) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Ticket não encontrado</h1>
        <Link href="/meus-pedidos" className="text-blue-600 font-semibold hover:underline">
          Voltar para meus pedidos
        </Link>
      </div>
    );
  }

  const currentStageIndex = stages.findIndex((s) => s.id === ticket.currentStageId);
  const isDelivered = ticket.currentStageId === 'entregue';

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    addComment(ticket.id, commentInput.trim());
    setCommentInput('');
  };

  const handleDownload = (filename: string) => {
    setDownloadNotice(`Download iniciado: ${filename}`);
    setTimeout(() => setDownloadNotice(null), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Toast notice for downloads */}
      {downloadNotice && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-fade-in text-xs font-semibold">
          <Download className="w-4 h-4 text-emerald-400" />
          <span>{downloadNotice}</span>
        </div>
      )}

      {/* Top Bar with Back Link & Ticket ID */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Link
            href="/meus-pedidos"
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
            title="Voltar"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-md bg-slate-900 text-white">
                {ticket.orderNumber}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                {ticket.specialty}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold font-heading text-slate-900 mt-1">
              {ticket.topicTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <SlaCountdown deadline={ticket.slaDeadline} isCompleted={isDelivered} />
          <Link
            href="/admin/kanban"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-300"
          >
            <Shield className="w-3.5 h-3.5 text-blue-600" />
            <span>Ver no Kanban da Equipe</span>
          </Link>
        </div>
      </div>

      {/* 🚀 7-Day Interactive Progress Pipeline Tracker */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900 font-heading">
              Linha de Produção dos 7 Dias (SLA Científico)
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Prazo Limite: {new Date(ticket.slaDeadline).toLocaleDateString('pt-BR')} às {new Date(ticket.slaDeadline).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {stages.map((stage, idx) => {
            const isCompleted = idx < currentStageIndex || isDelivered;
            const isCurrent = idx === currentStageIndex && !isDelivered;

            return (
              <div
                key={stage.id}
                className={`p-4 rounded-2xl border transition-all space-y-2 ${
                  isCurrent
                    ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/20 shadow-sm'
                    : isCompleted
                    ? 'border-emerald-200 bg-emerald-50/40 text-slate-700'
                    : 'border-slate-200 bg-slate-50/50 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center font-mono ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                      ? 'bg-blue-600 text-white animate-pulse'
                      : 'bg-slate-200 text-slate-500'
                  }`}>
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : `D${stage.dayEstimated}`}
                  </span>
                  
                  {isCurrent && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded">
                      Em Andamento
                    </span>
                  )}
                  {isCompleted && (
                    <span className="text-[10px] font-semibold text-emerald-700">
                      Concluído
                    </span>
                  )}
                </div>

                <div>
                  <h3 className={`text-xs font-bold leading-tight ${isCurrent ? 'text-blue-950' : 'text-slate-900'}`}>
                    {stage.name}
                  </h3>
                  <p className="text-[10px] text-slate-500 line-clamp-2 mt-1 leading-snug">
                    {stage.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column (7 Cols): Deliverables & PICO Scope */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* 📥 Deliverables & Downloads Section */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                <h2 className="text-base font-bold text-slate-900 font-heading">
                  Arquivos & Entregáveis Disponíveis
                </h2>
              </div>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold font-mono">
                {ticket.deliverables.length} arquivos
              </span>
            </div>

            {ticket.deliverables.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 rounded-2xl border border-slate-200 p-6 space-y-2">
                <Clock className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-600 font-medium">
                  Os arquivos estão sendo gerados pelos pesquisadores e aparecerão aqui conforme as etapas avançam.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {ticket.deliverables.map((del) => (
                  <div
                    key={del.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 transition-all gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0">
                        {del.type === 'forest_plot' ? (
                          <BarChart3 className="w-5 h-5" />
                        ) : (
                          <FileText className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 line-clamp-1 font-mono">
                          {del.name}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                          <span>{del.fileSize}</span>
                          <span>•</span>
                          <span>Enviado por {del.uploadedBy}</span>
                          <span>•</span>
                          <span>{new Date(del.uploadedAt).toLocaleDateString('pt-BR')}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDownload(del.name)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold shadow-sm transition-all self-end sm:self-auto"
                    >
                      <Download className="w-3.5 h-3.5 text-blue-600" />
                      <span>Baixar</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 🔬 PICO Scope Details Box */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 font-heading flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <span>Escopo Metodológico PICO Contratado</span>
            </h2>

            <div className="grid grid-cols-1 gap-3 text-xs">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wider mb-1">
                  População (P)
                </span>
                <p className="text-slate-700">{ticket.pico.population}</p>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wider mb-1">
                  Intervenção (I)
                </span>
                <p className="text-slate-700">{ticket.pico.intervention}</p>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wider mb-1">
                  Comparador (C)
                </span>
                <p className="text-slate-700">{ticket.pico.comparison}</p>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wider mb-1">
                  Desfecho (O)
                </span>
                <p className="text-slate-700">{ticket.pico.outcome}</p>
              </div>

              {ticket.targetJournal && (
                <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200 text-blue-950">
                  <span className="font-bold block text-[11px] uppercase tracking-wider mb-0.5">
                    Revista Alvo Prevista
                  </span>
                  <p>{ticket.targetJournal}</p>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Column (5 Cols): Live Messaging & Activity History */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Chat with Scientific Team */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 flex flex-col h-[560px]">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-heading">
                  Canal Direto com o Bioestatístico
                </h3>
                <p className="text-[11px] text-slate-500">
                  Tire dúvidas sobre subgrupos, critérios de inclusão e gráficos
                </p>
              </div>
            </div>

            {/* Comments Stream */}
            <div className="flex-grow overflow-y-auto space-y-3 pr-1 text-xs">
              {ticket.comments.length === 0 ? (
                <p className="text-center text-slate-400 py-12">
                  Nenhuma mensagem enviada ainda. Inicie a conversa abaixo!
                </p>
              ) : (
                ticket.comments.map((com) => {
                  const isStaff = com.authorRole === 'staff' || com.authorRole === 'admin';
                  return (
                    <div
                      key={com.id}
                      className={`p-3.5 rounded-2xl space-y-1.5 ${
                        isStaff
                          ? 'bg-blue-50/80 border border-blue-200 text-blue-950 ml-2'
                          : 'bg-slate-100 border border-slate-200 text-slate-900 mr-2'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold flex items-center gap-1">
                          {isStaff ? <Shield className="w-3 h-3 text-blue-600" /> : <User className="w-3 h-3 text-slate-600" />}
                          {com.authorName}
                        </span>
                        <span className="text-slate-500">
                          {new Date(com.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed">{com.content}</p>
                    </div>
                  );
                })
              )}
            </div>

            {/* Message Input */}
            <form onSubmit={handleSendComment} className="pt-2 border-t border-slate-100 flex gap-2">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Enviar mensagem para a equipe..."
                className="flex-grow px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-sm flex-shrink-0"
                title="Enviar"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Timeline Milestones */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 font-heading border-b border-slate-100 pb-2">
              Histórico de Marcos Concluídos
            </h3>
            <div className="space-y-3 text-xs">
              {ticket.timeline.map((evt) => (
                <div key={evt.id} className="flex items-start gap-2.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-bold text-slate-800">{evt.title}</p>
                    <p className="text-slate-500 text-[11px]">{evt.description}</p>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      {new Date(evt.timestamp).toLocaleString('pt-BR')} • por {evt.author}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
