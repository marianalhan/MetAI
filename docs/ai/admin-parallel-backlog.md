# Backlog paralelo — administração

## Objetivo

Dividir a implementação administrativa em trilhas independentes, com baixo risco de conflito de arquivos e sem permitir que uma frente ative autenticação, banco ou integrações antes da aprovação dos contratos e de Leo.

Branch base: `codex/admin-roadmap-foundation`

## Regras de coordenação

- Cada trilha usa uma branch `codex/admin-<track>` e um worktree próprio.
- A branch base é somente leitura para as trilhas; alterações entram por PR ou cherry-pick revisado.
- Nenhuma trilha altera migrations, RLS, credenciais ou integrações reais sem aprovação explícita do gate correspondente.
- Contratos puros têm precedência: mudanças neles devem ser comunicadas às trilhas dependentes antes de implementação.
- Cada trilha entrega testes, evidências e uma nota curta de decisão no PR.
- O merge ocorre por dependência, não pela ordem em que uma trilha termina.

## Mapa de trilhas

| Trilha | Branch/worktree | Escopo | Pode começar | Bloqueia |
|---|---|---|---|---|
| A — contratos | `codex/admin-contracts` | identidade, papéis, reconciliação e read model | imediatamente | B, C, D |
| B — UX de acesso | `codex/admin-access-ui` | telas de cadastro, membership, papéis e auditoria estática | após A v1 | integração visual |
| C — provedor e middleware | `codex/admin-auth-adapter` | desenho e adaptador isolado do provedor; proteção de rota em modo não produtivo | após A v1 | ativação de auth |
| D — persistência | `codex/admin-persistence-design` | schema, migrations e RLS propostas, sem aplicar | após A v1 | ativação de banco |
| E — adaptadores read-only | `codex/admin-read-adapters` | GitHub, Supabase e MCP por interfaces/fixtures, sem tokens reais | após A v1 | integrações reais |
| F — auditoria e observabilidade | `codex/admin-audit-observability` | eventos, logs estruturados e métricas de contrato | após A v1 | operação real |
| G — integração final | `codex/admin-integration-gate` | conectar as trilhas aprovadas em ordem controlada | após B–F aprovadas | release administrativo |

## Detalhamento

### A — contratos

Estado: implementada na branch atual.

Arquivos principais: `src/lib/admin/access-control.ts`, `src/lib/admin/identity.ts`, `src/lib/admin/read-model.ts`, `src/lib/sync/reconciliation.ts`.

Saída: contratos versionados, testes puros, exemplos válidos e inválidos. Qualquer mudança de schema exige bump de versão e nota de compatibilidade.

### B — UX de acesso

Ownership: `src/app/admin/equipe/**`, componentes administrativos de acesso e testes de renderização.

Pode desenvolver telas com dados estáticos e estados de erro, pendência, revogação e conflito. Não deve criar chamadas de login nem assumir que a rota protegida já existe.

### C — provedor e middleware

Ownership: adaptador de autenticação e middleware, sem tocar nos contratos de domínio.

Entregável inicial: interface `getCurrentIdentity`, `getAdminMembership` e `requireAdminRoute`, com implementação fake/test double. O provedor real só entra após escolha e aprovação de configuração, redirect URLs e política de sessão.

### D — persistência

Ownership: desenho de schema e migrations isoladas em uma área própria de banco.

Entregável inicial: proposta para identities, memberships, role assignments, sync contracts, observations, resolutions e audit events, com chaves, índices e RLS documentadas. Não aplicar migration nem criar tabela remota nesta etapa.

### E — adaptadores read-only

Ownership: interfaces e fixtures de fonte.

Cada adaptador deve produzir o envelope de reconciliação, declarar a fonte autoritativa por campo e ser testável sem rede. MCP permanece somente leitura e preserva os seis gates científicos.

### F — auditoria e observabilidade

Ownership: normalização de eventos e diagnóstico.

Eventos mínimos: concessão/revogação de membership, permissão negada, conflito de sincronização e sincronização concluída. Não registrar tokens, credenciais ou dados de cliente no Git.

### G — integração final

Executada somente depois de revisão de Leo sobre contratos, provedor, middleware, schema, RLS, auditoria e adaptadores.

Ordem de ativação: autenticação e sessão; membership e rota; leitura do read model; auditoria; sincronizações read-only; somente depois qualquer escrita aprovada.

Estado: composição local implementada em `src/lib/admin/integration-gate.ts`, sem efeitos de escrita. O gate encerra antes das leituras quando sessão, identidade, membership ou papéis são inválidos; quando autorizado, executa sincronizações read-only em ordem, produz auditoria sanitizada e valida o read model consolidado. Schema, bootstrap e grants read-only foram verificados; provider, endpoint, login em cookie, protecao server-side do payload, observabilidade redigida, autorizacao granular por rota e read models cientifico, financeiro, de auditoria e equipe foram implementados. Falta aplicar os contratos read-only 004, 006 e 008 em Preview e validar o fluxo com contas reais.

## Dependências e integração

```text
A contratos
├── B UX de acesso
├── C provedor/middleware
├── D persistência proposta
├── E adaptadores read-only
└── F auditoria
       └── G integração final
```

B, C, D, E e F podem avançar em paralelo após a versão inicial de A. C e D não devem depender da implementação concreta um do outro: ambos dependem dos contratos. G é a única trilha que combina efeitos externos e deve ser sequencial.

## Critérios de pronto por trilha

- contrato documentado e versionado;
- testes automatizados passando;
- sem arquivos fora do ownership da trilha;
- sem secrets ou dados reais;
- sem integração externa não autorizada;
- evidência de compatibilidade com A;
- riscos e decisões pendentes registrados no PR.

## Próxima ação recomendada

Definir localmente o contrato minimo de leads antes de criar persistencia nova; a tabela atual de tickets nao deve ser usada para inventar leads anteriores ao checkout. Em paralelo, aguardar o Preview atual; somente depois da revisao de Leo aplicar 004/005, 006/007 e 008/009 em Preview/staging e validar o isolamento entre papeis. Integracoes externas permanecem fora do caminho critico ate os gates locais terminarem.
