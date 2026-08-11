// ============================================================
// محرك الذكاء الاصطناعي (AI Engine)
// مسؤوليته الوحيدة: استدعاء نماذج الذكاء الاصطناعي عبر مزودين مختلفين
// المحرك "غبي": لا يعرف شيئًا عن المنهاج — يتلقى البرومبت الجاهز فقط
// ============================================================

export interface AIProvider {
  name: string;
  /** إكمال محادثة وإرجاع نص الرد */
  complete(params: {
    system: string;
    user: string;
    temperature?: number;
    maxTokens?: number;
    jsonMode?: boolean;
  }): Promise<string>;
}

// ------------------------------------------------------------
// مزود OpenAI (متوافق مع أي API بنفس البنية: Groq, OpenRouter...)
// ------------------------------------------------------------
export class OpenAIProvider implements AIProvider {
  name = "openai";

  constructor(
    private apiKey: string,
    private baseUrl: string = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
    private model: string = process.env.OPENAI_MODEL || "gpt-4o-mini"
  ) {}

  async complete(params: {
    system: string;
    user: string;
    temperature?: number;
    maxTokens?: number;
    jsonMode?: boolean;
  }): Promise<string> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: "system", content: params.system },
          { role: "user", content: params.user },
        ],
        temperature: params.temperature ?? 0.7,
        max_tokens: params.maxTokens ?? 3000,
        ...(params.jsonMode ? { response_format: { type: "json_object" } } : {}),
      }),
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
}

// ------------------------------------------------------------
// المصنع: يبني المزود المناسب حسب المتغيرات البيئية
// ------------------------------------------------------------
export function createAIProvider(): AIProvider | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const providerName = process.env.AI_PROVIDER || "openai";

  switch (providerName) {
    case "openai":
    default:
      return new OpenAIProvider(apiKey);
  }
}

// ------------------------------------------------------------
// واجهة الاستخدام السهلة (تبسيط على المسارات)
// ------------------------------------------------------------
export interface AICompletionParams {
  system: string;
  user: string;
  temperature?: number;
  maxTokens?: number;
  /** وضع JSON: يُجبر النموذج على إرجاع JSON صالح */
  jsonMode?: boolean;
}

/**
 * إرسال طلب إكمال محادثة.
 * تُرجع null إذا لم يتوفر مفتاح API (عندها يستخدم المتصل المحتوى التجريبي).
 */
export async function completeChat(
  params: AICompletionParams
): Promise<string | null> {
  const provider = createAIProvider();
  if (!provider) return null;
  return provider.complete(params);
}

/**
 * إرسال طلب وإرجاع JSON مُحلَّل.
 * تُرجع null عند أي خطأ (المتصل يقرر الخطة البديلة).
 */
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
