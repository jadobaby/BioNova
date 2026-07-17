import { db } from "@/db";
import { knowledgeChunks, libraryFiles, lessons, units, domains, branches, levels } from "@/db/schema";
import { eq, and, or, ilike, asc, desc } from "drizzle-orm";

// ============================================================
// محرك RAG (Retrieval-Augmented Generation) لـ BioNova
// يسترجع المعرفة من قاعدة البيانات + الملفات المرفوعة
// ثم يرسلها للذكاء الاصطناعي لبناء المذكرة
// ============================================================

export interface RetrievedContext {
  // من قاعدة بيانات المنهاج
  curriculum: {
    level: string;
    branch: string;
    domain: string;
    unit: string;
    lesson: string;
    duration: string;
    terminalCompetency: string;
    stageCompetency: string;
    targetLearnings: string[];
    knowledgeResources: string[];
    methodResources: string[];
    valueResources: string[];
    prerequisites: string[];
    keyConcepts: { ar: string; fr: string; definition?: string }[];
    objectives: string[];
    indicators: string[];
    pedagogicalTools: string[];
    evaluationCriteria: string[];
  } | null;

  // من الملفات المرفوعة (RAG chunks)
  chunks: {
    source: string;
    sourceTitle: string;
    chunkType: string;
    title: string;
    content: string;
  }[];

  // من ملفات المكتبة المرتبطة
  relatedFiles: {
    id: string;
    title: string;
    category: string;
    description: string | null;
  }[];

  // الإحالات
  sources: {
    element: string;
    source: string;
    type: "official" | "ai_generated";
  }[];
}

// === 1. استرجاع بيانات المنهاج من قاعدة البيانات ===
export async function retrieveCurriculumData(
  levelCode: string, branchCode: string, lessonTitle: string
): Promise<RetrievedContext["curriculum"]> {
  try {
    // البحث عن الدرس
    const allLessons = await db.select().from(lessons);
    const lesson = allLessons.find(l => {
      const title = l.title.trim();
      return title === lessonTitle.trim() || title.includes(lessonTitle.trim()) || lessonTitle.trim().includes(title);
    });

    if (!lesson) return null;

    // جلب الوحدة والمجال والشعبة والمستوى
    const [unit] = await db.select().from(units).where(eq(units.id, lesson.unitId)).limit(1);
    if (!unit) return null;

    const [domain] = await db.select().from(domains).where(eq(domains.id, unit.domainId)).limit(1);
    if (!domain) return null;

    const [branch] = await db.select().from(branches).where(eq(branches.id, domain.branchId)).limit(1);
    if (!branch) return null;

    const [level] = await db.select().from(levels).where(eq(levels.id, branch.levelId)).limit(1);
    if (!level) return null;

    return {
      level: level.name,
      branch: branch.fullName,
      domain: domain.name,
      unit: unit.name,
      lesson: lesson.title,
      duration: lesson.duration || "",
      terminalCompetency: unit.terminalCompetency || "",
      stageCompetency: unit.stageCompetency || "",
      targetLearnings: (lesson.targetLearnings as string[]) || [],
      knowledgeResources: (lesson.knowledgeResources as string[]) || [],
      methodResources: (lesson.methodResources as string[]) || [],
      valueResources: (lesson.valueResources as string[]) || [],
      prerequisites: (lesson.prerequisites as string[]) || [],
      keyConcepts: (lesson.keyConcepts as { ar: string; fr: string; definition?: string }[]) || [],
      objectives: (lesson.objectives as string[]) || [],
      indicators: (lesson.indicators as string[]) || [],
      pedagogicalTools: (lesson.pedagogicalTools as string[]) || [],
      evaluationCriteria: (lesson.evaluationCriteria as string[]) || [],
    };
  } catch (error) {
    console.error("Retrieve curriculum error:", error);
    return null;
  }
}

// === 2. استرجاع الأجزاء المعرفية (RAG Chunks) ===
export async function retrieveChunks(
  levelCode: string, branchCode: string, lessonTitle: string
): Promise<RetrievedContext["chunks"]> {
  try {
    // بحث بعنوان الدرس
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

// === 3. استرجاع الملفات المرتبطة ===
export async function retrieveRelatedFiles(
  levelCode: string, lessonTitle: string
): Promise<RetrievedContext["relatedFiles"]> {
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

// === 4. الاسترجاع الشامل ===
export async function retrieveFullContext(
  levelCode: string, branchCode: string, lessonTitle: string
): Promise<RetrievedContext> {
  const [curriculum, chunks, relatedFiles] = await Promise.all([
    retrieveCurriculumData(levelCode, branchCode, lessonTitle),
    retrieveChunks(levelCode, branchCode, lessonTitle),
    retrieveRelatedFiles(levelCode, lessonTitle),
  ]);

  // بناء الإحالات
  const sources: RetrievedContext["sources"] = [];

  if (curriculum) {
    sources.push(
      { element: "الكفاءة الختامية", source: "المنهاج الرسمي", type: "official" },
      { element: "الكفاءة المرحلية", source: "المنهاج الرسمي", type: "official" },
      { element: "التعلمات المستهدفة", source: "المنهاج الرسمي", type: "official" },
      { element: "الموارد المعرفية", source: "المنهاج الرسمي", type: "official" },
      { element: "المفاهيم الأساسية", source: "المنهاج الرسمي", type: "official" },
      { element: "المكتسبات القبلية", source: "المنهاج الرسمي", type: "official" },
      { element: "معايير التقويم", source: "المنهاج الرسمي", type: "official" },
    );
  }

  for (const chunk of chunks) {
    sources.push({
      element: chunk.title,
      source: chunk.sourceTitle,
      type: "official",
    });
  }

  sources.push(
    { element: "وضعية الانطلاق", source: "إنشاء BioNova AI", type: "ai_generated" },
    { element: "أسئلة النشاطات", source: "إنشاء BioNova AI اعتمادًا على الوثائق الرسمية", type: "ai_generated" },
    { element: "التقويم التكويني", source: "إنشاء BioNova AI وفق الكفاءات", type: "ai_generated" },
    { element: "الوضعية الإدماجية", source: "إنشاء BioNova AI", type: "ai_generated" },
  );

  return { curriculum, chunks, relatedFiles, sources };
}

// === 5. بناء Prompt الذكاء الاصطناعي من السياق المسترجع ===
export function buildRAGPrompt(context: RetrievedContext, teacherName: string, institution: string): string {
  let prompt = `أنت نظام BioNova الخبير. مهمتك إنشاء مذكرة تعليمية احترافية.

⚠️ قواعد صارمة:
1. استخدم فقط المعلومات المقدمة أدناه من المراجع الرسمية
2. لا تختلق كفاءات أو موارد أو مفاهيم غير موجودة في البيانات
3. الأنشطة والأسئلة يجب أن تكون مبنية على الوثائق الرسمية
4. أرفق مصدر كل معلومة

`;

  if (context.curriculum) {
    const c = context.curriculum;
    prompt += `
═══════════════════════════════════════
📋 بيانات المنهاج الرسمي (مصدر: المنهاج الوطني)
═══════════════════════════════════════
المستوى: ${c.level}
الشعبة: ${c.branch}
المجال: ${c.domain}
الوحدة: ${c.unit}
الدرس: ${c.lesson}
المدة: ${c.duration}

الكفاءة الختامية: ${c.terminalCompetency}
الكفاءة المرحلية: ${c.stageCompetency}

التعلمات المستهدفة:
${c.targetLearnings.map((t, i) => `${i + 1}. ${t}`).join("\n")}

الموارد المعرفية:
${c.knowledgeResources.map(r => `- ${r}`).join("\n")}

الموارد المنهجية:
${c.methodResources.map(r => `- ${r}`).join("\n")}

المفاهيم الأساسية:
${c.keyConcepts.map(k => `- ${k.ar} (${k.fr})${k.definition ? `: ${k.definition}` : ""}`).join("\n")}

المكتسبات القبلية:
${c.prerequisites.map(p => `- ${p}`).join("\n")}

معايير التقويم:
${c.evaluationCriteria.map(e => `- ${e}`).join("\n")}
`;
  }

  if (context.chunks.length > 0) {
    prompt += `
═══════════════════════════════════════
📖 معلومات من الوثائق الرسمية المرفوعة
═══════════════════════════════════════
`;
    for (const chunk of context.chunks) {
      prompt += `
--- [${chunk.sourceTitle}] - ${chunk.title} ---
${chunk.content}
`;
    }
  }

  if (context.relatedFiles.length > 0) {
    prompt += `
═══════════════════════════════════════
📁 ملفات مرتبطة متوفرة في المكتبة
═══════════════════════════════════════
${context.relatedFiles.map(f => `- ${f.title} (${f.category})${f.description ? `: ${f.description}` : ""}`).join("\n")}
`;
  }

  prompt += `
═══════════════════════════════════════
📝 المطلوب: إنشاء مذكرة تعليمية كاملة
═══════════════════════════════════════
الأستاذ: ${teacherName}
المؤسسة: ${institution}

أنشئ مذكرة تحتوي على:
1. وضعية انطلاق مشوقة مرتبطة بالحياة اليومية
2. أسئلة الانطلاق (5 أسئلة)
3. الإشكالية
4. الفرضيات (3-4 فرضيات)
5. نشاطين على الأقل، كل نشاط يحتوي على:
   - عنوان النشاط
   - الوثيقة المستخدمة (من الوثائق الرسمية أعلاه)
   - 4-5 أسئلة مع الأجوبة الكاملة والمفصلة علميًا
   - جدول (الزمن | نشاط الأستاذ المفصل | نشاط المتعلم المفصل | الوسائل | التقويم)
   - الاستنتاج الجزئي
6. الحوصلة
7. محتوى السبورة
8. التقويم التكويني (5 أسئلة مع أجوبة)
9. وضعية إدماجية كاملة
10. أخطاء المتعلمين الشائعة مع التصحيح والمعالجة
11. الدعم والإثراء
12. الواجب المنزلي

أجب بصيغة JSON.`;

  return prompt;
}

// === 6. تقسيم ملف نصي إلى أجزاء (Chunking) ===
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

// === 7. فهرسة ملف مرفوع ===
export async function indexUploadedFile(
  fileId: string, textContent: string, title: string,
  category: string, levelCode: string | null,
  branchCode: string | null, lessonTitle: string | null
) {
  const chunks = chunkText(textContent);

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const chunkTitle = `${title} - جزء ${i + 1}`;

    // تحديد نوع المحتوى
    let chunkType = "text";
    const lower = chunk.toLowerCase();
    if (lower.includes("كفاءة") || lower.includes("compétence")) chunkType = "competency";
    else if (lower.includes("تعلم") || lower.includes("apprentissage")) chunkType = "learning";
    else if (lower.includes("مورد") || lower.includes("ressource")) chunkType = "resource";
    else if (lower.includes("نشاط") || lower.includes("activité")) chunkType = "activity";
    else if (lower.includes("وثيقة") || lower.includes("document")) chunkType = "document";
    else if (lower.includes("تقويم") || lower.includes("évaluation")) chunkType = "evaluation";
    else if (lower.includes("مفهوم") || lower.includes("concept")) chunkType = "concept";

    await db.insert(knowledgeChunks).values({
      fileId,
      source: category,
      sourceTitle: title,
      levelCode,
      branchCode,
      lessonTitle,
      chunkType,
      title: chunkTitle,
      content: chunk,
      searchText: `${title} ${chunk}`.slice(0, 2000),
    });
  }

  return chunks.length;
}
