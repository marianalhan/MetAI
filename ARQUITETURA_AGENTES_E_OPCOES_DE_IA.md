# 🧬 MetAI — Arquitetura da Esteira de Agentes & Guia de Decisão de IA

Este documento foi elaborado para alinhar a visão técnica e estratégica entre os sócios do **MetAI**, detalhando o funcionamento da esteira automatizada de meta-análises científicas, os contratos de dados e as opções de provedores de inferência de Inteligência Artificial disponíveis.

---

## 1. Visão Geral da Esteira Automatizada

A plataforma MetAI possui uma esteira **Human-in-the-Loop** composta por **6 agentes científicos especializados**, orquestrados a partir do CRM Kanban pelos funcionários:

```mermaid
graph LR
    A1[1. PICO & MeSH] --> A2[2. Harvester & Dedup]
    A2 --> A3[3. Triagem & PRISMA]
    A3 --> A4[4. Extração & RoB 2]
    A4 --> A5[5. Síntese R & Forest Plot]
    A5 --> A6[6. Manuscrito & GRADE]
```

### O que cada agente faz:
1. **`AgentPicoSearch`**: Traduz a pergunta clínica em descritores MeSH/DeCS, gera strings booleanas de busca para PubMed/Embase/Cochrane e monta o protocolo PROSPERO inicial.
2. **`AgentHarvester`**: Coleta registros brutos das bases indexadas e executa a de-duplicação cruzada via DOI e PMID.
3. **`AgentScreening`**: Executa a triagem cega de títulos e resumos conforme critérios de Inclusão/Exclusão, categoriza os motivos de exclusão e calcula os números do fluxograma **PRISMA 2020**.
4. **`AgentExtractionRoB`**: Extrai os dados numéricos (braço intervenção vs controle) e preenche a avaliação de risco de viés **Cochrane RoB 2** nos 5 domínios metodológicos (D1 a D5 + Geral).
5. **`AgentStatisticalSynthesis`**: Executa a modelagem estatística (efeitos aleatórios DerSimonian-Laird/REML ou efeitos fixos), calcula \(I^2, \tau^2\), executa o teste de regressão de Egger e gera o **Script R auditável** (`meta`/`metafor`) e o **Forest Plot em SVG de alta resolução (300 DPI)**.
6. **`AgentManuscriptDraft`**: Redige o artigo científico completo no formato acadêmico IMRaD e elabora a **Tabela GRADE de Certeza da Evidência**.

---

## 2. Como Funciona a Execução da Inferência

Os agentes rodam **nativamente nas rotas de API do projeto Next.js** através do módulo [`src/lib/llm.ts`](./src/lib/llm.ts). 

Quando um funcionário clica em **"Executar Agente"** ou **"Auto-Pilot"** no Kanban:
1. O backend envia o prompt de sistema do agente e a pergunta clínica para o modelo de IA configurado.
2. A IA responde em formato **JSON estrito**, validado pelos schemas formais do projeto ([`src/pipeline/schemas/`](./src/pipeline/schemas/)).
3. O funcionário pode inspecionar e editar qualquer dado intermediário na aba **"Inspetor & Editor JSON"** antes de avançar para a próxima fase.
4. Ao final, todos os entregáveis (Protocolo, Planilha `.xlsx`, Gráficos `.png`/`.svg`, Script `.R` e Manuscrito `.docx`) são gerados e vinculados ao ticket do cliente.

---

## 3. Comparativo de Provedores de IA para Decisão dos Sócios

| Provedor | Modelo Sugerido | Custo Estimado | Vantagens | Desvantagens / Observações |
| :--- | :--- | :--- | :--- | :--- |
| **Google Gemini (AI Studio)** *(Recomendado Inicial)* | `gemini-1.5-flash` ou `gemini-1.5-pro` | **R$ 0,00** (Plano Gratuito) | • 1.500 requisições/dia grátis sem cartão<br>• Janela gigante de 1M a 2M tokens (lê dezenas de artigos inteiros)<br>• Modo JSON nativo de alta precisão | • Cota gratuita do Pro é limitada a 2 req/min (Flash é até 15 req/min). |
| **OpenAI** | `gpt-4o` ou `gpt-4o-mini` | ~$0.005 a $0.03 por meta-análise completa | • Padrão de mercado para redação acadêmica<br>• Excelente aderência ao JSON Schema | • Exige cadastrar cartão e pré-carregar créditos na OpenAI API. |
| **Groq (Llama 3.3 70B)** | `llama-3.3-70b-versatile` | **R$ 0,00** (Free Tier generoso) | • Velocidade ultrarrápida (200+ tokens/segundo)<br>• Custo zero no tier inicial | • Janela de contexto menor (128k tokens). |
| **Modelos Locais (Ollama)** | `llama3.3:70b` ou `deepseek-r1` | **R$ 0,00** (Infra própria) | • 100% privado (dados não saem do servidor)<br>• Conformidade total com LGPD/sigilo médico<br>• Ilimitado | • Exige computador/servidor com GPU potente (ex: Mac M-series com 32GB+ RAM ou servidor com RTX 4090/A100). |
| **Subworkflows n8n** | Qualquer via nós n8n | Conforme chave no n8n | • Execução assíncrona desacoplada<br>• Visualização gráfica do fluxo | • Exige manter uma instância do n8n ativa. |

---

## 4. Dúvida Frequente: Assinatura Mensal vs API

* **A assinatura do Gemini Advanced / ChatGPT Plus cobre a API?**
  * *Não.* As assinaturas mensais são exclusivas para o chat no navegador (`gemini.google.com` ou `chatgpt.com`).
  * Porém, o **Google AI Studio** disponibiliza a mesma inteligência do Gemini via API **100% gratuita** (com limite de 1.500 requisições/dia), sendo ideal para nossa fase de validação e início de operação.

---

## 5. Como Ativar Qualquer uma das Opções no Projeto

Basta abrir o arquivo [`.env`](./.env) e preencher as variáveis da opção escolhida:

### Opção A: Ativar Google Gemini (Custo Zero)
1. Gerar a chave em: [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Inserir no `.env`:
```env
GEMINI_API_KEY=AIzaSy...
GEMINI_MODEL=gemini-1.5-flash
```

### Opção B: Ativar OpenAI (GPT-4o)
1. Gerar a chave em: [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Inserir no `.env`:
```env
OPENAI_API_KEY=sk-proj-...
OPENAI_MODEL=gpt-4o
```

### Opção C: Ativar Modelo Local (Ollama)
1. Instalar Ollama no servidor/computador (`ollama run llama3.3:70b`)
2. Inserir no `.env`:
```env
USE_LOCAL_OLLAMA=true
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.3:70b
```

---

## 6. Recomendação para Próximos Passos

1. **Fase 1 (Validação & Demonstração Imediata)**: Utilizar a chave gratuita do **Google Gemini (AI Studio)** no `.env` para rodar testes completos a custo zero.
2. **Fase 2 (Operação em Escala)**: Avaliar a necessidade de migrar para **GPT-4o** (para redação final de artigos em revistas de altíssimo impacto) ou **Ollama local** caso clientes exijam contratos estritos de privacidade hospitalar.
