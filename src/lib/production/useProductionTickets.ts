'use client';

import { useEffect, useState } from 'react';
import type { Ticket } from '@/types';
import { createBrowserSupabase, isSupabaseConfigured } from '@/lib/supabase';

const stageMap: Record<string, string> = {
  pico_search: 'triagem_pico', harvest_dedup: 'protocolo_busca', screening: 'extracao_dados',
  extraction_rob: 'extracao_dados', statistical: 'estatistica_forest', manuscript: 'redacao_revisao',
};

export function useProductionTickets(options: { clientSafeProgress?: boolean } = {}) {
  const clientSafeProgress = options.clientSafeProgress === true;
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured());
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured()) { setLoading(false); return; }
    const supabase = createBrowserSupabase();
    let active = true;
    supabase.from('tickets').select(`
      *,
      deliverables(*),
      ticket_comments(*),
      ticket_timeline(*)
    `).order('created_at', { ascending: false }).then(({ data, error: queryError }) => {
      if (!active) return;
      if (queryError) { setError(queryError.message); setLoading(false); return; }
      setTickets((data || []).map((row) => mapTicket(row, clientSafeProgress))); setLoading(false);
    });
    return () => { active = false; };
  }, [clientSafeProgress]);
  return { tickets, loading, error, configured: isSupabaseConfigured() };
}

function mapTicket(row: any, clientSafeProgress: boolean): Ticket {
  const delivered = row.work_status === 'delivered';
  const visualStage = clientSafeProgress ? row.approved_stage_key : row.current_stage_key;
  return {
    id: row.id, orderNumber: row.order_number, clientId: row.client_id || '', clientName: row.client_name,
    clientEmail: row.client_email, clientCrm: row.client_crm || undefined, clientPhone: row.client_phone || undefined,
    specialty: row.specialty, topicTitle: row.topic_title,
    pico: { population: row.pico_population, intervention: row.pico_intervention, comparison: row.pico_comparison, outcome: row.pico_outcome, additionalNotes: row.pico_notes || undefined },
    targetJournal: row.target_journal || undefined, desiredLanguage: row.desired_language || 'pt-BR', price: Number(row.price),
    paymentStatus: row.payment_status, paymentMethod: row.payment_method || 'pix', installments: row.installments || 1,
    currentStageId: delivered ? 'entregue' : stageMap[visualStage] || 'triagem_pico',
    assignedStaff: row.assigned_staff_id ? { id: row.assigned_staff_id, name: row.assigned_staff_name || 'Funcionário atribuído', role: 'staff' } : undefined,
    createdAt: row.created_at, paidAt: row.paid_at || undefined, slaDeadline: row.sla_deadline || row.created_at,
    priority: row.priority, tags: row.tags || [], workStatus: row.work_status, currentStageKey: row.current_stage_key || undefined, approvedStageKey: row.approved_stage_key || undefined,
    assignedAt: row.assigned_at || undefined, deliveredAt: row.delivered_at || undefined,
    deliverables: (row.deliverables || []).map((item: any) => ({ id: item.id, name: item.name, type: item.type, fileUrl: item.file_url, fileSize: item.file_size, uploadedAt: item.created_at, uploadedBy: item.uploaded_by })),
    comments: (row.ticket_comments || []).map((item: any) => ({ id: item.id, authorName: item.author_name, authorRole: item.author_role, content: item.content, createdAt: item.created_at, isInternalOnly: item.is_internal_only })),
    timeline: (row.ticket_timeline || []).map((item: any) => ({ id: item.id, title: item.title, description: item.description, stageId: item.stage_id, timestamp: item.created_at, author: item.author })),
  };
}
