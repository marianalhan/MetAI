import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('claiming is atomic and restricted to paid ready tickets', async () => {
  const sql = await read('supabase/migrations/20260820_codex_operated_production.sql');
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.claim_next_ready_ticket/);
  assert.match(sql, /payment_status = 'paid'/);
  assert.match(sql, /work_status = 'ready_for_assignment'/);
  assert.match(sql, /FOR UPDATE SKIP LOCKED/);
  assert.match(sql, /assigned_staff_id IS NULL/);
});

test('payment and delivery idempotency are database-enforced', async () => {
  const sql = await read('supabase/migrations/20260820_codex_operated_production.sql');
  assert.match(sql, /UNIQUE \(provider, provider_event_id\)/);
  assert.match(sql, /ticket_id uuid NOT NULL UNIQUE REFERENCES public\.tickets/);
  assert.match(sql, /ON CONFLICT \(ticket_id\) DO NOTHING/);
});

test('delivery requires six approvals, final PDF and explicit confirmation', async () => {
  const sql = await read('supabase/migrations/20260820_codex_operated_production.sql');
  assert.match(sql, /confirmation IS DISTINCT FROM true/);
  assert.match(sql, /count\(DISTINCT stage_key\).*<> 6/s);
  assert.match(sql, /type = 'manuscript_pdf'/);
  assert.match(sql, /publication_status = 'approved'/);
});

test('client progress is separated from the in-progress internal stage', async () => {
  const sql = await read('supabase/migrations/20260820_codex_operated_production.sql');
  const hook = await read('src/lib/production/useProductionTickets.ts');
  assert.match(sql, /approved_stage_key/);
  assert.match(sql, /decision = 'approved' THEN result\.stage_key/);
  assert.match(hook, /clientSafeProgress \? row\.approved_stage_key : row\.current_stage_key/);
});

test('all eleven production MCP tools are registered', async () => {
  const route = await read('src/app/api/mcp/route.ts');
  const tools = [
    'metai_list_ready_orders', 'metai_get_my_active_order', 'metai_claim_next_order',
    'metai_get_order_context', 'metai_start_stage', 'metai_save_stage_draft',
    'metai_review_stage', 'metai_create_artifact_upload', 'metai_finalize_artifact',
    'metai_release_order', 'metai_confirm_delivery',
  ];
  for (const tool of tools) assert.match(route, new RegExp(`registerTool\\('${tool}'`));
});

test('scientific agents inherit the employee model and are exactly six', async () => {
  const directory = new URL('.codex/agents/', root);
  const files = (await readdir(directory)).filter((file) => file.endsWith('.toml'));
  assert.equal(files.length, 6);
  for (const file of files) {
    const source = await read(`.codex/agents/${file}`);
    assert.doesNotMatch(source, /^model\s*=/m);
    assert.match(source, /^developer_instructions\s*=/m);
  }
});

test('a localhost MCP can never block Codex startup', async () => {
  const config = await read('.codex/config.toml');
  const metaiBlock = config.match(/\[mcp_servers\.metai\]([\s\S]*?)(?=\n\[|$)/)?.[1] || '';
  assert.match(metaiBlock, /url\s*=\s*"http:\/\/localhost:/);
  assert.match(metaiBlock, /required\s*=\s*false/);
  assert.doesNotMatch(metaiBlock, /required\s*=\s*true/);
});

test('active environment no longer asks for AI-provider keys', async () => {
  const env = await read('.env.example');
  assert.doesNotMatch(env, /^(OPENAI|GEMINI|ANTHROPIC|OLLAMA)[A-Z_]*=/m);
  assert.match(env, /^ASAAS_WEBHOOK_TOKEN=/m);
  assert.match(env, /^MCP_PUBLIC_URL=/m);
});

test('legacy execution endpoints are quarantined with HTTP 410', async () => {
  for (const path of ['src/app/api/pipeline/execute/route.ts', 'src/app/api/pipeline/callback/route.ts', 'src/app/api/pipeline/r-engine/route.ts']) {
    const source = await read(path);
    assert.match(source, /status: 410/);
    assert.doesNotMatch(source, /runFullAutoPilotPipeline|runPipelineStage|calculateMetaAnalysis/);
  }
});
