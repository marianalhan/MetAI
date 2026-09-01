# MetAI

MetAI é uma plataforma de captação, gestão da produção e entrega de revisões sistemáticas e meta-análises. O produto organiza pedidos, pagamentos, etapas científicas, revisões humanas, artefatos e auditoria; as ferramentas de assistência usadas pela equipe ficam fora do runtime público.

## Estado atual

O repositório contém um MVP funcional em consolidação. Ele compila e possui contratos automatizados para pagamento, atribuição, seis etapas científicas, revisão e entrega, mas ainda depende dos gates descritos em `docs/backlog.md` antes de ser considerado pronto para produção.

## Arquitetura

- Next.js 16 com App Router, Proxy Node.js e TypeScript.
- Supabase para banco, autenticação, RLS e armazenamento privado.
- Asaas Checkout hospedado, com webhook como fonte de verdade do pagamento.
- MCP autenticado para conectar os ambientes externos usados pela equipe.
- Seis etapas científicas sequenciais, cada uma sujeita a aprovação humana.
- Resend por outbox, ativado somente após provisionamento e domínio verificado.

Decisões vigentes: [`ADR-002`](docs/architecture/ADR-002-multi-ai-scientific-production.md). O legado em quarentena está listado em [`dead-code-register.md`](docs/architecture/dead-code-register.md).

## Desenvolvimento local

```bash
npm ci
npm run dev
```

Abra `http://localhost:3000`. Use `.env.example` como inventário de configuração e mantenha valores reais apenas em `.env.local`, que nunca deve ser versionado.

## Verificação

```bash
npm test
npm run typecheck
npm run build
```

A ferramenta interna de planejamento fica em `tools/roadmap-generator` e tem testes próprios. Ela não representa o status real do produto e não gera o backlog do MetaAI automaticamente.

## Colaboração

Mudanças técnicas seguem Issue → branch → PR → checks → merge. Consulte [`CONTRIBUTING.md`](CONTRIBUTING.md). Conversas brutas de IAs, dados de clientes, segredos e arquivos de trabalho científico não pertencem ao GitHub.
