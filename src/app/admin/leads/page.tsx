import { CircleAlert, Users } from 'lucide-react';
import { readAdminLeads } from '@/lib/admin/leads-reader';
import type { AdminLeadsReadModel, LeadStage } from '@/lib/admin/leads-read-model';

const stageLabels: Record<LeadStage, string> = { new: 'Novo', contacted: 'Contatado', qualified: 'Qualificado', proposal: 'Proposta', won: 'Ganho', lost: 'Perdido' };

export default async function AdminLeadsPage() {
  const readModel = await readAdminLeads();
  return (
    <div className="space-y-6">
      <section className="border-b border-slate-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sky-700">Comercial</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Leads e clientes</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Interesses anteriores ao checkout, com consentimento de WhatsApp visível e sem automações de contato.</p>
      </section>
      <LeadsContent readModel={readModel} />
    </div>
  );
}

function LeadsContent({ readModel }: { readModel: AdminLeadsReadModel }) {
  if (readModel.state === 'denied' || readModel.state === 'offline') {
    return <section className="border border-slate-200 bg-white p-6" aria-live="polite"><CircleAlert className="h-6 w-6 text-sky-700" aria-hidden="true" /><h2 className="mt-4 text-xl font-semibold text-slate-950">{readModel.state === 'denied' ? 'Permissão comercial necessária' : 'Leads temporariamente indisponíveis'}</h2><p className="mt-2 text-sm text-slate-600">{readModel.state === 'denied' ? 'A leitura exige um papel comercial, marketing, suporte, auditor ou Leo com membership ativa.' : 'A fonte não pôde ser validada. Nenhum contato parcial foi exibido.'}</p></section>;
  }
  return <>
    <section className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label="Funil de leads">
      {(Object.keys(stageLabels) as LeadStage[]).map((stage) => <div key={stage} className="border border-slate-200 bg-white p-4"><p className="text-xl font-semibold text-slate-950">{readModel.counts[stage]}</p><p className="mt-1 text-xs text-slate-500">{stageLabels[stage]}</p></div>)}
    </section>
    {readModel.state === 'empty' ? <section className="border border-slate-200 bg-white p-6"><Users className="h-6 w-6 text-sky-700" aria-hidden="true" /><h2 className="mt-4 text-xl font-semibold text-slate-950">Nenhum lead cadastrado</h2><p className="mt-2 text-sm text-slate-600">O contrato está ativo, mas a fonte ainda não contém interesses anteriores ao checkout.</p></section> :
      <section aria-labelledby="lead-list-title"><div className="mb-4 flex items-center justify-between gap-4"><h2 id="lead-list-title" className="text-lg font-semibold text-slate-950">Contatos</h2><span className="text-xs text-slate-500">{readModel.leads.length} registro(s)</span></div><div className="divide-y divide-slate-200 border border-slate-200 bg-white">{readModel.leads.map((lead) => <article key={lead.id} className="grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"><div><p className="font-semibold text-slate-950">{lead.fullName}</p><p className="mt-1 text-xs text-slate-500">{lead.specialty ?? 'Especialidade não informada'}</p></div><div className="text-sm text-slate-700"><p>{lead.email ?? 'Email não informado'}</p><p className="mt-1">{lead.phone ?? 'Telefone não informado'}</p></div><div className="lg:text-right"><p className="text-sm font-medium text-slate-950">{stageLabels[lead.stage]}</p><p className="mt-1 text-xs text-slate-500">WhatsApp: {consentLabel(lead.whatsappConsent)}</p></div></article>)}</div></section>}
  </>;
}

function consentLabel(state: 'unknown' | 'granted' | 'revoked'): string {
  return { unknown: 'não registrado', granted: 'consentido', revoked: 'revogado' }[state];
}
