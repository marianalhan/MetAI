import 'server-only';

import { cache } from 'react';
import { readAdminFinance } from './finance-reader';
import { readAdminLeads } from './leads-reader';
import { buildAdminOverviewReadModel } from './overview-read-model';
import { readScientificOperations } from './scientific-operations-reader';

export const readAdminOverview = cache(async () => {
  const [leads, scientific, finance] = await Promise.all([
    readAdminLeads(),
    readScientificOperations(),
    readAdminFinance(),
  ]);
  return buildAdminOverviewReadModel({ generatedAt: new Date().toISOString(), leads, scientific, finance });
});
