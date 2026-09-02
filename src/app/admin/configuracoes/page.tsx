import { CircleAlert, Settings2 } from 'lucide-react';
import { buildAdminSettingsReadModel, type AdminSettingRecord, type AdminSettingState } from '@/lib/admin/settings-read-model';

const stateLabels: Record<AdminSettingState, string> = { active: 'Ativo', restricted: 'Restrito', disconnected: 'Desconectado', pending_review: 'Em revisão' };

export default function AdminConfiguracoesPage() {
  const readModel = buildAdminSettingsReadModel(new Date().toISOString());
  return (
    <div className="space-y-6">
      <section className="border-b border-slate-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sky-700">Governança</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Configurações</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Estado dos contratos operacionais. Esta tela não contém segredos nem controles de alteração.</p>
      </section>
      <section aria-labelledby="settings-title">
        <div className="mb-4 flex items-center justify-between gap-4"><h2 id="settings-title" className="text-lg font-semibold text-slate-950">Contratos ativos</h2><Settings2 className="h-5 w-5 text-sky-700" aria-hidden="true" /></div>
        <div className="divide-y divide-slate-200 border border-slate-200 bg-white">{readModel.settings.map((setting) => <SettingRow key={setting.key} setting={setting} />)}</div>
      </section>
    </div>
  );
}

function SettingRow({ setting }: { setting: AdminSettingRecord }) {
  return <article className="grid gap-3 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div><h3 className="text-sm font-semibold text-slate-950">{setting.label}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{setting.description}</p></div><div className="flex items-center gap-2 text-xs font-medium text-slate-600"><CircleAlert className="h-4 w-4 text-slate-400" aria-hidden="true" />{stateLabels[setting.state]}</div></article>;
}
