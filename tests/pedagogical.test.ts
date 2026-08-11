import { describe, it, expect } from "vitest";
import {
  parseDurationMinutes,
  decideActivityCount,
  buildPedagogicalPlan,
  decideStructureType,
} from "@/engines/pedagogical";
import { buildKnowledgeObject } from "@/engines/knowledge";
import type { CurriculumContext } from "@/engines/types";

function makeCurriculum(overrides: Partial<CurriculumContext> = {}): CurriculumContext {
  return {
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
    terminalCompetency: "كفاءة ختامية",
    stageCompetency: "كفاءة مرحلية",
    targetLearnings: ["تعلم 1", "تعلم 2", "تعلم 3"],
    knowledgeResources: [],
    methodResources: [],
    valueResources: [],
    transversalCompetencies: [],
    prerequisites: [],
    keyConcepts: [{ ar: "مفهوم", fr: "Concept" }],
    objectives: [],
    indicators: [],
    pedagogicalTools: [],
    evaluationCriteria: [],
    ...overrides,
  };
}

describe("Pedagogical Engine — توقيت المدة", () => {
  it("يحول '4 ساعات' إلى 240 دقيقة", () => {
    expect(parseDurationMinutes("4 ساعات")).toBe(240);
  });

  it("يحول 'ساعتان' إلى 120 دقيقة", () => {
    expect(parseDurationMinutes("ساعتان")).toBe(120);
  });

  it("يحول '45 دقيقة' إلى 45", () => {
    expect(parseDurationMinutes("45 دقيقة")).toBe(45);
  });

  it("يعيد 120 افتراضياً عند الغياب", () => {
    expect(parseDurationMinutes(null)).toBe(120);
    expect(parseDurationMinutes("")).toBe(120);
  });
});

describe("Pedagogical Engine — عدد الأنشطة", () => {
  it("مدة طويلة وتعلمات كثيرة → 3 أنشطة", () => {
    const knowledge = buildKnowledgeObject({ curriculum: makeCurriculum({ duration: "6 ساعات", targetLearnings: ["أ", "ب", "ج", "د"] }) });
    expect(decideActivityCount(knowledge)).toBe(3);
  });

  it("مدة 120 دقيقة → نشاطان كحد أقصى", () => {
    const knowledge = buildKnowledgeObject({ curriculum: makeCurriculum({ duration: "ساعتان" }) });
    expect(decideActivityCount(knowledge)).toBe(2);
  });
});

describe("Pedagogical Engine — الخطة الكاملة", () => {
  it("تنتج خطة حتمية: نفس المدخلات → نفس الخطة", () => {
    const curriculum = makeCurriculum();
    const knowledge = buildKnowledgeObject({ curriculum });
    const plan1 = buildPedagogicalPlan(knowledge, 1);
    const plan2 = buildPedagogicalPlan(knowledge, 1);
    expect(plan1).toEqual(plan2);
  });

  it("تشمل كل المراحل الأساسية", () => {
    const knowledge = buildKnowledgeObject({ curriculum: makeCurriculum() });
    const plan = buildPedagogicalPlan(knowledge, 1);
    const phaseIds = plan.structure.phases.map((p) => p.id);
    expect(phaseIds).toContain("launch");
    expect(phaseIds).toContain("hypothesis");
    expect(phaseIds).toContain("investigation_1");
    expect(phaseIds).toContain("synthesis");
    expect(phaseIds).toContain("formative_eval");
    expect(phaseIds).toContain("integrative");
    expect(phaseIds).toContain("remediation");
  });

  it("عدد الأنشطة في الخطة يطابق المقرر", () => {
    const knowledge = buildKnowledgeObject({ curriculum: makeCurriculum({ duration: "4 ساعات", targetLearnings: ["أ", "ب", "ج"] }) });
    const plan = buildPedagogicalPlan(knowledge, 1);
    const activityPhases = plan.structure.phases.filter((p) => p.id.startsWith("investigation_"));
    expect(activityPhases).toHaveLength(plan.activities.count);
  });

  it("يراعي رقم الحصة الحالي", () => {
    const knowledge = buildKnowledgeObject({ curriculum: makeCurriculum({ sessionsCount: 3 }) });
    const plan = buildPedagogicalPlan(knowledge, 2);
    expect(plan.timing.currentSession).toBe(2);
  });
});

describe("Pedagogical Engine — نوع البنية", () => {
  it("وثائق مرفوعة → بنية استقصائية", () => {
    const curriculum = makeCurriculum();
    const knowledge = buildKnowledgeObject({
      curriculum,
      chunks: [{ source: "x", sourceTitle: "t", chunkType: "activity", title: "أ", content: "نشاط" }],
    });
    expect(decideStructureType(knowledge)).toBe("investigation");
  });

  it("بلا وثائق → بنية وثائقية", () => {
    const knowledge = buildKnowledgeObject({ curriculum: makeCurriculum() });
    expect(decideStructureType(knowledge)).toBe("documentary");
  });
});
