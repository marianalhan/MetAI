import assert from 'node:assert/strict';
import { test } from 'node:test';

const { buildAdminSettingsReadModel } = await import('../src/lib/admin/settings-read-model.ts');

test('settings read model is versioned, secret-free and entirely immutable in the panel', () => {
  const model = buildAdminSettingsReadModel('2026-09-02T12:00:00.000Z');
  assert.equal(model.schemaVersion, '1.0.0');
  assert.equal(model.source, 'application_contracts');
  assert.equal(model.settings.every((setting) => setting.mutableByPanel === false && setting.requiresLeo), true);
  assert.equal(JSON.stringify(model).match(/secret|token|password|private[_-]?key/i), null);
});

test('external sources are never presented as connected without an approved integration', () => {
  const model = buildAdminSettingsReadModel('2026-09-02T12:00:00.000Z');
  for (const key of ['github_sync', 'supabase_sync', 'mcp_sync', 'payments']) {
    const setting = model.settings.find((item) => item.key === key);
    assert.notEqual(setting.state, 'active');
  }
  assert.equal(model.settings.find((item) => item.key === 'retention').state, 'pending_review');
});
