import { getUserFromRequest } from "@/lib/auth";
import { retrieveFullContext, buildRAGPrompt } from "@/lib/rag-engine";
import type { RetrievedContext } from "@/lib/rag-engine";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) return Response.json({ error: "غير مصرح" }, { status: 401 });

    const body = await request.json();
    const { levelCode, branchCode, lessonTitle, teacherName, institution, schoolYear, sessionNumber } = body;

    if (!levelCode || !lessonTitle) {
      return Response.json({ error: "المستوى وعنوان الدرس مطلوبان" }, { status: 400 });
    }

    // ===== الخطوة 1: استرجاع السياق الكامل (RAG) =====
    const context = await retrieveFullContext(levelCode, branchCode || "", lessonTitle);

    // ===== الخطوة 2: بناء المذكرة =====
    const apiKey = process.env.OPENAI_API_KEY;
    let aiContent = null;

    if (apiKey && context.curriculum) {
      try {
        const ragPrompt = buildRAGPrompt(context, teacherName || "", institution || "");
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              { role: "system", content: "أنت نظام BioNova الخبير لإنشاء المذكرات التعليمية. أجب دائمًا بصيغة JSON صالحة." },
              { role: "user", content: ragPrompt },
            ],
            temperature: 0.7,
            max_tokens: 4000,
            response_format: { type: "json_object" },
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const content = data.choices?.[0]?.message?.content;
          if (content) aiContent = JSON.parse(content);
        }
      } catch (e) {
        console.error("AI generation error:", e);
      }
    }

    // ===== الخطوة 3: بناء المذكرة النهائية =====
    const lessonPlan = buildLessonPlan(context, aiContent, {
      teacherName: teacherName || "الأستاذ(ة)",
      institution: institution || "المؤسسة التعليمية",
      schoolYear: schoolYear || `${new Date().getFullYear()}/${new Date().getFullYear() + 1}`,
      sessionNumber: sessionNumber || 1,
    });

    return Response.json({ lessonPlan, context: { chunksCount: context.chunks.length, filesCount: context.relatedFiles.length, sources: context.sources } });
  } catch (error) {
    console.error("Generate lesson error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

function buildLessonPlan(
  context: RetrievedContext,
  aiContent: Record<string, unknown> | null,
  info: { teacherName: string; institution: string; schoolYear: string; sessionNumber: number }
) {
  const c = context.curriculum;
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
        concepts: c?.keyConcepts?.map(k => `${k.ar} (${k.fr})`) || [],
        conclusion: getString(ai, "conclusion", ""),
        summary: c?.keyConcepts?.map(k => k.definition || k.ar) || [],
      },
      formativeEvaluation: getArray(ai, "formativeEvaluation", generateDefaultEvaluation(c)),
      integrativeSituation: ai.integrativeSituation || generateDefaultIntegrative(c),
      commonErrors: getArray(ai, "commonErrors", []),
      remediation: getString(ai, "remediation", "نشاط علاجي للمتعثرين"),
      enrichment: getString(ai, "enrichment", "نشاط إثرائي للمتفوقين"),
      homework: getString(ai, "homework", "الواجب المنزلي"),
    },
    sources: context.sources,
    ragInfo: {
      chunksUsed: context.chunks.length,
      filesFound: context.relatedFiles.length,
      hasCurriculum: !!context.curriculum,
    },
  };
}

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

function generateDefaultActivities(c: RetrievedContext["curriculum"]): unknown[] {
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

function generateDefaultEvaluation(c: RetrievedContext["curriculum"]): unknown[] {
  if (!c) return [];
  return c.keyConcepts.slice(0, 3).map((concept, i) => ({
    number: i + 1,
    question: `عرّف: ${concept.ar} (${concept.fr})`,
    answer: concept.definition || `${concept.ar} هو مفهوم أساسي في الدرس`,
  }));
}

function generateDefaultIntegrative(c: RetrievedContext["curriculum"]): unknown {
  return {
    context: `وضعية مرتبطة بـ${c?.lesson || "الدرس"}`,
    support: "وثائق داعمة",
    task: "التعليمة",
    criteria: c?.evaluationCriteria || [],
    solution: "الحل النموذجي",
  };
}
