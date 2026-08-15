/**
 * MetAI Unified LLM Inference Provider
 * Supports: Google Gemini, OpenAI, OpenRouter, Groq, and Local Ollama with JSON Mode
 */

export interface LlmInferenceOptions {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  jsonSchema?: object;
  modelOverride?: string;
}

export interface LlmInferenceResult<T = any> {
  data: T;
  provider: 'gemini' | 'openai' | 'ollama' | 'fallback';
  modelUsed: string;
  rawText: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
  };
}

/**
 * Executes inference using available LLM API keys in .env
 */
export async function generateLlmJson<T = any>(
  options: LlmInferenceOptions,
  fallbackGenerator: () => T | Promise<T>
): Promise<LlmInferenceResult<T>> {
  const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  const ollamaUrl = process.env.OLLAMA_BASE_URL || (process.env.USE_LOCAL_OLLAMA === 'true' ? 'http://localhost:11434' : undefined);

  // 1. Try Google Gemini if configured
  if (geminiKey) {
    try {
      const model = options.modelOverride || process.env.GEMINI_MODEL || 'gemini-1.5-pro';
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: options.systemPrompt }]
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: `${options.userPrompt}\n\nIMPORTANTE: Sua resposta DEVE ser estritamente um objeto JSON válido correspondente ao schema solicitado, sem marcações markdown de código fora do JSON.` }]
            }
          ],
          generationConfig: {
            temperature: options.temperature ?? 0.2,
            response_mime_type: 'application/json'
          }
        })
      });

      if (response.ok) {
        const jsonRes = await response.json();
        const rawText = jsonRes.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = JSON.parse(cleanJsonString(rawText));
        return {
          data: parsed as T,
          provider: 'gemini',
          modelUsed: model,
          rawText
        };
      } else {
        console.warn('[LLM Gemini Error]', await response.text());
      }
    } catch (err) {
      console.warn('[LLM Gemini Exception]', err);
    }
  }

  // 2. Try OpenAI / Groq / OpenRouter if configured
  if (openaiKey) {
    try {
      const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
      const model = options.modelOverride || process.env.OPENAI_MODEL || 'gpt-4o';

      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: options.systemPrompt },
            { role: 'user', content: `${options.userPrompt}\n\nResponda estritamente em formato JSON válido.` }
          ],
          response_format: { type: 'json_object' },
          temperature: options.temperature ?? 0.2
        })
      });

      if (response.ok) {
        const jsonRes = await response.json();
        const rawText = jsonRes.choices?.[0]?.message?.content || '';
        const parsed = JSON.parse(cleanJsonString(rawText));
        return {
          data: parsed as T,
          provider: 'openai',
          modelUsed: model,
          rawText,
          usage: jsonRes.usage
        };
      } else {
        console.warn('[LLM OpenAI Error]', await response.text());
      }
    } catch (err) {
      console.warn('[LLM OpenAI Exception]', err);
    }
  }

  // 3. Try Local Ollama if configured
  if (ollamaUrl) {
    try {
      const model = options.modelOverride || process.env.OLLAMA_MODEL || 'llama3.3:70b';
      const response = await fetch(`${ollamaUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: options.systemPrompt },
            { role: 'user', content: `${options.userPrompt}\n\nResponda em formato JSON estrito.` }
          ],
          format: 'json',
          stream: false
        })
      });

      if (response.ok) {
        const jsonRes = await response.json();
        const rawText = jsonRes.message?.content || '';
        const parsed = JSON.parse(cleanJsonString(rawText));
        return {
          data: parsed as T,
          provider: 'ollama',
          modelUsed: model,
          rawText
        };
      }
    } catch (err) {
      console.warn('[LLM Ollama Exception]', err);
    }
  }

  // 4. Default / Fallback Deterministic Generator
  const fallbackData = await fallbackGenerator();
  return {
    data: fallbackData,
    provider: 'fallback',
    modelUsed: 'MetAI Built-in Scientific Simulator',
    rawText: JSON.stringify(fallbackData, null, 2)
  };
}

/**
 * Cleans markdown backticks from LLM output if present
 */
function cleanJsonString(str: string): string {
  let cleaned = str.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }
  return cleaned.trim();
}
