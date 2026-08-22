import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, CloudOff } from 'lucide-react';

type AdminModulePlaceholderProps = {
  eyebrow: string;
  title: string;
  description: string;
  source: string;
  nextGate: string;
  icon: LucideIcon;
  relatedHref?: string;
  relatedLabel?: string;
};

export default function AdminModulePlaceholder({
  eyebrow,
  title,
  description,
  source,
  nextGate,
  icon: Icon,
  relatedHref,
  relatedLabel,
}: AdminModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <section className="border-b border-slate-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sky-700">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{description}</p>
      </section>

      <section className="border border-slate-200 bg-white p-6" aria-live="polite">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-4">
            <Icon className="mt-1 h-6 w-6 shrink-0 text-sky-700" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-semibold text-slate-950">Módulo ainda sem dados conectados</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{source}</p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
            <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
            Sem sincronização
          </span>
        </div>

        <div className="mt-8 border-t border-dashed border-slate-200 pt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">Próximo gate</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{nextGate}</p>
        </div>

        {relatedHref && relatedLabel ? (
          <Link
            href={relatedHref}
            className="mt-6 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-sky-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
          >
            {relatedLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : null}
      </section>
    </div>
  );
}
