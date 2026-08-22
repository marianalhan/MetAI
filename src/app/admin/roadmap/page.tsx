'use client';

import { useState } from 'react';
import { CloudOff, GitBranch, ListTodo, RefreshCw } from 'lucide-react';

type RoadmapMode = 'technical' | 'internal';

const modeCopy: Record<RoadmapMode, { label: string; title: string; description: string; source: string }> = {
  technical: {
    label: 'Técnico',
    title: 'Tarefas técnicas vêm do GitHub',
    description: 'Issues, PRs, checks e merges serão agregados aqui. O painel não poderá marcar uma tarefa técnica como concluída manualmente.',
    source: 'Fonte: GitHub Issues e PRs',
  },
  internal: {
    label: 'Não técnico',
    title: 'Trabalho interno vive no MetaAI',
    description: 'Marketing, branding, decisões e outras tarefas sem Issue podem ter workflow próprio, evidência e auditoria no Supabase.',
    source: 'Fonte: MetaAI/Supabase',
  },
};

export default function RoadmapPage() {
  const [mode, setMode] = useState<RoadmapMode>('technical');
  const copy = modeCopy[mode];

  return (
    <div className="space-y-6">
      <section className="border-b border-slate-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sky-700">Produto e desenvolvimento</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Roadmap</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Uma fila para decisões e prioridades, com a fonte de verdade visível em cada tarefa.</p>
      </section>

      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1" role="tablist" aria-label="Tipo de trabalho">
        {(['technical', 'internal'] as RoadmapMode[]).map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={mode === item}
            onClick={() => setMode(item)}
            className={`min-h-10 rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${mode === item ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            {modeCopy[item].label}
          </button>
        ))}
      </div>

      <section className="border border-slate-200 bg-white p-6" aria-live="polite">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-4">
            {mode === 'technical' ? <GitBranch className="mt-1 h-6 w-6 shrink-0 text-sky-700" aria-hidden="true" /> : <ListTodo className="mt-1 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />}
            <div>
              <h2 className="text-xl font-semibold text-slate-950">{copy.title}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{copy.description}</p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">{copy.source}</p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
            <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
            Sem sincronização
          </span>
        </div>

        <div className="mt-8 border-t border-dashed border-slate-200 pt-6">
          <RefreshCw className="h-5 w-5 text-slate-400" aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold text-slate-950">A fonte ainda não foi conectada</h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Nenhuma tarefa foi importada ou gerada. Este estado é intencional até a sincronização idempotente e os contratos de permissão estarem prontos.</p>
        </div>
      </section>
    </div>
  );
}
