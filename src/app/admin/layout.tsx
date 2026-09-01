import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import AdminShell from '@/components/admin/AdminShell';
import { createAdminAuthObservation, emitAdminAuthObservation } from '@/lib/admin/auth-observability';
import {
  ADMIN_REQUEST_PATH_HEADER,
  canViewAdminRoute,
  type AdminRouteAccessDecision,
} from '@/lib/admin/route-access';
import { canRenderAdminPayload } from '@/lib/admin/server-access';
import { readAdminServerAccess } from '@/lib/admin/server-access-reader';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const access = await readAdminServerAccess();
  const hasServerAccess = canRenderAdminPayload(access);
  const pathname = (await headers()).get(ADMIN_REQUEST_PATH_HEADER);
  const routeAccess: AdminRouteAccessDecision = hasServerAccess
    ? canViewAdminRoute(pathname, access.membership.roles)
    : { allowed: false, domain: null, reason: 'permission_not_granted' };

  if (hasServerAccess && !routeAccess.allowed) {
    await emitAdminAuthObservation(createAdminAuthObservation({
      surface: 'server_layout',
      status: 403,
      reason: 'route_permission_not_granted',
      requestId: access.requestId,
      occurredAt: new Date().toISOString(),
    }));
  }

  const boundaryKey = access.state === 'authorized' ? access.requestId : access.state;

  return (
    <AdminShell
      key={boundaryKey}
      initialAccess={access}
      hasServerContent={hasServerAccess}
      routeAccess={routeAccess}
    >
      {hasServerAccess && routeAccess.allowed ? children : null}
    </AdminShell>
  );
}
