// ============================================================
// محرك البيداغوجيا (Pedagogical Engine)
// مسؤوليته: اتخاذ قرارات بيداغوجية حتمية (بدون ذكاء اصطناعي)
// يبني هيكل الدرس: المراحل، عدد الأنشطة، التوقيت، التقويم
// ============================================================
import type {
  LessonKnowledgeObject,
  PedagogicalPlan,
  LessonPhase,
} from "@/engines/types";

/** استخراج عدد الدقائق من نص المدة مثل "4 ساعات" أو "ساعتان" */
export function parseDurationMinutes(duration: string | null | undefined): number {
  if (!duration) return 120; // افتراضي: حصتان
  const text = duration.trim();

  // "4 ساعات" → 240
  const hoursMatch = text.match(/(\d+)\s*(ساعة|سا|h)/i);
  if (hoursMatch) return parseInt(hoursMatch[1], 10) * 60;

  // "ساعتان" → 120 ، "ساعتين" → 120
  if (text.includes("ساعت")) return 120;

  // "45 دقيقة" → 45
  const minMatch = text.match(/(\d+)\s*دقيقة/);
  if (minMatch) return parseInt(minMatch[1], 10);

  return 120;
}

/** تحديد عدد الأنشطة بناءً على التعلمات المستهدفة والمدة */
export function decideActivityCount(knowledge: LessonKnowledgeObject): number {
  const learnings = knowledge.curriculum.targetLearnings?.length || 0;
  const minutes = parseDurationMinutes(knowledge.curriculum.duration);

  // قاعدة: نشاط واحد على الأقل، واثنان كحد أقصى في حصة واحدة
  if (minutes >= 180 && learnings >= 3) return 3;
  if (minutes >= 120) return 2;
  return Math.min(learnings || 1, 2);
}

/** تحديد نوع بنية الدرس حسب المحتوى */
export function decideStructureType(knowledge: LessonKnowledgeObject): PedagogicalPlan["structure"]["type"] {
  const { uploaded } = knowledge;

  // إذا توجد وثائق تجريبية/أنشطة → مسعى استقصائي
  if (uploaded.activities.length > 0 || uploaded.documents.length > 0) {
    return "investigation";
  }
  // إذا توجد كفاءات وموارد فقط → بنية وثائقية
  if (knowledge.curriculum.keyConcepts?.length > 0) {
    return "documentary";
  }
  return "problem_solving";
}

/** توزيع الدقائق على المراحل */
function distributeMinutes(totalMinutes: number, weights: Record<string, number>): Record<string, number> {
  const entries = Object.entries(weights);
  const totalWeight = entries.reduce((s, [, w]) => s + w, 0);
  const result: Record<string, number> = {};
  let allocated = 0;

  entries.forEach(([phase, weight], index) => {
    const minutes = index === entries.length - 1
      ? totalMinutes - allocated // الأخير يأخذ الباقي
      : Math.round((totalMinutes * weight) / totalWeight);
    result[phase] = Math.max(minutes, 5);
    allocated += minutes;
  });

  return result;
}

/**
 * بناء الخطة البيداغوجية الكاملة.
 * كل القرارات حتمية: نفس المدخلات → نفس الخطة.
 */
export function buildPedagogicalPlan(
  knowledge: LessonKnowledgeObject,
  sessionNumber: number = 1
): PedagogicalPlan {
  const c = knowledge.curriculum;
  const totalMinutes = parseDurationMinutes(c.duration);
  const sessionsCount = c.sessionsCount || Math.max(1, Math.round(totalMinutes / 60));
  const activityCount = decideActivityCount(knowledge);
  const structureType = decideStructureType(knowledge);

  // توزيع زمني: انطلاق + فرضيات + أنشطة + حوصلة + تقويم + إدماج
  const weights: Record<string, number> = {
    launch: 1,
    hypothesis: 0.8,
    synthesis: 1.2,
    formative_eval: 1,
    integrative: 1.5,
  };
  for (let i = 1; i <= activityCount; i++) {
    weights[`investigation_${i}`] = 2.2;
  }
  const minutesPerPhase = distributeMinutes(totalMinutes, weights);

  const phases: LessonPhase[] = [
    {
      id: "launch",
      name: "وضعية الانطلاق",
      duration: `${minutesPerPhase.launch} دقيقة`,
      purpose: "تفعيل المكتسبات القبلية وخلق صراع معرفي",
      grouping: "whole_class",
      requiredOutputs: ["startingSituation", "startingQuestions", "problematic"],
    },
    {
      id: "hypothesis",
      name: "صياغة الفرضيات",
      duration: `${minutesPerPhase.hypothesis} دقيقة`,
      purpose: "اقتراح فرضيات قابلة للتحقق",
      grouping: "whole_class",
      requiredOutputs: ["hypotheses"],
    },
  ];

  // الأنشطة حسب العدد المقرر
  const activityTypes = [
    "document_analysis",
    "experimental_analysis",
    "comparative_analysis",
  ];
  for (let i = 1; i <= activityCount; i++) {
    phases.push({
      id: `investigation_${i}` as LessonPhase["id"],
      name: `النشاط ${i}`,
      duration: `${minutesPerPhase[`investigation_${i}`]} دقيقة`,
      purpose: `نشاط استقصائي رقم ${i} لبناء التعلمات`,
      grouping: i % 2 === 0 ? "groups" : "pairs",
      requiredOutputs: ["activity_document", "questions_answers", "partial_conclusion"],
    });
  }

  phases.push(
    {
      id: "synthesis",
      name: "الحوصلة",
      duration: `${minutesPerPhase.synthesis} دقيقة`,
      purpose: "بناء الحوصلة المعرفية من الاستنتاجات الجزئية",
      grouping: "whole_class",
      requiredOutputs: ["summary", "blackboard_content"],
    },
    {
      id: "formative_eval",
      name: "التقويم التكويني",
      duration: `${minutesPerPhase.formative_eval} دقيقة`,
      purpose: "التحقق من اكتساب التعلمات",
      grouping: "individual",
      requiredOutputs: ["evaluation_questions"],
    },
    {
      id: "integrative",
      name: "الوضعية الإدماجية",
      duration: `${minutesPerPhase.integrative} دقيقة`,
      purpose: "توظيف المعارف في وضعية جديدة",
      grouping: "pairs",
      requiredOutputs: ["integrative_situation"],
    },
    {
      id: "remediation",
      name: "الدعم والمعالجة",
      duration: "واجب منزلي",
      purpose: "معالجة الصعوبات وإثراء المتفوقين",
      grouping: "individual",
      requiredOutputs: ["remediation", "enrichment", "homework"],
    }
  );

  return {
    structure: {
      type: structureType,
      phases,
    },
    timing: {
      totalMinutes,
      sessionsCount,
      currentSession: Math.min(Math.max(sessionNumber, 1), sessionsCount),
    },
    activities: {
      count: activityCount,
      types: activityTypes.slice(0, activityCount),
    },
    assessment: {
      formativeQuestions: Math.min(5, 3 + activityCount),
      evaluationCriteria: c.evaluationCriteria || [],
    },
  };
}
