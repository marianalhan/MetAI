# Handoff: cadastro administrativo por senha no Preview

## Estado

- Branch publicada: `codex/admin-password-signup-preview-gate` (`9f809ba`)
- Base: `codex/admin-settings-read-model-gate` (`10ee34f`)
- Risco: autenticação. Não há migration, RLS, uso de `service_role`, alteração de papéis ou escrita nas tabelas `admin_*`.

## Entregue

- `/admin` mostra somente `Entrar` e `Criar conta`, ambos por email e senha.
- Cadastro normaliza email e exige senha com 12 caracteres, maiúscula, minúscula, número e símbolo, além da confirmação.
- `signUp` cria apenas a conta no Supabase Auth. A sessão é submetida ao gate administrativo já existente; sem identity, membership ativa e papel, a tela permanece bloqueada e explica que Leo precisa liberar o acesso.
- Magic link, OAuth e a troca de token em `/auth/confirm` foram desativados. A rota antiga só redireciona para `/admin?auth=password_only`.
- O contrato de autenticação passou a aceitar exclusivamente `password`.

## Evidências

- `npm test`: 119 testes aprovados.
- `npm run typecheck`: aprovado.
- `npm run build -- --webpack`: aprovado. O Turbopack local não aceita symlink de `node_modules` para fora de um worktree; isso é limitação do ambiente de verificação e não ocorreu na compilação Webpack.

## Próxima ação manual de Leo

1. No Supabase, abrir `Authentication > Providers > Email` e desligar temporariamente `Confirm email`.
2. Abrir o Preview gerado pela integração GitHub/Vercel para este branch.
3. Em `/admin`, criar as contas de teste e confirmar que cada conta recém-criada fica bloqueada antes da concessão manual de papel.
4. Aplicar somente o bootstrap administrativo já revisado para Leo, Mariana e Eduardo; manter o cliente comum sem membership.
5. Reexecutar a matriz manual de rotas e reavaliar o cadastro público antes de abrir a aplicação a usuários reais.
