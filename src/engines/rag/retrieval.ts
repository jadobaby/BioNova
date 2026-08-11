// ============================================================
// محرك RAG — الاسترجاع (Retrieval)
// مسؤوليته: استرجاع أجزاء المعرفة والملفات المرتبطة من الوثائق المرفوعة
// ============================================================
import { db } from "@/db";
import { knowledgeChunks, libraryFiles } from "@/db/schema";
import { eq, and, or, ilike, desc } from "drizzle-orm";
import type { KnowledgeChunk, RelatedFile } from "@/engines/types";

/** استرجاع أجزاء المعرفة (RAG Chunks) ذات الصلة بالدرس */
export async function retrieveChunks(
  levelCode: string,
  branchCode: string,
  lessonTitle: string
): Promise<KnowledgeChunk[]> {
  try {
    const results = await db
      .select({
        source: knowledgeChunks.source,
        sourceTitle: knowledgeChunks.sourceTitle,
        chunkType: knowledgeChunks.chunkType,
        title: knowledgeChunks.title,
        content: knowledgeChunks.content,
      })
      .from(knowledgeChunks)
      .where(
        or(
          ilike(knowledgeChunks.lessonTitle, `%${lessonTitle}%`),
          ilike(knowledgeChunks.searchText, `%${lessonTitle}%`),
          and(
            eq(knowledgeChunks.levelCode, levelCode),
            ilike(knowledgeChunks.searchText, `%${lessonTitle.split(" ")[0]}%`)
          )
        )
      )
      .orderBy(desc(knowledgeChunks.createdAt))
      .limit(20);

    return results;
  } catch (error) {
    console.error("Retrieve chunks error:", error);
    return [];
  }
}

/** استرجاع ملفات المكتبة المرتبطة بالدرس */
export async function retrieveRelatedFiles(
  levelCode: string,
  lessonTitle: string
): Promise<RelatedFile[]> {
  try {
    const files = await db
      .select({
        id: libraryFiles.id,
        title: libraryFiles.title,
        category: libraryFiles.category,
        description: libraryFiles.description,
      })
      .from(libraryFiles)
      .where(
        or(
          ilike(libraryFiles.lessonTitle, `%${lessonTitle}%`),
          and(
            eq(libraryFiles.levelCode, levelCode),
            ilike(libraryFiles.title, `%${lessonTitle.split(" ")[0]}%`)
          )
        )
      )
      .limit(10);

    return files;
  } catch (error) {
    console.error("Retrieve related files error:", error);
    return [];
  }
}
