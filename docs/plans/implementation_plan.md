# Transformação Comercial e Arquitetural do MetaFlow

O objetivo deste plano é reposicionar o MetaFlow como uma plataforma SaaS comercial, focada em fornecer infraestrutura (via servidor MCP), enquanto os usuários arcam com os custos de inferência da IA utilizando seus próprios clientes (como o Claude Desktop). O projeto também inclui uma reformulação total do front-end e a criação de um ERP completo para a administração.

## User Review Required

> [!IMPORTANT]  
> **Arquitetura MCP Server (Sem Ingerência de IA):** O MetaFlow funcionará como um **Servidor MCP** hospedado em uma API Route no Next.js. O usuário conectará essa API Route em seu próprio cliente de IA (onde ele paga a inferência), garantindo acesso às ferramentas e prompts exclusivos do MetaFlow sem custos de API para a plataforma. Workers separados cuidarão das tarefas pesadas no back-end.  
> 
> **ERP Completo (Admin):** Foi adicionado o escopo de construção de um painel de administração (ERP) robusto contemplando: Visão Geral, Usuários, CRM, Feedback, Equipe, Comunicados, Financeiro, Operação, Auditoria e Suporte.

## Horizonte do Projeto (Backlog)

Estes itens serão mapeados no `.tasks.html` para o futuro, mas não bloquearão o MVP atual:
- Configuração de Domínio no Cloudflare.
- Integração com a plataforma de pagamentos **Asaas** (para gestão dos tiers Free/Premium).
- Separação futura dos workers pesados e do servidor MCP em serviços dedicados.

## Proposed Changes

### 1. Documentação e Visão Comercial
- Criar o arquivo `.tasks.html` estático na raiz do repositório contendo todo o roadmap, backlog e tracking do projeto.

#### [NEW] [`.tasks.html`](file:///Users/marianahan/.gemini/antigravity-ide/scratch/metaflow/.tasks.html)

---

### 2. Controle de Acesso, Freemium e ERP Admin
- Atualizar o banco de dados (Supabase) para incluir os níveis de assinatura (Free/Premium).
- Criar a base do ERP administrativo para controle interno do MetaFlow.

#### [NEW] [`supabase/migrations/005_subscription_and_erp.sql`](file:///Users/marianahan/.gemini/antigravity-ide/scratch/metaflow/supabase/migrations/005_subscription_and_erp.sql)
#### [NEW] Rotas do Admin ERP em `src/app/(admin)/...`
#### [MODIFY] Bloqueio dos módulos M4+ para usuários Free.

---

### 3. Integração do Resend (E-mails)
- Configuração do Resend para envio de e-mails transacionais (boas-vindas, segurança, alertas).

#### [NEW] [`src/lib/email.ts`](file:///Users/marianahan/.gemini/antigravity-ide/scratch/metaflow/src/lib/email.ts)

---

### 4. Infraestrutura MCP Server (API Route)
- Desenvolver o endpoint de Servidor MCP nativo em uma API route do Next.js (ex: `/api/mcp`).
- Este endpoint retornará os manifestos de Tools e Prompts da plataforma.
- A plataforma **não** realizará chamadas de inferência (GPT/Claude), apenas disponibilizará as capacidades via protocolo MCP.

#### [NEW] [`src/app/api/mcp/route.ts`](file:///Users/marianahan/.gemini/antigravity-ide/scratch/metaflow/src/app/api/mcp/route.ts)
#### [NEW] Criação de sistema de Background Workers nativo (para tarefas pesadas).

---

### 5. Revamp do Front-End (UI/UX)
- Mudança total da interface atual para um design esteticamente superior (Premium) e focado na usabilidade do processo de Meta-análise.
- Os módulos continuarão sendo apresentados passo-a-passo.

#### [MODIFY] Páginas e componentes em `src/app/(dashboard)/` e `src/app/(marketing)/`.

---

### 6. Segurança e Rate Limiting
- Configuração de Rate Limit e testes com foco nas rotas de Autenticação (Login) e segurança do banco de dados (RLS Policies).
- Uso do "Database Advisor" do Supabase para relatórios de auditoria e mitigação de brechas.

#### [MODIFY] [`supabase/migrations/006_rls_security_hardening.sql`](file:///Users/marianahan/.gemini/antigravity-ide/scratch/metaflow/supabase/migrations/006_rls_security_hardening.sql)
#### [NEW] Middleware de Rate Limiting para rotas sensíveis.

## Verification Plan

### Testes de Segurança
- Analisar as políticas de segurança diretamente via Supabase Database Advisor.
- Simular tentativa de força-bruta nas rotas de login (Rate Limit).
- Validar as regras de RLS tentando acessar dados de outras *organizations*/*users*.

### Verificação Manual e MCP
- Simular a conexão do endpoint `/api/mcp` utilizando um cliente MCP padrão (como a CLI do MCP ou o Inspector) para validar o retorno correto das tools e recursos.
- Acessar o novo ERP Admin com conta restrita para validar a segurança das rotas administrativas.
