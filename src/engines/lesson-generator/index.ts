// ============================================================
// مولد الدروس (Lesson Generator) — المنسّق (Orchestrator)
// نقطة الدخول الوحيدة لتوليد المذكرات. ينسّق المحركات بالتسلسل:
// منهاج → RAG → معرفة → بيداغوجيا → برومبت → AI → تحقق → تجميع
// ============================================================
import { retrieveCurriculumData } from "@/engines/curriculum";
import { retrieveFullContext } from "@/engines/rag";
import { buildKnowledgeObject } from "@/engines/knowledge";
import { buildPedagogicalPlan } from "@/engines/pedagogical";
import { buildRAGPrompt } from "@/engines/prompt";
import { completeChatJSON } from "@/engines/ai";
import { validateLessonPlan } from "@/engines/validation";
import type {
  CurriculumContext,
  GeneratedLessonPlan,
  LessonKnowledgeObject,
  PedagogicalPlan,
  RetrievedContext,
} from "@/engines/types";

export interface GenerateLessonInput {
  levelCode: string;
  branchCode: string;
  lessonTitle: string;
  teacherName?: string;
  institution?: string;
  schoolYear?: string;
  sessionNumber?: number;
}

export interface GenerateLessonResult {
  lessonPlan: GeneratedLessonPlan;
  context: {
    chunksCount: number;
    filesCount: number;
    sources: RetrievedContext["sources"];
  };
  pipeline: {
    curriculumFound: boolean;
    knowledgeAssembled: boolean;
    pedagogicalPlan: boolean;
    aiUsed: boolean;
    validationPassed: boolean | null;
  };
}

// ━━━━ المولد الرئيسي: المسار الكامل ━━━━
export async function generateLesson(input: GenerateLessonInput): Promise<GenerateLessonResult> {
  const {
    levelCode, branchCode, lessonTitle,
    teacherName = "", institution = "",
    schoolYear = `${new Date().getFullYear()}/${new Date().getFullYear() + 1}`,
    sessionNumber = 1,
  } = input;

  // الخطوة 1+2: المنهاج + RAG (بالتوازي)
  const [curriculum, ragContext] = await Promise.all([
    retrieveCurriculumData(levelCode, branchCode, lessonTitle),
    retrieveFullContext(levelCode, branchCode, lessonTitle),
  ]);

  // الخطوة 3: محرك المعرفة (لا يمكن التوليد بدون منهاج)
  let knowledge: LessonKnowledgeObject | null = null;
  if (curriculum) {
    knowledge = buildKnowledgeObject({
      curriculum,
      chunks: ragContext.chunks,
      relatedFiles: ragContext.relatedFiles,
      sources: ragContext.sources,
    });
  }

  // الخطوة 4: الخطة البيداغوجية (حتمية)
  let pedagogicalPlan: PedagogicalPlan | null = null;
  if (knowledge) {
    pedagogicalPlan = buildPedagogicalPlan(knowledge, sessionNumber);
  }

  // الخطوة 5+6: البرومبت + الذكاء الاصطناعي
  let aiContent: Record<string, unknown> | null = null;
  if (knowledge && pedagogicalPlan) {
    try {
      const ragPrompt = buildRAGPrompt({
        knowledge,
        pedagogicalPlan,
        teacherName,
        institution,
      });
      aiContent = await completeChatJSON({
        system:
          "أنت نظام BioNova الخبير لإنشاء المذكرات التعليمية وفق المقاربة بالكفاءات الجزائرية. أجب دائمًا بصيغة JSON صالحة.",
        user: ragPrompt,
        maxTokens: 4000,
      });
    } catch (e) {
      console.error("AI generation error:", e);
    }
  }

  // الخطوة 7+8: التجميع ثم التحقق
  const lessonPlan = buildLessonPlan({
    knowledge,
    pedagogicalPlan,
    aiContent,
    info: {
      teacherName: teacherName || "الأستاذ(ة)",
      institution: institution || "المؤسسة التعليمية",
      schoolYear,
      sessionNumber,
    },
    ragContext,
  });

  const validation = lessonPlan.curriculumData
    ? validateLessonPlan({ plan: lessonPlan, curriculum })
    : null;

  if (validation) {
    lessonPlan.validation = validation;
  }

  return {
    lessonPlan,
    context: {
      chunksCount: ragContext.chunks.length,
      filesCount: ragContext.relatedFiles.length,
      sources: ragContext.sources,
    },
    pipeline: {
      curriculumFound: !!curriculum,
      knowledgeAssembled: !!knowledge,
      pedagogicalPlan: !!pedagogicalPlan,
      aiUsed: !!aiContent,
      validationPassed: validation ? validation.passed : null,
    },
  };
}

// ━━━━ التجميع (Assembly) ━━━━
function buildLessonPlan(params: {
  knowledge: LessonKnowledgeObject | null;
  pedagogicalPlan: PedagogicalPlan | null;
  aiContent: Record<string, unknown> | null;
  info: { teacherName: string; institution: string; schoolYear: string; sessionNumber: number };
  ragContext: RetrievedContext;
}): GeneratedLessonPlan {
  const { knowledge, pedagogicalPlan, aiContent, info, ragContext } = params;
  const c = knowledge?.curriculum || null;
  const ai = aiContent || {};

  return {
    coverPage: {
      institution: info.institution,
      teacherName: info.teacherName,
      subject: "علوم الطبيعة والحياة",
      level: c?.level || "",
      branch: c?.branch || "",
      schoolYear: info.schoolYear,
      domain: c?.domain || "",
      unit: c?.unit || "",
      lessonTitle: c?.lesson || "",
      duration: c?.duration || "",
      sessionNumber: info.sessionNumber,
    },
    curriculumData: c ? {
      terminalCompetency: c.terminalCompetency,
      stageCompetency: c.stageCompetency,
      targetLearnings: c.targetLearnings,
      knowledgeResources: c.knowledgeResources,
      methodResources: c.methodResources,
      valueResources: c.valueResources,
      prerequisites: c.prerequisites,
      keyConcepts: c.keyConcepts,
      objectives: c.objectives,
      indicators: c.indicators,
      pedagogicalTools: c.pedagogicalTools,
      evaluationCriteria: c.evaluationCriteria,
    } : null,
    lessonContent: {
      startingSituation: getString(ai, "startingSituation", generateDefaultSituation(c?.lesson || "")),
      startingQuestions: getArray(ai, "startingQuestions", generateDefaultQuestions(c?.lesson || "")),
      problematic: getString(ai, "problematic", `ما هي آليات ${c?.lesson || ""}؟`),
      hypotheses: getArray(ai, "hypotheses", ["فرضية أولى", "فرضية ثانية"]),
      activities: getArray(ai, "activities", generateDefaultActivities(c)),
      summary: getString(ai, "summary", `حوصلة درس ${c?.lesson || ""}`),
      blackboard: {
        title: c?.lesson || "",
        problematic: getString(ai, "problematic", ""),
        concepts: c?.keyConcepts?.map((k) => `${k.ar} (${k.fr})`) || [],
        conclusion: getString(ai, "conclusion", ""),
        summary: c?.keyConcepts?.map((k) => k.definition || k.ar) || [],
      },
      formativeEvaluation: getArray(ai, "formativeEvaluation", generateDefaultEvaluation(c)),
      integrativeSituation: ai.integrativeSituation || generateDefaultIntegrative(c),
      commonErrors: getArray(ai, "commonErrors", []),
      remediation: getString(ai, "remediation", "نشاط علاجي للمتعثرين"),
      enrichment: getString(ai, "enrichment", "نشاط إثرائي للمتفوقين"),
      homework: getString(ai, "homework", "الواجب المنزلي"),
    },
    sources: ragContext.sources,
    ragInfo: {
      chunksUsed: ragContext.chunks.length,
      filesFound: ragContext.relatedFiles.length,
      hasCurriculum: !!ragContext.curriculum,
    },
    pedagogicalPlan: pedagogicalPlan || undefined,
  };
}

// ━━━━ أدوات مساعدة ━━━━
function getString(obj: Record<string, unknown>, key: string, fallback: string): string {
  const val = obj[key];
  return typeof val === "string" ? val : fallback;
}

function getArray(obj: Record<string, unknown>, key: string, fallback: unknown[]): unknown[] {
  const val = obj[key];
  return Array.isArray(val) ? val : fallback;
}

function generateDefaultSituation(lesson: string): string {
  return `في إطار دراسة ${lesson}، لاحظ أحد المتعلمين ظاهرة أثارت فضوله العلمي. فتساءل عن الآليات المتحكمة فيها وطلب من أستاذه تفسيرًا علميًا.`;
}

function generateDefaultQuestions(lesson: string): string[] {
  return [
    `ما المقصود بـ${lesson}؟`,
    "ما الأعضاء والعناصر المتدخلة؟",
    "كيف تتم هذه العملية؟",
    "ما أهميتها في العضوية؟",
  ];
}

function generateDefaultActivities(c: CurriculumContext | null): unknown[] {
  if (!c) return [];
  return c.targetLearnings.slice(0, 2).map((learning, i) => ({
    number: i + 1,
    title: `نشاط ${i + 1}: ${learning}`,
    objective: learning,
    document: `وثيقة ${i + 1}`,
    questions: [{ number: 1, question: `سؤال حول: ${learning}`, answer: "الإجابة المنتظرة" }],
    conclusion: `استنتاج النشاط ${i + 1}`,
    rows: [
      { duration: "5 د", teacherActivity: "يعرض الوثيقة ويحفز على الملاحظة", studentActivity: "يلاحظ ويدوّن", tools: "الوثيقة", evaluation: "الملاحظة" },
      { duration: "15 د", teacherActivity: "يوجه النقاش ويصحح المفاهيم", studentActivity: "يحلل ويجيب ويناقش", tools: "الكتاب المدرسي", evaluation: "صحة الإجابات" },
      { duration: "5 د", teacherActivity: "يساعد على صياغة الاستنتاج", studentActivity: "يصوغ الاستنتاج", tools: "السبورة", evaluation: "دقة الاستنتاج" },
    ],
  }));
}

function generateDefaultEvaluation(c: CurriculumContext | null): unknown[] {
  if (!c) return [];
  return c.keyConcepts.slice(0, 3).map((concept, i) => ({
    number: i + 1,
    question: `عرّف: ${concept.ar} (${concept.fr})`,
    answer: concept.definition || `${concept.ar} هو مفهوم أساسي في الدرس`,
  }));
}

function generateDefaultIntegrative(c: CurriculumContext | null): unknown {
  return {
    context: `وضعية مرتبطة بـ${c?.lesson || "الدرس"}`,
    support: "وثائق داعمة",
    task: "التعليمة",
    criteria: c?.evaluationCriteria || [],
    solution: "الحل النموذجي",
  };
}
