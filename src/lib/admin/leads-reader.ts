import 'server-only';

import { cache } from 'react';
import { ADMIN_LEADS_SELECT, loadAdminLeadsReadModel } from './leads-read-model';
import { readAdminServerAccess } from './server-access-reader';
import { createAdminServerSupabase } from '@/lib/supabase/admin-server';

export const readAdminLeads = cache(async () => loadAdminLeadsReadModel({
  readAccess: readAdminServerAccess,
  async readDatabasePermission() {
    const client = await createAdminServerSupabase();
    const { data, error } = await client.rpc('can_view_leads');
    if (error) throw new Error('leads_permission_read_failed');
    return data === true;
  },
  async readLeadRows() {
    const client = await createAdminServerSupabase();
    const { data, error } = await client.from('admin_leads').select(ADMIN_LEADS_SELECT).order('created_at', { ascending: false });
    if (error) throw new Error('leads_read_failed');
    return data ?? [];
  },
  now: () => new Date(),
}));
