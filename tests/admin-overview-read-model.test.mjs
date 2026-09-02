import assert from 'node:assert/strict';
import { test } from 'node:test';

const { buildAdminOverviewReadModel } = await import('../src/lib/admin/overview-read-model.ts');

const base = (state, key, records = []) => ({ schemaVersion: '1.0.0', generatedAt: '2026-09-02T12:00:00.000Z', source: 'supabase', state, [key]: records, ...(state === 'ready' || state === 'empty' ? {} : { reason: 'source_unavailable' }) });

test('overview composes source states and never presents planned roadmap as connected', () => {
  const model = buildAdminOverviewReadModel({
    generatedAt: '2026-09-02T12:00:00.000Z',
    leads: base('ready', 'leads', [{ id: 'lead-1' }]),
    scientific: base('empty', 'tickets'),
    finance: base('offline', 'records'),
  });
  assert.deepEqual(model.domains.map((domain) => [domain.key, domain.state, domain.count]), [
    ['leads', 'ready', 1],
    ['scientific_operations', 'empty', 0],
    ['finance', 'offline', null],
    ['roadmap', 'planned', null],
  ]);
});

test('overview maps denied source state to restricted without exposing reasons', () => {
  const denied = buildAdminOverviewReadModel({
    generatedAt: '2026-09-02T12:00:00.000Z',
    leads: base('denied', 'leads'),
    scientific: base('denied', 'tickets'),
    finance: base('denied', 'records'),
  });
  assert.equal(denied.domains.find((domain) => domain.key === 'leads').state, 'restricted');
  assert.equal(denied.domains.find((domain) => domain.key === 'scientific_operations').detail, 'Restrito ao papel da sessão');
  assert.equal(JSON.stringify(denied).includes('source_unavailable'), false);
});
