// ============================================================
// محرك RAG — الواجهة الموحدة
// يجمع الاسترجاع من الوثائق + الملفات المرتبطة + بناء الإحالات
// ============================================================
import { retrieveChunks, retrieveRelatedFiles } from "@/engines/rag/retrieval";
import { chunkText, detectChunkType, indexUploadedFile } from "@/engines/rag/chunking";
import { retrieveCurriculumData } from "@/engines/curriculum";
import type { RetrievedContext } from "@/engines/types";

export {
  retrieveChunks,
  retrieveRelatedFiles,
  chunkText,
  detectChunkType,
  indexUploadedFile,
  retrieveCurriculumData,
};

/** الاسترجاع الشامل: المنهاج + الأجزاء + الملفات + الإحالات */
export async function retrieveFullContext(
  levelCode: string,
  branchCode: string,
  lessonTitle: string
): Promise<RetrievedContext> {
  const [curriculum, chunks, relatedFiles] = await Promise.all([
    retrieveCurriculumData(levelCode, branchCode, lessonTitle),
    retrieveChunks(levelCode, branchCode, lessonTitle),
    retrieveRelatedFiles(levelCode, lessonTitle),
  ]);

  // بناء الإحالات (Source Attribution)
  const sources: RetrievedContext["sources"] = [];

  if (curriculum) {
    sources.push(
      { element: "الكفاءة الختامية", source: "المنهاج الرسمي", type: "official" },
      { element: "الكفاءة المرحلية", source: "المنهاج الرسمي", type: "official" },
      { element: "التعلمات المستهدفة", source: "المنهاج الرسمي", type: "official" },
      { element: "الموارد المعرفية", source: "المنهاج الرسمي", type: "official" },
      { element: "المفاهيم الأساسية", source: "المنهاج الرسمي", type: "official" },
      { element: "المكتسبات القبلية", source: "المنهاج الرسمي", type: "official" },
      { element: "معايير التقويم", source: "المنهاج الرسمي", type: "official" }
    );
  }

  for (const chunk of chunks) {
    sources.push({
      element: chunk.title,
      source: chunk.sourceTitle,
      type: "uploaded",
    });
  }

  sources.push(
    { element: "وضعية الانطلاق", source: "إنشاء BioNova AI", type: "ai_generated" },
    { element: "أسئلة النشاطات", source: "إنشاء BioNova AI اعتمادًا على الوثائق الرسمية", type: "ai_generated" },
    { element: "التقويم التكويني", source: "إنشاء BioNova AI وفق الكفاءات", type: "ai_generated" },
    { element: "الوضعية الإدماجية", source: "إنشاء BioNova AI", type: "ai_generated" }
  );

  return { curriculum, chunks, relatedFiles, sources };
}
