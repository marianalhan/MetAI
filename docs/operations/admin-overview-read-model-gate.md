# Gate operacional - visao geral administrativa

## Entrega

`/admin` agora compoe os read models server-side de leads, operacao cientifica e financeiro. Cada dominio aparece com `ready`, `empty`, `restricted`, `offline` ou `planned`; a tela nao apresenta fonte externa como conectada sem evidencia.

O reader chama os dominios em paralelo, mas cada reader revalida sua propria permissao antes de consultar o banco. Assim, um papel comercial nao acessa financeiro ou operacao cientifica por causa da visao geral.

Roadmap permanece `planned` ate existir adaptador read-only real e reconciliacao validada. Metas fixas foram removidas para evitar indicadores sem fonte de verdade.

## Validacao

- 115 testes aprovados;
- typecheck aprovado;
- build aprovado com Next.js 16.3.4;
- nenhuma escrita, integracao externa, migration ou consulta remota executada neste gate.

## Proximo passo

Revisar os PRs empilhados e, somente com Preview e SQL aprovados, validar a matriz real de papeis. O proximo trabalho local pode tratar configuracoes como contrato de leitura estatica; escrita e integracoes continuam bloqueadas.
