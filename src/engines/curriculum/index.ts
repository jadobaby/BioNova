// ============================================================
// محرك المنهاج (Curriculum Engine)
// مسؤوليته الوحيدة: استرجاع البيانات الرسمية من قاعدة البيانات
// ============================================================
import { db } from "@/db";
import { lessons, units, domains, branches, levels } from "@/db/schema";
import { eq, ilike } from "drizzle-orm";
import type { CurriculumContext } from "@/engines/types";

/**
 * استرجاع بيانات الدرس كاملة من قاعدة بيانات المنهاج الرسمي.
 * تستخدم استعلامات SQL (بدل جلب كل الدروس والفلترة في JavaScript)
 * مما يمنع المسح الكامل للجداول مع الاستفادة من الفهارس.
 */
export async function retrieveCurriculumData(
  levelCode: string,
  branchCode: string,
  lessonTitle: string
): Promise<CurriculumContext | null> {
  try {
    const title = lessonTitle.trim();

    // البحث عن الدرس عبر استعلام SQL مباشر:
    // 1) محاولة التطابق التام أولاً (الأدق)
    // 2) ثم البحث الجزئي ILIKE (يستفيد من فهارس النصوص)
    let [lesson] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.title, title))
      .limit(1);

    if (!lesson) {
      [lesson] = await db
        .select()
        .from(lessons)
        .where(ilike(lessons.title, `%${title}%`))
        .limit(1);
    }

    if (!lesson) return null;

    // جلب الوحدة والمجال والشعبة والمستوى (كلها مفهرسة)
    const [unit] = await db
      .select()
      .from(units)
      .where(eq(units.id, lesson.unitId))
      .limit(1);
    if (!unit) return null;

    const [domain] = await db
      .select()
      .from(domains)
      .where(eq(domains.id, unit.domainId))
      .limit(1);
    if (!domain) return null;

    const [branch] = await db
      .select()
      .from(branches)
      .where(eq(branches.id, domain.branchId))
      .limit(1);
    if (!branch) return null;

    const [level] = await db
      .select()
      .from(levels)
      .where(eq(levels.id, branch.levelId))
      .limit(1);
    if (!level) return null;

    return {
      level: level.name,
      levelCode: level.code,
      branch: branch.fullName,
      branchCode: branch.code,
      domain: domain.name,
      unit: unit.name,
      lesson: lesson.title,
      lessonId: lesson.id,
      duration: lesson.duration || "",
      sessionsCount: lesson.sessionsCount,
      terminalCompetency: unit.terminalCompetency || "",
      stageCompetency: unit.stageCompetency || "",
      targetLearnings: (lesson.targetLearnings as string[]) || [],
      knowledgeResources: (lesson.knowledgeResources as string[]) || [],
      methodResources: (lesson.methodResources as string[]) || [],
      valueResources: (lesson.valueResources as string[]) || [],
      transversalCompetencies: (lesson.transversalCompetencies as string[]) || [],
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
