import { describe, it, expect } from "vitest";
import {
  buildGlossary,
  classifyChunks,
  buildKnowledgeObject,
} from "@/engines/knowledge";
import type { CurriculumContext, KnowledgeChunk } from "@/engines/types";

function makeCurriculum(overrides: Partial<CurriculumContext> = {}): CurriculumContext {
  return {
    level: "السنة الثانية ثانوي",
    levelCode: "2AS",
    branch: "شعبة العلوم التجريبية",
    branchCode: "SE",
    domain: "آليات التنظيم على مستوى العضوية",
    unit: "التنظيم العصبي",
    lesson: "المنعكس العضلي",
    lessonId: "lesson-1",
    duration: "4 ساعات",
    sessionsCount: 2,
    terminalCompetency: "يوظف مفاهيم التنظيم العصبي",
    stageCompetency: "يفسر الاستجابة المنعكسة",
    targetLearnings: ["تعلم 1", "تعلم 2", "تعلم 3"],
    knowledgeResources: ["المنعكس العضلي (Réflexe myotatique)", "المشبك العصبي (Synapse)"],
    methodResources: [],
    valueResources: [],
    transversalCompetencies: [],
    prerequisites: ["المكتسبات القبلية: الخلية العصبية"],
    keyConcepts: [
      { ar: "المنعكس العضلي", fr: "Réflexe myotatique", definition: "استجابة لا إرادية" },
      { ar: "المشبك", fr: "Synapse" },
    ],
    objectives: [],
    indicators: ["يحدد عناصر القوس الانعكاسي"],
    pedagogicalTools: [],
    evaluationCriteria: ["معيار 1"],
    ...overrides,
  };
}

describe("Knowledge Engine — بناء المعجم", () => {
  it("يبني معجماً ثنائي اللغة من المفاهيم والموارد", () => {
    const glossary = buildGlossary(makeCurriculum());
    expect(glossary.length).toBeGreaterThanOrEqual(3);
    expect(glossary[0].ar).toBe("المنعكس العضلي");
    expect(glossary[0].fr).toBe("Réflexe myotatique");
  });

  it("لا يكرر المصطلحات المكررة", () => {
    const glossary = buildGlossary(makeCurriculum());
    const uniqueAr = new Set(glossary.map((g) => g.ar));
    expect(uniqueAr.size).toBe(glossary.length);
  });
});

describe("Knowledge Engine — تصنيف الأجزاء", () => {
  it("يصنف الأجزاء حسب النوع", () => {
    const chunks: KnowledgeChunk[] = [
      { source: "x", sourceTitle: "t", chunkType: "competency", title: "أ", content: "كفاءة" },
      { source: "x", sourceTitle: "t", chunkType: "activity", title: "ب", content: "نشاط" },
      { source: "x", sourceTitle: "t", chunkType: "document", title: "ج", content: "وثيقة" },
      { source: "x", sourceTitle: "t", chunkType: "evaluation", title: "د", content: "تقويم" },
      { source: "x", sourceTitle: "t", chunkType: "text", title: "هـ", content: "نص" },
    ];
    const classified = classifyChunks(chunks);
    expect(classified.competencies).toHaveLength(1);
    expect(classified.activities).toHaveLength(1);
    expect(classified.documents).toHaveLength(1);
    expect(classified.evaluations).toHaveLength(1);
    expect(classified.other).toHaveLength(1);
  });
});

describe("Knowledge Engine — التجميع الكامل", () => {
  it("يبني كائن معرفة كاملاً", () => {
    const obj = buildKnowledgeObject({ curriculum: makeCurriculum() });
    expect(obj.curriculum.lesson).toBe("المنعكس العضلي");
    expect(obj.competencies.terminal).toBeTruthy();
    expect(obj.glossary.length).toBeGreaterThan(0);
    expect(obj.uploaded).toBeDefined();
  });
});
