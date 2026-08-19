# Workflows

Esta pasta deve guardar exports versionados de automacoes externas usadas pelo MetAI.

## Pendente: n8n

Ainda nao ha um export do fluxograma n8n no repositorio.

Quando disponivel, exporte o workflow pelo n8n em formato JSON e salve como:

```text
workflows/n8n-metai.json
```

Depois de adicionar o JSON, documente aqui:

- Trigger inicial do fluxo.
- Principais nodes e responsabilidades.
- Credenciais/variaveis necessarias, sem valores secretos.
- Entradas e saidas esperadas.
- Como testar em ambiente seguro.
- Quais rotas/tabelas do MetAI o fluxo usa.
