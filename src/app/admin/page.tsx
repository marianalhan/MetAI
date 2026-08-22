import Link from 'next/link';
import { ArrowRight, BarChart3, FlaskConical, GitPullRequest, MessageSquareText } from 'lucide-react';

const overviewSections = [
  {
    href: '/admin/leads',
    icon: MessageSquareText,
    label: 'Comercial',
    title: 'Leads e oportunidades',
    description: 'O funil começa no interesse do cliente e segue para contato, orçamento e fechamento pelo WhatsApp.',
    status: 'Base planejada',
  },
  {
    href: '/admin/kanban',
    icon: FlaskConical,
    label: 'Operação científica',
    title: 'Pedidos em produção',
    description: 'Consulta dos pedidos, das seis etapas científicas, da revisão humana e do acompanhamento editorial.',
    status: 'Consulta somente',
  },
  {
    href: '/admin/roadmap',
    icon: GitPullRequest,
    label: 'Produto e desenvolvimento',
    title: 'Roadmap interativo',
    description: 'Tarefas técnicas agregadas do GitHub e trabalho não técnico mantido no MetaAI.',
    status: 'Fundação em construção',
  },
];

export default function AdminOverviewPage() {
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
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
            Sincronizações reais ainda não conectadas
          </div>
        </div>
      </section>

      <section aria-labelledby="targets-title" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <h2 id="targets-title" className="sr-only">Metas operacionais iniciais</h2>
        {[
          ['30', 'leads por mês'],
          ['10', 'orçamentos por mês'],
          ['5', 'vendas por mês'],
          ['2', 'pedidos simultâneos'],
        ].map(([value, label]) => (
          <div key={label} className="border border-slate-200 bg-white p-5">
            <p className="text-2xl font-semibold text-slate-950">{value}</p>
            <p className="mt-1 text-sm text-slate-500">{label}</p>
          </div>
        ))}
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
          {overviewSections.map(({ href, icon: Icon, label, title, description, status }) => (
            <Link
              key={href}
              href={href}
              className="group border border-slate-200 bg-white p-5 transition-colors hover:border-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                  <Icon className="h-4 w-4 text-sky-700" aria-hidden="true" />
                  {label}
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
              <h3 className="mt-6 text-lg font-semibold text-slate-950">{title}</h3>
              <p className="mt-2 min-h-14 text-sm leading-6 text-slate-600">{description}</p>
              <p className="mt-5 text-xs font-medium text-amber-700">{status}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border border-slate-200 bg-white p-5 sm:p-6" aria-labelledby="attention-title">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">Próximo gate</p>
        <h2 id="attention-title" className="mt-1 text-lg font-semibold text-slate-950">Conectar fontes reais com autorização</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Esta fundação não inventa progresso. GitHub, Supabase, MCP e notificações só aparecerão como operacionais depois que seus contratos, permissões e checks forem validados.
        </p>
      </section>
    </div>
  );
}
