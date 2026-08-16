# Revisão Ampla de Segurança (Security Audit)

Fizemos uma varredura nas implementações do MetaFlow focando nas camadas de autenticação, banco de dados (Row Level Security) e API. Abaixo estão os achados críticos e as recomendações para endurecimento (hardening).

## 1. Banco de Dados (Supabase RLS Policies)

> [!WARNING]
> **Vulnerabilidade de Performance/Recursão no ERP:**  
> Nas policies criadas para o ERP (`erp_feedbacks`, `erp_announcements`, etc), utilizamos a verificação `EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')`. 
> - **Problema:** Fazer uma query na tabela `profiles` dentro de cada RLS policy de outras tabelas gera um *overhead* de banco de dados (n+1) e pode acarretar loops de recursão caso a própria tabela `profiles` dependa dessa role no futuro.
> - **Solução (Best Practice):** Utilizar **JWT Custom Claims**. Devemos criar uma *database function* que injeta a `role` e o `tier` diretamente no token JWT (`auth.users.raw_app_meta_data`) no momento do login. Assim, a RLS policy vaza ser apenas: `(auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'`.

**Outras verificações (Seguras):**
- **Profiles:** A inserção ocorre exclusivamente via Trigger `security definer` (seguro contra manipulação direta pelo client).
- **Projects:** O acesso é estrito a `auth.uid() = user_id`. Totalmente blindado (IDOR prevenido).

## 2. Rate Limiting e Prevenção contra Abusos

> [!CAUTION]
> **Ataques de Força-Bruta no Login/Magic Link:**
> Atualmente, a rota de Autenticação não possui um limitador customizado de tentativas além do nativo do Supabase.
> - **Solução:** O arquivo `src/lib/rate-limit.ts` que criamos deve ser integrado com **Upstash Redis** para limitar disparos de e-mail (Resend) e tentativas de login para um máximo de 5 requests por minuto por IP.

## 3. Segurança do Servidor MCP (API Route)

O endpoint do MCP em `src/app/api/mcp/route.ts` é público por natureza para aceitar conexões de clientes Desktop (como o Claude). No entanto:
- **Proteção contra DDoS/Scraping:** Uma vez exposto publicamente sem chave (já que a inferência é paga pelo usuário no app nativo), malfeitores podem dar "ping" ou extrair nossos *prompts/ferramentas* continuamente.
- **Solução:** Exigir um **Token de Acesso (Bearer)** exclusivo gerado pelo painel do MetaFlow para os usuários autenticados da plataforma, que eles deverão inserir na configuração de seus clientes MCP (apesar de a IA ser BYOK no lado deles, o acesso ao nosso servidor MCP precisa ser autenticado).

## 4. Frontend e XSS (Cross-Site Scripting)

- Toda a saída de inputs livres (ex: PICOT e Free-text question) está utilizando o padrão React/Next.js, que escapa automaticamente o texto e mitiga injeção XSS nas views.
- No entanto, dados ingeridos no *Docling parsing workflow* precisam passar por sanitização estrita, especialmente metadados oriundos de PDFs arbitrários, que podem corromper as views.

---

### Ação Imediata Recomendada:
Quer que eu substitua o padrão de RLS do ERP pela abordagem mais segura de **Custom JWT Claims** (gerando a migration correspondente) e que eu adicione a autenticação obrigatória via Bearer Token na nossa nova API Route do MCP?
