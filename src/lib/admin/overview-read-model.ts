import type { AdminFinanceReadModel } from './finance-read-model';
import type { AdminLeadsReadModel } from './leads-read-model';
import type { ScientificOperationsReadModel } from './scientific-operations-read-model';

export type OverviewDomainState = 'ready' | 'empty' | 'restricted' | 'offline' | 'planned';
export interface AdminOverviewDomain {
  key: 'leads' | 'scientific_operations' | 'finance' | 'roadmap';
  href: string;
  label: string;
  title: string;
  description: string;
  state: OverviewDomainState;
  detail: string;
  count: number | null;
}

export interface AdminOverviewReadModel {
  schemaVersion: '1.0.0';
  generatedAt: string;
  source: 'supabase';
  domains: AdminOverviewDomain[];
}

export function buildAdminOverviewReadModel(input: {
  generatedAt: string;
  leads: AdminLeadsReadModel;
  scientific: ScientificOperationsReadModel;
  finance: AdminFinanceReadModel;
}): AdminOverviewReadModel {
  return {
    schemaVersion: '1.0.0',
    generatedAt: input.generatedAt,
    source: 'supabase',
    domains: [
      domainFromState('leads', '/admin/leads', 'Comercial', 'Leads e oportunidades', 'Interesses anteriores ao checkout e consentimento de contato.', input.leads, 'leads'),
      domainFromState('scientific_operations', '/admin/kanban', 'Operação científica', 'Pedidos em produção', 'Pedidos, etapas científicas, revisão humana e entregáveis.', input.scientific, 'tickets'),
      domainFromState('finance', '/admin/financeiro', 'Comercial', 'Financeiro', 'Valores e estados de pagamento em consulta somente.', input.finance, 'records'),
      { key: 'roadmap', href: '/admin/roadmap', label: 'Produto e desenvolvimento', title: 'Roadmap interativo', description: 'Trabalho técnico e não técnico mantido no MetaAI.', state: 'planned', detail: 'Fonte externa ainda não conectada', count: null },
    ],
  };
}

function domainFromState<T extends { state: 'ready' | 'empty' | 'denied' | 'offline'; [key: string]: unknown }>(
  key: AdminOverviewDomain['key'], href: string, label: string, title: string, description: string, source: T, countKey: string,
): AdminOverviewDomain {
  if (source.state === 'denied') return { key, href, label, title, description, state: 'restricted', detail: 'Restrito ao papel da sessão', count: null };
  if (source.state === 'offline') return { key, href, label, title, description, state: 'offline', detail: 'Fonte temporariamente indisponível', count: null };
  const count = Array.isArray(source[countKey]) ? source[countKey].length : 0;
  return { key, href, label, title, description, state: source.state, detail: source.state === 'empty' ? 'Fonte autorizada sem registros' : `${count} registro(s) disponível(is)`, count };
}
