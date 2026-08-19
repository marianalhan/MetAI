# Workflows

Esta pasta guarda exports versionados de automacoes externas usadas pelo MetAI.

## n8n

O workflow mestre esta versionado em:

- `workflows/n8n-metai.json`

## Resumo do fluxo

- Trigger: webhook `POST /webhook/metai-agent-trigger`.
- Entrada esperada: payload com `ticket`, `action` e, opcionalmente, `callbackUrl`.
- Principais etapas:
  - Agent 1: PICO e estrategia de busca.
  - Agent 2: coleta PubMed via NCBI E-utilities.
  - Agent 3: screening e PRISMA 2020.
  - Agent 4: extracao de dados e Cochrane RoB 2.
  - Agent 5: chamada ao R Engine do MetAI.
  - Agent 6: manuscrito e GRADE.
  - Callback final para o MetAI.

## Dependencias externas

- Credencial Gemini configurada no n8n para os nodes `@n8n/n8n-nodes-langchain.googleGemini`.
- Acesso HTTP ao NCBI E-utilities.
- URL do app MetAI acessivel pelo n8n para:
  - `POST /api/pipeline/r-engine`
  - `POST /api/pipeline/callback`

Em ambiente local, se o n8n estiver fora da maquina do Next.js, substitua `http://localhost:3000` pela URL acessivel pelo container/host do n8n.

## Importacao

Validacao local do arquivo versionado:

```bash
npm run validate:n8n
```

Pelo editor do n8n:

1. Abra o menu do workflow.
2. Selecione importacao por arquivo.
3. Escolha `workflows/n8n-metai.json`.
4. Configure as credenciais Gemini nos quatro nodes de IA.
5. Rode o webhook em modo teste antes de ativar.

Pela CLI self-hosted:

```bash
n8n import:workflow --input=workflows/n8n-metai.json
```

Depois da importacao, mantenha o workflow inativo ate validar credenciais, URLs e payload de teste.

## Status de validacao

Em 2026-08-19, o arquivo `workflows/n8n-metai.json` foi validado localmente e importado com sucesso via CLI do n8n em ambiente isolado:

```bash
N8N_USER_FOLDER=.n8n-test n8n import:workflow --input=workflows/n8n-metai.json
```

Resultado: `Successfully imported 1 workflow.`

O workflow fica versionado como importavel. A execucao ponta a ponta ainda depende de configurar credenciais Gemini no n8n, confirmar as URLs do app MetAI acessiveis pela instancia n8n e disparar um payload real no webhook de teste.
