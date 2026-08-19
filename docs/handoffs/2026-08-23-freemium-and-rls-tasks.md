## 1. Resumo da Tarefa (Avanço do /goal)
Seguindo a instrução para adiantar tarefas mapeadas no projeto (Autenticação, Papéis Granulares e Freemium), criei e versionei duas *migrations* essenciais para a segurança e modelo de negócios do MetaAI. As alterações foram commitadas em uma branch separada (`feat/freemium-and-rls`) para que você possa revisá-las e aprovar o PR.

## 2. O que foi construído

**Migration 1: Correção de RLS (20260823_fix_rls_vulnerabilities.sql)**
*   **Motivo**: A auditoria revelou brechas graves (como o `OR true` no UPDATE de tickets e leitura pública de `deliverables`).
*   **Implementação**: Reescrevi as políticas RLS para garantir que a inserção/leitura de tickets, comentários e relatórios seja validada rigidamente pelo `auth.uid()` ou por roles organizacionais (`staff`/`admin`).

**Migration 2: Estrutura Freemium/Premium (20260824_add_freemium_tiers.sql)**
*   **Motivo**: O plano de implementação previa a evolução para SaaS com tiers (Free vs Premium) para bloquear os módulos M4+, mas a tabela `profiles` não possuía suporte a isso.
*   **Implementação**: Adicionei a coluna `tier` (`free`, `premium`, `enterprise`) e `subscription_expires_at` na tabela `profiles` de forma retrocompatível.

## 3. Impacto e Riscos
*   **Código da aplicação**: Nenhuma alteração foi feita no front-end React ainda. O banco agora suporta o backend do SaaS.
*   **Risco RLS**: As regras estão mais estritas. Quando o PR for mesclado e as migrations forem aplicadas via Vercel ou CLI, os clientes sem `client_id` atrelado aos tickets perderão acesso.
*   **Dados Iniciais**: Por padrão, todos os perfis existentes recebem `tier = 'free'`.

## 4. Próximos Passos (Ações do Leo)
*   Acesse o Pull Request gerado (ou a branch `feat/freemium-and-rls`) e faça a revisão das *migrations*.
*   Após o *merge* na main, execute `npx supabase db push` para aplicar a estrutura de Tiers no banco de produção.
*   A partir dessa base de dados preparada, poderemos iniciar a integração do Asaas e o bloqueio da UI para usuários *Free*.

HANDOFF PRONTO PARA LEO
