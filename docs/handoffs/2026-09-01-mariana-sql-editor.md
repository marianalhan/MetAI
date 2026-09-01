# Handoff — execução no SQL Editor por Mariana

Projeto esperado: `htcufaleqliudftehkbf`.

## Scripts

1. Schema read-only: `supabase/manual/001_admin_access_schema.sql`
2. Bootstrap: `supabase/manual/002_admin_access_bootstrap.sql`
3. Verificação: `supabase/manual/003_admin_access_verify.sql`

## Ordem

1. Confirmar no Dashboard que o projeto aberto tem ref `htcufaleqliudftehkbf`.
2. Copiar e executar o script `001` inteiro. Ele cria somente objetos novos `admin_*`, roda em transação e aborta se algum já existir.
3. Confirmar que Leo, Mariana e Eduardo já se cadastraram e confirmaram seus emails no Supabase Auth.
4. No script `002`, substituir somente `REPLACE_LEO_EMAIL`, `REPLACE_MARIANA_EMAIL` e `REPLACE_EDUARDO_EMAIL`.
5. Executar o script `002` inteiro. Ele aborta se houver placeholder, email não confirmado, usuário repetido, papel inválido ou bootstrap anterior.
6. Executar o script `003` e devolver seus quatro resultados completos.

Leo recebe `founder`. Mariana e Eduardo recebem `scientific_operator` + `scientific_reviewer`; ações de alto risco continuam bloqueadas para ambos.

O script não ativa o endpoint, não altera tabelas legadas e não concede INSERT, UPDATE ou DELETE ao cliente autenticado.

HANDOFF PRONTO PARA MARIANA
