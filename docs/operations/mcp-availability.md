# Disponibilidade do MCP no Codex

## Incidente aprendido

Com `.codex/config.toml` apontando para `http://localhost:3000/api/mcp` e `required = true`, o Codex tentou enviar `initialize` antes de criar a tarefa. Como a porta 3000 estava offline, a sessão inteira falhou. O efeito foi maior que a indisponibilidade das ferramentas: não era possível iniciar uma conversa nem acessar normalmente o trabalho do projeto.

## Regra permanente

MCP local é opcional para o bootstrap do Codex:

```toml
[mcp_servers.metai]
url = "http://localhost:3000/api/mcp"
auth = "oauth"
required = false
```

`required = false` não torna as operações científicas opcionais. Sem MCP, não é permitido reservar, revisar, liberar ou entregar pedidos; apenas o Codex continua utilizável para diagnóstico e acesso ao projeto.

## Recuperação local

1. Abra o projeto normalmente no Codex.
2. Confirme que a falha está limitada ao servidor `metai`.
3. Inicie a aplicação com `npm run dev`.
4. Verifique `GET /.well-known/oauth-protected-resource` e a resposta OAuth do MCP.
5. Execute `codex mcp login metai` quando a sessão OAuth precisar ser criada ou renovada.
6. Abra uma nova tarefa e confirme que as ferramentas foram listadas.

## Condições para considerar `required = true`

Todas as condições seriam obrigatórias:

- endpoint HTTPS estável, não `localhost`;
- monitoramento e alerta de disponibilidade;
- autenticação e refresh testados;
- procedimento de incidente e fallback aprovado;
- teste deliberado com o endpoint offline;
- confirmação de que histórico e criação de tarefas continuam acessíveis, ou aceitação explícita do risco operacional.

Na ausência de qualquer condição, permaneça com `required = false`.
