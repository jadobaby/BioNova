// ============================================================
// محرك RAG — التقطيع والفهرسة (Chunking & Indexing)
// مسؤوليته: تقسيم النصوص إلى أجزاء وفهرستها في قاعدة المعرفة
// ============================================================
import { db } from "@/db";
import { knowledgeChunks } from "@/db/schema";

/** تقسيم نص إلى أجزاء (Chunks) بحجم أقصى محدد */
export function chunkText(text: string, maxChunkSize: number = 1000): string[] {
  const paragraphs = text.split(/\n\n+/);
  const chunks: string[] = [];
  let current = "";

  for (const para of paragraphs) {
    if ((current + "\n\n" + para).length > maxChunkSize && current.length > 0) {
      chunks.push(current.trim());
      current = para;
    } else {
      current = current ? current + "\n\n" + para : para;
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks;
}

/** تحديد نوع القطعة بناءً على كلمات مفتاحية (عربية/فرنسية) */
export function detectChunkType(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes("كفاءة") || lower.includes("compétence")) return "competency";
  if (lower.includes("تعلم") || lower.includes("apprentissage")) return "learning";
  if (lower.includes("مورد") || lower.includes("ressource")) return "resource";
  if (lower.includes("نشاط") || lower.includes("activité")) return "activity";
  if (lower.includes("وثيقة") || lower.includes("document")) return "document";
  if (lower.includes("تقويم") || lower.includes("évaluation")) return "evaluation";
  if (lower.includes("مفهوم") || lower.includes("concept")) return "concept";
  return "text";
}

export interface IndexedFileInfo {
  fileId: string;
  textContent: string;
  title: string;
  category: string;
  levelCode: string | null;
  branchCode: string | null;
  lessonTitle: string | null;
}

/** فهرسة ملف مرفوع: تقسيم + تصنيف + تخزين الأجزاء */
export async function indexUploadedFile(
  fileId: string,
  textContent: string,
  title: string,
  category: string,
  levelCode: string | null,
  branchCode: string | null,
  lessonTitle: string | null
): Promise<number> {
  const chunks = chunkText(textContent);

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const chunkTitle = `${title} - جزء ${i + 1}`;

    await db.insert(knowledgeChunks).values({
      fileId,
      source: category,
      sourceTitle: title,
      levelCode,
      branchCode,
      lessonTitle,
      chunkType: detectChunkType(chunk),
      title: chunkTitle,
      content: chunk,
      searchText: `${title} ${chunk}`.slice(0, 2000),
    });
  }

  return chunks.length;
}
