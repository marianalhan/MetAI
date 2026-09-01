import type { ReactNode } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { canRenderAdminPayload } from '@/lib/admin/server-access';
import { readAdminServerAccess } from '@/lib/admin/server-access-reader';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const access = await readAdminServerAccess();
  const renderContent = canRenderAdminPayload(access);
  const boundaryKey = access.state === 'authorized' ? access.requestId : access.state;

  return (
    <AdminShell
      key={boundaryKey}
      initialAccess={access}
      hasServerContent={renderContent}
    >
      {renderContent ? children : null}
    </AdminShell>
  );
}
