'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  ClipboardList,
  FileSearch,
  LayoutDashboard,
  Settings2,
  ShieldCheck,
  Users,
  WalletCards,
} from 'lucide-react';

const navigation = [
  { href: '/admin', label: 'Visão geral', icon: LayoutDashboard, exact: true },
  { href: '/admin/roadmap', label: 'Roadmap', icon: ClipboardList },
  { href: '/admin/kanban', label: 'Operação', icon: Activity },
  { href: '/admin/leads', label: 'Leads e clientes', icon: Users },
  { href: '/admin/financeiro', label: 'Financeiro', icon: WalletCards },
  { href: '/admin/equipe', label: 'Equipe e acessos', icon: ShieldCheck },
  { href: '/admin/auditoria', label: 'Auditoria', icon: FileSearch },
  { href: '/admin/configuracoes', label: 'Configurações', icon: Settings2 },
];

function isCurrent(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <Link href="/admin" className="text-lg font-semibold tracking-tight text-slate-950">
                MetAI <span className="font-normal text-slate-500">Administração</span>
              </Link>
              <p className="mt-1 text-xs text-slate-500">Operação científica e desenvolvimento do produto em domínios separados.</p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
              <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
              Prévia interna
            </span>
          </div>

          <nav aria-label="Navegação administrativa" className="-mx-1 flex gap-1 overflow-x-auto pb-1">
            {navigation.map(({ href, label, icon: Icon, exact }) => {
              const active = isCurrent(pathname, href, exact);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 ${
                    active
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
