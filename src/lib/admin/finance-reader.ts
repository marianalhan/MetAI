import 'server-only';

import { cache } from 'react';
import { ADMIN_FINANCE_TICKET_SELECT, loadAdminFinanceReadModel } from './finance-read-model';
import { readAdminServerAccess } from './server-access-reader';
import { createAdminServerSupabase } from '@/lib/supabase/admin-server';

export const readAdminFinance = cache(async () => loadAdminFinanceReadModel({
  readAccess: readAdminServerAccess,
  async readDatabasePermission() {
    const client = await createAdminServerSupabase();
    const { data, error } = await client.rpc('can_view_finance');
    if (error) throw new Error('finance_permission_read_failed');
    return data === true;
  },
  async readTicketRows() {
    const client = await createAdminServerSupabase();
    const { data, error } = await client
      .from('tickets')
      .select(ADMIN_FINANCE_TICKET_SELECT)
      .order('created_at', { ascending: false });
    if (error) throw new Error('finance_read_failed');
    return data ?? [];
  },
  now: () => new Date(),
}));
