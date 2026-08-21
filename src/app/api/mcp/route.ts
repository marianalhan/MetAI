import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';
import { authenticateProductionRequest, ProductionAuthError, type ProductionPrincipal } from '@/lib/production/auth';
import { sourceIdentifierSchema, stageKeySchema } from '@/lib/production/schemas';
import {
  claimNextOrder, confirmDelivery, createArtifactUpload, finalizeArtifact, getMyActiveOrder,
  getOrderContext, listReadyOrders, releaseOrder, reviewStage, saveStageDraft, startStage,
} from '@/lib/production/service';

export const runtime = 'nodejs';
export const maxDuration = 60;

const result = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value, null, 2) }] });

function createServer(principal: ProductionPrincipal) {
  const server = new McpServer({ name: 'metai-production', version: '1.0.0' }, {
    instructions: 'Use uma ferramenta por vez. Não inicie uma etapa antes da aprovação da anterior. Nunca invente fontes ou números. Aprovação, liberação e entrega exigem confirmação humana explícita.',
  });

  server.registerTool('metai_list_ready_orders', {
    title: 'Listar pedidos pagos disponíveis', description: 'Lista a fila elegível sem reservar um pedido.',
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, async () => result(await listReadyOrders(principal)));
  server.registerTool('metai_get_my_active_order', {
    title: 'Obter minha atribuição ativa', description: 'Retoma o pedido persistente já atribuído ao funcionário.',
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, async () => result(await getMyActiveOrder(principal)));
  server.registerTool('metai_claim_next_order', {
    title: 'Reservar próximo pedido', description: 'Reserva atomicamente o próximo pedido pago disponível.',
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  }, async () => result(await claimNextOrder(principal)));
  server.registerTool('metai_get_order_context', {
    title: 'Carregar contexto do pedido', description: 'Carrega PICO, anexos, execução, etapas, artefatos e auditoria.',
    inputSchema: { ticket_id: z.string().uuid() }, annotations: { readOnlyHint: true, openWorldHint: false },
  }, async ({ ticket_id }) => result(await getOrderContext(principal, ticket_id)));
  server.registerTool('metai_start_stage', {
    title: 'Iniciar etapa científica', description: 'Inicia somente a próxima etapa permitida da execução atribuída.',
    inputSchema: { ticket_id: z.string().uuid(), stage_key: stageKeySchema }, annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  }, async ({ ticket_id, stage_key }) => result(await startStage(principal, ticket_id, stage_key)));
  server.registerTool('metai_save_stage_draft', {
    title: 'Salvar rascunho validado', description: 'Valida o envelope JSON e registra o rascunho para revisão humana.',
    inputSchema: {
      ticket_id: z.string().uuid(), stage_run_id: z.string().uuid(), stage_key: stageKeySchema,
      summary: z.string().min(20).max(8000),
      output: z.object({ schema_version: z.string().min(1), source_registry: z.array(sourceIdentifierSchema) }).passthrough(),
    }, annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  }, async (input) => result(await saveStageDraft(principal, input)));
  server.registerTool('metai_review_stage', {
    title: 'Revisar etapa', description: 'Aprova ou solicita alterações. Exige confirmação explícita do funcionário.',
    inputSchema: { stage_run_id: z.string().uuid(), decision: z.enum(['approved', 'changes_requested']), note: z.string().max(8000).optional(), confirmation: z.literal(true) },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
  }, async ({ stage_run_id, decision, note }) => result(await reviewStage(principal, stage_run_id, decision, note)));
  server.registerTool('metai_create_artifact_upload', {
    title: 'Criar upload assinado', description: 'Cria um destino privado e temporário no Supabase Storage.',
    inputSchema: { ticket_id: z.string().uuid(), stage_key: stageKeySchema, name: z.string().min(1).max(200), mime_type: z.string().min(3).max(200), artifact_type: z.enum(['protocol','extraction_sheet','forest_plot','manuscript_docx','manuscript_pdf','prisma_flowchart']) },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  }, async ({ ticket_id, stage_key, name, mime_type, artifact_type }) => result(await createArtifactUpload(principal, ticket_id, stage_key, name, mime_type, artifact_type)));
  server.registerTool('metai_finalize_artifact', {
    title: 'Finalizar artefato', description: 'Baixa o objeto privado, verifica SHA-256/tamanho e fecha o upload.',
    inputSchema: { deliverable_id: z.string().uuid(), sha256: z.string().regex(/^[a-fA-F0-9]{64}$/), size_bytes: z.number().int().positive().max(100_000_000) },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }, async ({ deliverable_id, sha256, size_bytes }) => result(await finalizeArtifact(principal, deliverable_id, sha256, size_bytes)));
  server.registerTool('metai_release_order', {
    title: 'Liberar pedido', description: 'Remove a atribuição persistente. Exige motivo e confirmação explícita.',
    inputSchema: { ticket_id: z.string().uuid(), reason: z.string().min(8).max(2000), confirmation: z.literal(true) },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
  }, async ({ ticket_id, reason }) => result(await releaseOrder(principal, ticket_id, reason)));
  server.registerTool('metai_confirm_delivery', {
    title: 'Confirmar entrega final', description: 'Publica artefatos aprovados, entrega o pedido e cria a outbox idempotente de e-mail.',
    inputSchema: { ticket_id: z.string().uuid(), confirmation: z.literal(true) },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
  }, async ({ ticket_id, confirmation }) => result(await confirmDelivery(principal, ticket_id, confirmation)));
  return server;
}

function unauthorized(error: ProductionAuthError) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  return Response.json({ error: error.message }, {
    status: error.status,
    headers: { 'WWW-Authenticate': `Bearer resource_metadata="${appUrl}/.well-known/oauth-protected-resource"` },
  });
}

async function handle(request: Request) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders() });
  try {
    const principal = await authenticateProductionRequest(request);
    const server = createServer(principal);
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    await server.connect(transport);
    const response = await transport.handleRequest(request, {
      authInfo: { token: principal.accessToken, clientId: principal.user.id, scopes: ['openid', 'profile', 'email'] },
    });
    const headers = new Headers(response.headers);
    Object.entries(corsHeaders()).forEach(([key, value]) => headers.set(key, value));
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  } catch (error) {
    if (error instanceof ProductionAuthError) return unauthorized(error);
    return Response.json({ jsonrpc: '2.0', error: { code: -32603, message: error instanceof Error ? error.message : 'Internal MCP error' }, id: null }, { status: 500 });
  }
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization,Content-Type,Mcp-Session-Id,Mcp-Protocol-Version,Last-Event-ID',
    'Access-Control-Expose-Headers': 'Mcp-Session-Id,Mcp-Protocol-Version',
  };
}

export { handle as GET, handle as POST, handle as DELETE, handle as OPTIONS };
