import 'server-only';

import { cache } from 'react';
import {
  SCIENTIFIC_OPERATIONS_TICKET_SELECT,
  loadScientificOperationsReadModel,
} from './scientific-operations-read-model';
import { readAdminServerAccess } from './server-access-reader';
import { createAdminServerSupabase } from '@/lib/supabase/admin-server';

export const readScientificOperations = cache(async () => (
  loadScientificOperationsReadModel({
    readAccess: readAdminServerAccess,
    async readDatabasePermission() {
      const client = await createAdminServerSupabase();
      const { data, error } = await client.rpc('can_view_scientific_operations');
      if (error) throw new Error('scientific_operations_permission_read_failed');
      return data === true;
    },
    async readTicketRows() {
      const client = await createAdminServerSupabase();
      const { data, error } = await client
        .from('tickets')
        .select(SCIENTIFIC_OPERATIONS_TICKET_SELECT)
        .order('created_at', { ascending: false });
      if (error) throw new Error('scientific_operations_read_failed');
      return data ?? [];
    },
    now: () => new Date(),
  })
));
