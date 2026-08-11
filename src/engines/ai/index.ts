// ============================================================
// محرك الذكاء الاصطناعي (AI Engine)
// مسؤوليته الوحيدة: استدعاء نماذج الذكاء الاصطناعي عبر مزودين مختلفين
// المحرك "غبي": لا يعرف شيئًا عن المنهاج — يتلقى البرومبت الجاهز فقط
//
// المزودون المدعومون:
//   - OpenAI (افتراضي) — يتطلب OPENAI_API_KEY
//   - Groq — مجاني وسريع (Llama/DeepSeek) — يتطلب GROQ_API_KEY
//     كلاهما متوافق مع بنية chat/completions (بما فيها SSE)
// ============================================================

export interface AIProvider {
  name: string;
  /** إكمال محادثة وإرجاع نص الرد كاملاً */
  complete(params: {
    system: string;
    user: string;
    temperature?: number;
    maxTokens?: number;
    jsonMode?: boolean;
  }): Promise<string>;

  /** بث نص الرد تدريجيًا عبر معالج أجزاء */
  stream(params: {
    system: string;
    user: string;
    temperature?: number;
    maxTokens?: number;
    onChunk: (delta: string) => void;
    signal?: AbortSignal;
  }): Promise<void>;
}

// ------------------------------------------------------------
// فئة أساسية مشتركة لمزودي chat/completions (OpenAI-compatible)
// ------------------------------------------------------------
interface ChatCompletionsOptions {
  apiKey: string;
  baseUrl: string;
  model: string;
}

abstract class ChatCompletionsProvider implements AIProvider {
  abstract name: string;

  constructor(protected opts: ChatCompletionsOptions) {}

  protected buildBody(params: {
    system: string;
    user: string;
    temperature?: number;
    maxTokens?: number;
    jsonMode?: boolean;
    stream?: boolean;
  }) {
    return JSON.stringify({
      model: this.opts.model,
      messages: [
        { role: "system", content: params.system },
        { role: "user", content: params.user },
      ],
      temperature: params.temperature ?? 0.7,
      max_tokens: params.maxTokens ?? 3000,
      stream: params.stream ?? false,
      ...(params.jsonMode ? { response_format: { type: "json_object" } } : {}),
    });
  }

  async complete(params: {
    system: string;
    user: string;
    temperature?: number;
    maxTokens?: number;
    jsonMode?: boolean;
  }): Promise<string> {
    const response = await fetch(`${this.opts.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.opts.apiKey}`,
      },
      body: this.buildBody(params),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(`AI provider error (${response.status}): ${errorText.slice(0, 300)}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== "string") {
      throw new Error("AI provider returned empty response");
    }
    return content;
  }

  async stream(params: {
    system: string;
    user: string;
    temperature?: number;
    maxTokens?: number;
    onChunk: (delta: string) => void;
    signal?: AbortSignal;
  }): Promise<void> {
    const response = await fetch(`${this.opts.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.opts.apiKey}`,
      },
      body: this.buildBody({ ...params, stream: true }),
      signal: params.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(`AI stream error (${response.status}): ${errorText.slice(0, 300)}`);
    }

    if (!response.body) {
      throw new Error("AI provider returned no stream body");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE: الأسطر تبدأ بـ "data: " وتنتهي بـ "\n\n"
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;

          const payload = trimmed.slice(5).trim();
          if (payload === "[DONE]") return;

          try {
            const json = JSON.parse(payload);
            const delta = json.choices?.[0]?.delta?.content;
            if (typeof delta === "string" && delta.length > 0) {
              params.onChunk(delta);
            }
          } catch {
            // جزء غير مكتمل — نتجاهله
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }
}

// ------------------------------------------------------------
// مزود OpenAI
// ------------------------------------------------------------
export class OpenAIProvider extends ChatCompletionsProvider {
  name = "openai";

  constructor(apiKey: string) {
    super({
      apiKey,
      baseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    });
  }
}

// ------------------------------------------------------------
// مزود Groq (مجاني — نماذج Llama/DeepSeek/Mixtral سريعة)
// ------------------------------------------------------------
export class GroqProvider extends ChatCompletionsProvider {
  name = "groq";

  constructor(apiKey: string) {
    super({
      apiKey,
      baseUrl: "https://api.groq.com/openai/v1",
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    });
  }
}

// ------------------------------------------------------------
// المصنع: يبني المزود المناسب حسب المتغيرات البيئية
// الأولوية: Groq إن وُجد (مجاني)، وإلا OpenAI
// ------------------------------------------------------------
export function createAIProvider(): AIProvider | null {
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) return new GroqProvider(groqKey);

  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) return new OpenAIProvider(openaiKey);

  return null;
}

// ------------------------------------------------------------
// واجهات الاستخدام السهلة
// ------------------------------------------------------------
export interface AICompletionParams {
  system: string;
  user: string;
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
}

/** إكمال محادثة. تُرجع null إذا لم يتوفر مفتاح API أو فشل */
export async function completeChat(
  params: AICompletionParams
): Promise<string | null> {
  const provider = createAIProvider();
  if (!provider) return null;
  try {
    return await provider.complete(params);
  } catch (error) {
    console.error("AI completion error:", error);
    return null;
  }
}

/** إكمال محادثة وإرجاع JSON مُحلَّل (null عند الفشل) */
export async function completeChatJSON(
  params: AICompletionParams
): Promise<Record<string, unknown> | null> {
  try {
    const content = await completeChat({ ...params, jsonMode: true });
    if (!content) return null;
    return JSON.parse(content) as Record<string, unknown>;
  } catch (error) {
    console.error("AI JSON completion error:", error);
    return null;
  }
}

/** هل يتوفر مزود ذكاء اصطناعي؟ */
export function hasAIProvider(): boolean {
  return !!process.env.GROQ_API_KEY || !!process.env.OPENAI_API_KEY;
}
