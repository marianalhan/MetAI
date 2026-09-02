import Link from 'next/link';
import { ArrowRight, BarChart3, GitPullRequest, MessageSquareText, WalletCards } from 'lucide-react';
import { readAdminOverview } from '@/lib/admin/overview-reader';
import type { AdminOverviewDomain } from '@/lib/admin/overview-read-model';

const icons = { leads: MessageSquareText, scientific_operations: BarChart3, finance: WalletCards, roadmap: GitPullRequest };

export default async function AdminOverviewPage() {
  const readModel = await readAdminOverview();
  return (
    <div className="space-y-8">
      <section className="border-b border-slate-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sky-700">Visão geral</p>
        <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">O que precisa de atenção?</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Um ponto de entrada para acompanhar o negócio, a produção científica e a evolução do produto sem misturar suas fontes de verdade.
            </p>
          </div>
          <p className="text-xs text-slate-500">Atualizado em {formatDate(readModel.generatedAt)}</p>
        </div>
      </section>

      <section aria-labelledby="domains-title">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Domínios</p>
            <h2 id="domains-title" className="mt-1 text-xl font-semibold text-slate-950">Três vistas, três fontes de verdade</h2>
          </div>
          <BarChart3 className="hidden h-5 w-5 text-slate-400 sm:block" aria-hidden="true" />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {readModel.domains.map((domain) => <OverviewDomain key={domain.key} domain={domain} />)}
        </div>
      </section>
    </div>
  );
}

function OverviewDomain({ domain }: { domain: AdminOverviewDomain }) {
  const Icon = icons[domain.key];
  return (
            <Link
              href={domain.href}
              className="group border border-slate-200 bg-white p-5 transition-colors hover:border-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                  <Icon className="h-4 w-4 text-sky-700" aria-hidden="true" />
                  {domain.label}
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
              <h3 className="mt-6 text-lg font-semibold text-slate-950">{domain.title}</h3>
              <p className="mt-2 min-h-14 text-sm leading-6 text-slate-600">{domain.description}</p>
              <p className={`mt-5 text-xs font-medium ${domain.state === 'offline' ? 'text-rose-700' : domain.state === 'restricted' ? 'text-slate-500' : domain.state === 'planned' ? 'text-amber-700' : 'text-emerald-700'}`}>{domain.detail}</p>
            </Link>
  );
}

function formatDate(value: string): string {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(parsed) : 'indisponível';
}
