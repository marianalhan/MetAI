import { FileSearch } from 'lucide-react';
import { readAdminAudit } from '@/lib/admin/governance-reader';
import type { AdminAuditReadModel } from '@/lib/admin/governance-read-model';

const kindLabels: Record<string, string> = {
  membership_granted: 'Acesso concedido',
  membership_revoked: 'Acesso revogado',
  permission_denied: 'Permissão negada',
  sync_conflict: 'Conflito de sincronização',
  sync_completed: 'Sincronização concluída',
};

export default async function AdminAuditoriaPage() {
  const readModel = await readAdminAudit();

  return (
    <div className="space-y-6">
      <section className="border-b border-slate-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sky-700">Governança</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Auditoria</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Os 100 eventos administrativos mais recentes, em consulta somente e sem conversas ou credenciais.
        </p>
      </section>

      <AuditContent readModel={readModel} />
    </div>
  );
}

function AuditContent({ readModel }: { readModel: AdminAuditReadModel }) {
  if (readModel.state === 'denied' || readModel.state === 'offline') {
    return (
      <GovernanceState
        title={readModel.state === 'denied' ? 'Permissão de auditoria necessária' : 'Auditoria temporariamente indisponível'}
        description={readModel.state === 'denied'
          ? 'A leitura exige Leo com founder ativo ou uma membership ativa de auditor.'
          : 'A fonte de governança não pôde ser validada. Nenhum evento parcial foi exibido.'}
      />
    );
  }
  if (readModel.state === 'empty') {
    return <GovernanceState title="Nenhum evento persistido" description="O contrato de leitura está ativo, mas a auditoria persistente ainda não recebeu eventos." />;
  }

  return (
    <section aria-labelledby="audit-events-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="audit-events-title" className="text-lg font-semibold text-slate-950">Eventos recentes</h2>
        <span className="text-xs text-slate-500">{readModel.events.length} registro(s)</span>
      </div>
      <div className="divide-y divide-slate-200 border border-slate-200 bg-white">
        {readModel.events.map((event) => (
          <article key={event.id} className="grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <p className="text-sm font-semibold text-slate-950">{kindLabels[event.kind] ?? event.kind}</p>
              <p className="mt-1 break-all text-sm text-slate-600">Alvo: {event.targetId}</p>
              {Object.keys(event.metadata).length > 0 ? (
                <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                  {Object.entries(event.metadata).map(([key, value]) => (
                    <div key={key} className="min-w-0 text-xs">
                      <dt className="font-medium text-slate-500">{key}</dt>
                      <dd className="mt-0.5 break-all text-slate-700">{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
            <div className="text-left text-xs text-slate-500 lg:text-right">
              <p>{formatDate(event.occurredAt)}</p>
              <p className="mt-1 break-all font-mono">{event.requestId}</p>
              <p className="mt-1 break-all">Ator: {event.actorId ?? 'sistema'}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function GovernanceState({ title, description }: { title: string; description: string }) {
  return (
    <section className="border border-slate-200 bg-white p-6" aria-live="polite">
      <FileSearch className="h-6 w-6 text-sky-700" aria-hidden="true" />
      <h2 className="mt-4 text-xl font-semibold text-slate-950">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{description}</p>
    </section>
  );
}

function formatDate(value: string): string {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed)
    ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(parsed)
    : 'Data indisponível';
}
