# Gate operacional - configurações administrativas

## Entrega

`/admin/configuracoes` deixou de ser placeholder e passou a exibir o estado dos contratos operacionais conhecidos pela aplicação.

O read model é versionado (`1.0.0`), não consulta segredos, não lê arquivos de ambiente e marca integrações externas como `disconnected` ou `pending_review` até existir conexão aprovada. Todos os registros têm `mutableByPanel = false` e exigem revisão de Leo para qualquer alteração futura.

Contratos ativos: autenticação Supabase, sessão server-side, autorização granular e leitura científica protegida. Pagamentos ficam restritos; GitHub, Supabase sync, MCP e retenção permanecem pendentes ou desconectados.

## Validação

- 117 testes aprovados;
- typecheck aprovado;
- build aprovado com Next.js 16.3.4;
- nenhuma integração externa, migration, escrita remota ou segredo acessado.

## Próximo passo

O próximo gate relevante é a revisão dos PRs e a validação do Preview. Escrita de configurações, captura de leads, Asaas, GitHub e MCP continuam fora desta branch.
