import { describe, it, expect } from "vitest";
import { validateLessonPlan } from "@/engines/validation";
import type { CurriculumContext, GeneratedLessonPlan } from "@/engines/types";

const curriculum: CurriculumContext = {
  level: "السنة الثانية ثانوي",
  levelCode: "2AS",
  branch: "شعبة العلوم التجريبية",
  branchCode: "SE",
  domain: "آليات التنظيم",
  unit: "التنظيم العصبي",
  lesson: "المنعكس العضلي",
  lessonId: "l1",
  duration: "4 ساعات",
  sessionsCount: 2,
  terminalCompetency: "يوظف مفاهيم التنظيم العصبي في تفسير الاستجابات المنعكسة",
  stageCompetency: "يفسر الاستجابة المنعكسة",
  targetLearnings: ["تحديد عناصر القوس الانعكاسي", "تفسير آلية الانتقال المشبكي"],
  knowledgeResources: ["المنعكس العضلي (Réflexe myotatique)"],
  methodResources: [],
  valueResources: [],
  transversalCompetencies: [],
  prerequisites: ["الخلية العصبية"],
  keyConcepts: [{ ar: "المنعكس العضلي", fr: "Réflexe myotatique", definition: "استجابة لا إرادية" }],
  objectives: [],
  indicators: ["يحدد عناصر القوس الانعكاسي"],
  pedagogicalTools: [],
  evaluationCriteria: ["دقة تحديد العناصر"],
};

function makePlan(overrides: Partial<GeneratedLessonPlan> = {}): GeneratedLessonPlan {
  return {
    coverPage: {
      institution: "ثانوية",
      teacherName: "أ. محمد",
      subject: "علوم الطبيعة والحياة",
      level: "السنة الثانية ثانوي",
      branch: "شعبة العلوم التجريبية",
      schoolYear: "2026/2027",
      domain: "آليات التنظيم",
      unit: "التنظيم العصبي",
      lessonTitle: "المنعكس العضلي",
      duration: "4 ساعات",
      sessionNumber: 1,
    },
    curriculumData: {
      terminalCompetency: curriculum.terminalCompetency,
      stageCompetency: curriculum.stageCompetency,
      targetLearnings: curriculum.targetLearnings,
      knowledgeResources: curriculum.knowledgeResources,
      methodResources: [],
      valueResources: [],
      prerequisites: curriculum.prerequisites,
      keyConcepts: curriculum.keyConcepts,
      objectives: [],
      indicators: curriculum.indicators,
      pedagogicalTools: [],
      evaluationCriteria: curriculum.evaluationCriteria,
    },
    lessonContent: {
      startingSituation: "لاحظ متعلم ظاهرة...",
      startingQuestions: ["س1", "س2", "س3", "س4", "س5"],
      problematic: "ما هي آليات المنعكس العضلي؟",
      hypotheses: ["فرضية 1", "فرضية 2", "فرضية 3"],
      activities: [
        {
          number: 1,
          title: "نشاط 1",
          document: "وثيقة 1",
          questions: [
            { question: "س1", answer: "ج1" },
            { question: "س2", answer: "ج2" },
            { question: "س3", answer: "ج3" },
            { question: "س4", answer: "ج4" },
          ],
          rows: [{ duration: "10 د", teacherActivity: "يوجه النقاش", studentActivity: "يحلل ويستنتج", tools: "الوثيقة", evaluation: "الملاحظة" }],
          conclusion: "استنتاج",
        },
      ],
      summary: "حوصلة درس المنعكس العضلي",
      blackboard: { title: "المنعكس العضلي", problematic: "ما هي الآليات؟", concepts: ["المنعكس العضلي (Réflexe myotatique)"], conclusion: "خلاصة", summary: [] },
      formativeEvaluation: [
        { question: "عرّف المنعكس العضلي", answer: "..." },
        { question: "س2", answer: "..." },
        { question: "س3", answer: "..." },
      ],
      integrativeSituation: { context: "سياق", support: "سند", task: "تعليمة", criteria: [], solution: "حل" },
      commonErrors: [],
      remediation: "نشاط علاجي",
      enrichment: "نشاط إثرائي",
      homework: "واجب",
    },
    sources: [],
    ragInfo: { chunksUsed: 0, filesFound: 0, hasCurriculum: true },
    ...overrides,
  };
}

describe("Validation Engine", () => {
  it("مذكرة كاملة → تنجح (≥ 7/10)", () => {
    const report = validateLessonPlan({ plan: makePlan(), curriculum });
    expect(report.passed).toBe(true);
    expect(report.score).toBeGreaterThanOrEqual(7);
  });

  it("مذكرة ناقصة → تفشل وتقدم اقتراحات", () => {
    const incomplete = makePlan({
      lessonContent: {
        ...makePlan().lessonContent,
        problematic: "",
        hypotheses: [],
        activities: [],
        summary: "",
        formativeEvaluation: [],
        integrativeSituation: {},
        remediation: "",
        enrichment: "",
        homework: "",
      },
    });
    const report = validateLessonPlan({ plan: incomplete, curriculum });
    expect(report.passed).toBe(false);
    expect(report.suggestions.length).toBeGreaterThan(0);
  });

  it("النتائج مصنفة حسب الفئات الأربع", () => {
    const report = validateLessonPlan({ plan: makePlan(), curriculum });
    expect(report.results.completeness.length).toBeGreaterThan(0);
    expect(report.results.terminology.length).toBeGreaterThan(0);
    expect(report.results.pedagogy.length).toBeGreaterThan(0);
    expect(report.results.alignment.length).toBeGreaterThan(0);
  });
});
