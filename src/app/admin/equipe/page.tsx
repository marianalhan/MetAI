import { CloudOff, KeyRound, ShieldAlert, ShieldCheck } from 'lucide-react';
import { HIGH_RISK_PERMISSIONS, type AdminRole, getRolePermissions } from '@/lib/admin/access-control';

const roleLabels: Record<AdminRole, string> = {
  founder: 'Sócio',
  scientific_operator: 'Operação científica',
  scientific_reviewer: 'Revisão científica',
  commercial_operator: 'Comercial',
  finance_operator: 'Financeiro',
  marketing_operator: 'Marketing',
  support_operator: 'Suporte',
  auditor: 'Auditoria',
};

const domainLabels: Record<string, string> = {
  overview: 'Visão geral',
  roadmap: 'Roadmap',
  scientific_operations: 'Operação',
  leads_customers: 'Leads',
  finance: 'Financeiro',
  team_access: 'Equipe',
  audit: 'Auditoria',
  settings: 'Configurações',
};

const actionLabels: Record<string, string> = {
  view: 'ver',
  draft: 'rascunhar',
  review: 'revisar',
  approve: 'aprovar',
  sync: 'sincronizar',
  manage: 'gerenciar',
  export: 'exportar',
};

const visibleRoles: AdminRole[] = [
  'founder',
  'scientific_operator',
  'scientific_reviewer',
  'commercial_operator',
  'finance_operator',
  'auditor',
];

const syncContracts = [
  ['GitHub', 'read', 'Roadmap técnico em consulta; conclusão deriva de merge e checks.'],
  ['Supabase', 'write', 'Read models internos aguardam schema, RLS e reconciliação aprovados.'],
  ['MCP científico', 'read', 'Operação científica permanece somente consulta até conexão autorizada.'],
];

export default function AdminEquipePage() {
  return (
    <div className="space-y-6">
      <section className="border-b border-slate-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sky-700">Governança</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Equipe e acessos</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Contrato inicial de autenticação, papéis granulares e sincronizações. Ainda não cria usuários, policies, migrations ou integrações reais.
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-3" aria-label="Estado do gate de acesso">
        <div className="border border-slate-200 bg-white p-5">
          <ShieldCheck className="h-5 w-5 text-sky-700" aria-hidden="true" />
          <h2 className="mt-4 text-base font-semibold text-slate-950">Papéis granulares</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">A matriz separa fundadores, ciência, comercial, financeiro, suporte e auditoria por domínio e ação.</p>
        </div>
        <div className="border border-slate-200 bg-white p-5">
          <ShieldAlert className="h-5 w-5 text-amber-700" aria-hidden="true" />
          <h2 className="mt-4 text-base font-semibold text-slate-950">Gates de alto risco</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Aprovação científica, financeiro, configurações, acessos, exportação e sync técnico exigem confirmação de Leo.</p>
        </div>
        <div className="border border-slate-200 bg-white p-5">
          <CloudOff className="h-5 w-5 text-slate-500" aria-hidden="true" />
          <h2 className="mt-4 text-base font-semibold text-slate-950">Sem conexão real</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Os contratos bloqueiam integração até aprovação explícita, idempotência e RLS quando houver dados de cliente.</p>
        </div>
      </section>

      <section className="border border-slate-200 bg-white p-5 sm:p-6" aria-labelledby="roles-title">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">Matriz</p>
            <h2 id="roles-title" className="mt-1 text-lg font-semibold text-slate-950">Papéis e permissões previstas</h2>
          </div>
          <KeyRound className="hidden h-5 w-5 text-slate-400 sm:block" aria-hidden="true" />
        </div>
        <div className="mt-5 grid gap-3 lg:grid-cols-2">
          {visibleRoles.map((role) => (
            <div key={role} className="border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-950">{roleLabels[role]}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {summarizeRole(role)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="border border-slate-200 bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">Alto risco</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-950">Ações exclusivas de Leo</h2>
          <ul className="mt-4 space-y-3">
            {HIGH_RISK_PERMISSIONS.map((permission) => (
              <li key={`${permission.domain}:${permission.action}`} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 text-sm last:border-b-0 last:pb-0">
                <span className="text-slate-700">{domainLabels[permission.domain]}</span>
                <span className="font-medium text-slate-950">{actionLabels[permission.action]}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-slate-200 bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">Sincronização</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-950">Contratos antes de integração</h2>
          <div className="mt-4 space-y-4">
            {syncContracts.map(([source, direction, description]) => (
              <div key={source} className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-slate-950">{source}</h3>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">{direction}</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function summarizeRole(role: AdminRole): string {
  const permissions = getRolePermissions(role);
  const grouped = permissions.reduce<Record<string, string[]>>((acc, permission) => {
    acc[permission.domain] = [...(acc[permission.domain] ?? []), actionLabels[permission.action]];
    return acc;
  }, {});

  return Object.entries(grouped)
    .map(([domain, actions]) => `${domainLabels[domain]}: ${actions.join(', ')}`)
    .join('; ');
}
