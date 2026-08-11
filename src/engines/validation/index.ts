// ============================================================
// محرك التحقق (Validation Engine)
// مسؤوليته: التحقق من أن المذكرة المولّدة تلتزم بالمعايير البيداغوجية
// الجزائرية قبل أن يراها الأستاذ. قواعد C/T/P/A من وثيقة التصميم.
// ============================================================
import type {
  CurriculumContext,
  GeneratedLessonPlan,
  RuleResult,
  ValidationReport,
} from "@/engines/types";

interface ValidationInput {
  plan: GeneratedLessonPlan;
  curriculum: CurriculumContext | null;
}

function rule(
  ruleId: string,
  passed: boolean,
  message: string,
  weight: number
): RuleResult {
  return { ruleId, passed, message, weight };
}

function scoreResults(results: RuleResult[]): number {
  if (results.length === 0) return 0;
  const total = results.reduce((s, r) => s + r.weight, 0);
  const earned = results.reduce((s, r) => (r.passed ? s + r.weight : s), 0);
  return earned / total;
}

// ━━━━ قواعد الاكتمال (Completeness) ━━━━
function checkCompleteness(plan: GeneratedLessonPlan): RuleResult[] {
  const lc = (plan.lessonContent || {}) as Record<string, unknown>;
  const results: RuleResult[] = [];

  results.push(rule("C1", !!plan.coverPage?.lessonTitle, "صفحة الغلاف تحمل عنوان الدرس", 1.0));
  results.push(rule("C2", !!plan.curriculumData?.terminalCompetency, "الكفاءة الختامية موجودة", 1.0));
  results.push(rule("C3", !!plan.curriculumData?.stageCompetency, "الكفاءة المرحلية موجودة", 1.0));
  results.push(rule("C4", (plan.curriculumData?.targetLearnings?.length || 0) >= 2, "التعلمات المستهدفة (≥ 2)", 1.0));
  results.push(rule("C5", (plan.curriculumData?.knowledgeResources?.length || 0) > 0, "الموارد المعرفية موجودة", 0.8));
  results.push(rule("C6", !!lc.startingSituation, "وضعية الانطلاق موجودة", 1.0));
  results.push(rule("C7", !!lc.problematic, "الإشكالية موجودة", 1.0));
  results.push(rule("C8", Array.isArray(lc.hypotheses) && (lc.hypotheses as unknown[]).length >= 2, "الفرضيات (≥ 2)", 0.8));
  results.push(rule("C9", Array.isArray(lc.activities) && (lc.activities as unknown[]).length >= 1, "الأنشطة (≥ 1)", 1.0));
  results.push(rule("C10", Array.isArray(lc.activities) && (lc.activities as unknown[]).every((a) => a && typeof a === "object" && "document" in (a as object)), "كل نشاط له وثيقة مرجعية", 0.9));
  results.push(rule("C11", Array.isArray(lc.activities) && (lc.activities as unknown[]).every((a) => Array.isArray((a as { questions?: unknown[] }).questions) && (a as { questions: unknown[] }).questions.length >= 3), "كل نشاط له أسئلة (≥ 3)", 0.9));
  results.push(rule("C12", Array.isArray(lc.activities) && (lc.activities as unknown[]).every((a) => (a as { rows?: unknown[] }).rows && (a as { rows: unknown[] }).rows.length > 0), "كل نشاط له جدول أدوار", 0.9));
  results.push(rule("C13", !!lc.summary, "الحوصلة موجودة", 1.0));
  results.push(rule("C14", Array.isArray(lc.formativeEvaluation) && (lc.formativeEvaluation as unknown[]).length >= 3, "التقويم التكويني (≥ 3 أسئلة)", 1.0));
  results.push(rule("C15", !!lc.integrativeSituation, "الوضعية الإدماجية موجودة", 0.8));
  results.push(rule("C16", !!lc.remediation, "الدعم والمعالجة موجود", 0.7));
  results.push(rule("C17", !!lc.enrichment, "الإثراء موجود", 0.6));
  results.push(rule("C18", !!lc.homework, "الواجب المنزلي موجود", 0.7));
  results.push(rule("C19", !!lc.blackboard && typeof lc.blackboard === "object" && "title" in (lc.blackboard as object), "محتوى السبورة موجود", 0.5));

  return results;
}

// ━━━━ قواعد المصطلحات (Terminology) ━━━━
function checkTerminology(plan: GeneratedLessonPlan): RuleResult[] {
  const lc = plan.lessonContent || {};
  const contentText = JSON.stringify(lc) || "";
  const concepts = plan.curriculumData?.keyConcepts || [];
  const results: RuleResult[] = [];

  // T1: المفاهيم الأساسية واردة في المحتوى
  const present = concepts.filter((c) => contentText.includes(c.ar));
  results.push(rule("T1", present.length >= Math.min(concepts.length, 2), `المفاهيم الأساسية واردة (${present.length}/${Math.min(concepts.length, 2)})`, 1.0));

  // T2: المصطلحات الفرنسية بين قوسين بعد العربية
  const frCount = (contentText.match(/\([A-Za-zÀ-ÿ][^)]*\)/g) || []).length;
  results.push(rule("T2", frCount >= 3, `مصطلحات فرنسية بين قوسين (${frCount} ≥ 3)`, 0.8));

  // T3: لا توجد مصطلحات مخترعة — نص تجريبي يُعلَّم بوضوح
  const demoMarked = lc.remediation !== "نشاط علاجي للمتعثرين" || contentText.includes("BioNova");
  results.push(rule("T3", demoMarked, "المحتوى غير التجريبي مُعلَّم", 0.6));

  return results;
}

// ━━━━ قواعد البيداغوجيا (Pedagogy) ━━━━
function checkPedagogy(plan: GeneratedLessonPlan): RuleResult[] {
  const lc = plan.lessonContent || {};
  const results: RuleResult[] = [];

  // P1: المسعى العلمي (ملاحظة → إشكالية → فرضيات → استقصاء → استنتاج)
  const hasProblematic = !!lc.problematic;
  const hasHypotheses = Array.isArray(lc.hypotheses) && (lc.hypotheses as unknown[]).length >= 2;
  const hasActivities = Array.isArray(lc.activities) && (lc.activities as unknown[]).length >= 1;
  const hasSummary = !!lc.summary;
  results.push(rule("P1", hasProblematic && hasHypotheses && hasActivities && hasSummary, "المسعى العلمي متبع", 1.0));

  // P2: معايير تقويم بالكفاءات
  results.push(rule("P2", !!plan.curriculumData?.evaluationCriteria?.length, "معايير تقويم الكفاءات مستعملة", 0.9));

  // P3: مدة الأنشطة ضمن المدة الكلية
  const planPhases = plan.pedagogicalPlan?.structure.phases || [];
  const hasTiming = planPhases.every((p) => p.duration);
  results.push(rule("P3", hasTiming, "توقيت الأنشطة محدّد", 0.7));

  // P4: دور الأستاذ موجه لا ملقّن
  const rowsText = JSON.stringify(lc.activities) || "";
  const hasGuideRole = /يوجه|يرشد|يساعد|يحفز/.test(rowsText);
  results.push(rule("P4", hasGuideRole, "دور الأستاذ موجّه (لا ملقّن)", 0.8));

  // P5: أفعال نشطة للمتعلم
  const hasActiveVerbs = /يلاحظ|يحلل|يستنتج|يجرب|يقارن/.test(rowsText);
  results.push(rule("P5", hasActiveVerbs, "أفعال نشطة للمتعلم (يلاحظ، يحلل، يستنتج)", 0.8));

  // P6: الوضعية الإدماجية كاملة (سياق + سند + تعليمة + معايير)
  const integ = lc.integrativeSituation as Record<string, unknown> | undefined;
  const integComplete = !!integ && !!integ.context && !!integ.support && !!integ.task;
  results.push(rule("P6", integComplete, "الوضعية الإدماجية: سياق + سند + تعليمة", 0.8));

  return results;
}

// ━━━━ قواعد الانسجام مع المنهاج (Alignment) ━━━━
function checkAlignment(plan: GeneratedLessonPlan, curriculum: CurriculumContext | null): RuleResult[] {
  const lc = plan.lessonContent || {};
  const contentText = JSON.stringify(lc) || "";
  const results: RuleResult[] = [];

  if (!curriculum) {
    results.push(rule("A1", false, "لا يوجد بيانات منهاج للمقارنة", 1.0));
    return results;
  }

  // A1: الكفاءات مطابقة لقاعدة البيانات
  const terminalMatch = !curriculum.terminalCompetency || contentText.includes(curriculum.terminalCompetency.slice(0, 30));
  results.push(rule("A1", terminalMatch, "الكفاءة الختامية مطابقة للمنهاج", 1.0));

  // A2: التعلمات المستهدفة مغطاة بالأنشطة
  const activities = (lc.activities as unknown[]) || [];
  const covered = curriculum.targetLearnings.filter((t) =>
    activities.some((a) => JSON.stringify(a).includes(t.slice(0, 15)))
  );
  results.push(rule("A2", covered.length >= Math.min(curriculum.targetLearnings.length, 1), `التعلمات مغطاة بالأنشطة (${covered.length})`, 1.0));

  // A3: أسئلة التقويم تغطي التعلمات
  const evalText = JSON.stringify(lc.formativeEvaluation) || "";
  const evalCovered = curriculum.targetLearnings.filter((t) => evalText.includes(t.slice(0, 15)));
  results.push(rule("A3", evalCovered.length >= Math.min(curriculum.targetLearnings.length, 1), `التقويم يغطي التعلمات (${evalCovered.length})`, 0.9));

  // A4: المكتسبات القبلية مذكورة
  results.push(rule("A4", curriculum.prerequisites?.length === 0 || contentText.includes("مكتسب"), "المكتسبات القبلية معتبرة", 0.7));

  return results;
}

/**
 * التحقق الكامل من المذكرة المولّدة.
 * تُرجع تقريرًا بدرجة 0-10 وقرار النجاح (≥ 7).
 */
export function validateLessonPlan(input: ValidationInput): ValidationReport {
  const { plan, curriculum } = input;

  const completeness = checkCompleteness(plan);
  const terminology = checkTerminology(plan);
  const pedagogy = checkPedagogy(plan);
  const alignment = checkAlignment(plan, curriculum);

  const allResults = [...completeness, ...terminology, ...pedagogy, ...alignment];
  const score = Math.round(scoreResults(allResults) * 10 * 10) / 10;

  const suggestions = allResults
    .filter((r) => !r.passed)
    .map((r) => `❌ ${r.message}`);

  return {
    score,
    passed: score >= 7.0,
    results: { completeness, terminology, pedagogy, alignment },
    suggestions,
  };
}
