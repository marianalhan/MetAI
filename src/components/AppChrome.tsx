'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RoleSwitcher from '@/components/RoleSwitcher';
import AdminShell from '@/components/admin/AdminShell';

export default function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) return <AdminShell>{children}</AdminShell>;

  return (
    <>
      <Header />
      <main className="flex-grow">{children}</main>
      <Footer />
      {process.env.NODE_ENV === 'development' ? <RoleSwitcher /> : null}
    </>
  );
}
