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
  LogOut,
  Users,
  WalletCards,
} from 'lucide-react';
import AdminAccessBoundary from '@/components/admin/AdminAccessBoundary';
import type { AdminBrowserAccessState } from '@/lib/admin/browser-access';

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

const roleLabels: Record<string, string> = {
  founder: 'Sócio',
  scientific_operator: 'Operação científica',
  scientific_reviewer: 'Revisão científica',
  commercial_operator: 'Comercial',
  finance_operator: 'Financeiro',
  marketing_operator: 'Marketing',
  support_operator: 'Suporte',
  auditor: 'Auditoria',
};

function isCurrent(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminShell({
  initialAccess,
  hasServerContent,
  children,
}: {
  initialAccess: AdminBrowserAccessState;
  hasServerContent: boolean;
  children: ReactNode;
}) {
  return (
    <AdminAccessBoundary initialAccess={initialAccess} hasServerContent={hasServerContent}>
      {(access, signOut) => <AuthorizedAdminShell access={access} signOut={signOut}>{children}</AuthorizedAdminShell>}
    </AdminAccessBoundary>
  );
}

function AuthorizedAdminShell({
  access,
  signOut,
  children,
}: {
  access: { identity: { displayName: string }; membership: { roles: string[] } };
  signOut(): Promise<void>;
  children: ReactNode;
}) {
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
            <div className="flex items-center gap-2">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-slate-900">{access.identity.displayName}</p>
                <p className="text-xs text-slate-500">{access.membership.roles.map((role) => roleLabels[role] ?? role).join(' · ')}</p>
              </div>
              <button type="button" onClick={() => void signOut()} className="inline-flex h-10 w-10 items-center justify-center border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-950" aria-label="Sair da administração" title="Sair">
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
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
