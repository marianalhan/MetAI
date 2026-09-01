import { CloudOff, KeyRound, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { ADMIN_ROLES, HIGH_RISK_PERMISSIONS, type AdminRole, getRolePermissions } from '@/lib/admin/access-control';
import { readAdminTeam } from '@/lib/admin/governance-reader';
import type { AdminTeamReadModel } from '@/lib/admin/governance-read-model';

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

const visibleRoles: readonly AdminRole[] = ADMIN_ROLES;

const syncContracts = [
  ['GitHub', 'read', 'Roadmap técnico em consulta; conclusão deriva de merge e checks.'],
  ['Supabase', 'write', 'Read models internos aguardam schema, RLS e reconciliação aprovados.'],
  ['MCP científico', 'read', 'Operação científica permanece somente consulta até conexão autorizada.'],
];

export default async function AdminEquipePage() {
  const team = await readAdminTeam();

  return (
    <div className="space-y-6">
      <section className="border-b border-slate-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sky-700">Governança</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Equipe e acessos</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Identidades, memberships e papéis em consulta somente. Concessão, revogação e alterações continuam exclusivas de Leo fora deste painel.
        </p>
      </section>

      <TeamReadSection readModel={team} />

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

function TeamReadSection({ readModel }: { readModel: AdminTeamReadModel }) {
  if (readModel.state === 'denied' || readModel.state === 'offline') {
    return (
      <section className="border border-slate-200 bg-white p-6" aria-live="polite">
        <Users className="h-6 w-6 text-sky-700" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-semibold text-slate-950">
          {readModel.state === 'denied' ? 'Permissão de governança necessária' : 'Equipe temporariamente indisponível'}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {readModel.state === 'denied'
            ? 'A listagem completa exige Leo com founder ativo ou uma membership ativa de auditor.'
            : 'A fonte administrativa não pôde ser validada. Nenhum registro parcial foi exibido.'}
        </p>
      </section>
    );
  }
  if (readModel.state === 'empty') {
    return (
      <section className="border border-slate-200 bg-white p-6" aria-live="polite">
        <Users className="h-6 w-6 text-sky-700" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-semibold text-slate-950">Nenhuma identidade administrativa</h2>
        <p className="mt-2 text-sm text-slate-600">O contrato de leitura está ativo, mas não retornou pessoas.</p>
      </section>
    );
  }

  return (
    <section className="border border-slate-200 bg-white" aria-labelledby="team-members-title">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 p-5 sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">Leitura ativa</p>
          <h2 id="team-members-title" className="mt-1 text-lg font-semibold text-slate-950">Pessoas e memberships</h2>
        </div>
        <span className="text-xs text-slate-500">{readModel.members.length} pessoa(s)</span>
      </div>
      <div className="divide-y divide-slate-200">
        {readModel.members.map((member) => (
          <article key={member.userId} className="grid gap-4 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] lg:items-center">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-950">{member.displayName}</p>
              <p className="mt-1 truncate text-xs text-slate-500">{member.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Papéis</p>
              <p className="mt-1 text-sm text-slate-700">
                {member.membership?.roles.map((role) => roleLabels[role]).join(' · ') || 'Nenhum papel atribuído'}
              </p>
            </div>
            <div className="lg:text-right">
              <p className="text-xs font-semibold text-slate-700">
                {member.membership ? membershipStateLabel(member.membership.state) : 'Sem membership'}
              </p>
              <p className="mt-1 text-xs text-slate-500">{registrationStateLabel(member.registrationState)}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function membershipStateLabel(state: 'invited' | 'active' | 'suspended' | 'revoked'): string {
  return { invited: 'Convidado', active: 'Ativo', suspended: 'Suspenso', revoked: 'Revogado' }[state];
}

function registrationStateLabel(state: 'pending' | 'verified' | 'rejected'): string {
  return { pending: 'Identidade pendente', verified: 'Identidade verificada', rejected: 'Identidade rejeitada' }[state];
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
