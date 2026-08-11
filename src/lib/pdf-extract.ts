// ============================================================
// استخراج النص من ملفات PDF (للفهرسة في RAG)
// يستخدم pdf-parse (إصدار Node الكلاسيكي) الذي يعمل بدون web worker
// ============================================================
// نستورد ملف المكتبة مباشرة (وليس index.js) لأن index.js يشغّل
// اختبارات قراءة ملفات عند الاستيراد في بيئات التجميع (Turbopack/webpack)
import pdf from "pdf-parse/lib/pdf-parse.js";

/**
 * استخراج النص من ملف PDF مُرمَّز بـ base64.
 * تُرجع نصًا فارغًا إذا تعذر الاستخراج (يقع ذلك ضمن معالجة الخطأ).
 */
export async function extractPdfText(base64Data: string): Promise<string> {
  try {
    const buffer = Buffer.from(base64Data, "base64");
    if (buffer.length === 0) return "";

    const data = await pdf(buffer);
    const text = (data.text || "").trim();

    // تحقق بسيط: النص المستخرج يجب أن يكون نصًا مفيدًا
    if (text.length < 10 || text.includes("\ufffd")) {
      return "";
    }
    return text;
  } catch (error) {
    console.error("PDF extraction error:", error);
    return "";
  }
}
