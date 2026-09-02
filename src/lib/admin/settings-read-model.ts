export const ADMIN_SETTINGS_READ_MODEL_VERSION = '1.0.0';

export type AdminSettingState = 'active' | 'restricted' | 'disconnected' | 'pending_review';
export type AdminSettingKey = 'authentication' | 'session' | 'route_authorization' | 'scientific_read' | 'github_sync' | 'supabase_sync' | 'mcp_sync' | 'payments' | 'retention';

export interface AdminSettingRecord {
  key: AdminSettingKey;
  label: string;
  description: string;
  state: AdminSettingState;
  mutableByPanel: false;
  requiresLeo: boolean;
}

export interface AdminSettingsReadModel {
  schemaVersion: typeof ADMIN_SETTINGS_READ_MODEL_VERSION;
  generatedAt: string;
  source: 'application_contracts';
  settings: readonly AdminSettingRecord[];
}

export function buildAdminSettingsReadModel(generatedAt: string): AdminSettingsReadModel {
  return {
    schemaVersion: ADMIN_SETTINGS_READ_MODEL_VERSION,
    generatedAt,
    source: 'application_contracts',
    settings: [
      { key: 'authentication', label: 'Autenticação', description: 'Supabase Auth com identidade verificada.', state: 'active', mutableByPanel: false, requiresLeo: true },
      { key: 'session', label: 'Sessão', description: 'Sessão validada no servidor por cookie seguro.', state: 'active', mutableByPanel: false, requiresLeo: true },
      { key: 'route_authorization', label: 'Rotas administrativas', description: 'Membership ativa e permissão granular por domínio.', state: 'active', mutableByPanel: false, requiresLeo: true },
      { key: 'scientific_read', label: 'Operação científica', description: 'Leitura server-side protegida por RLS; ações de produção não são alteradas aqui.', state: 'active', mutableByPanel: false, requiresLeo: true },
      { key: 'github_sync', label: 'Sincronização GitHub', description: 'Adaptador e reconciliação aguardam conexão autorizada.', state: 'disconnected', mutableByPanel: false, requiresLeo: true },
      { key: 'supabase_sync', label: 'Sincronização Supabase', description: 'Acesso remoto permanece separado dos contratos locais.', state: 'pending_review', mutableByPanel: false, requiresLeo: true },
      { key: 'mcp_sync', label: 'Sincronização MCP', description: 'MCP científico permanece somente leitura e sem conexão nesta tela.', state: 'disconnected', mutableByPanel: false, requiresLeo: true },
      { key: 'payments', label: 'Pagamentos', description: 'Asaas possui fluxo próprio; reembolsos e mudanças exigem revisão de Leo.', state: 'restricted', mutableByPanel: false, requiresLeo: true },
      { key: 'retention', label: 'Retenção', description: 'Política de retenção ainda precisa de contrato específico.', state: 'pending_review', mutableByPanel: false, requiresLeo: true },
    ],
  };
}
