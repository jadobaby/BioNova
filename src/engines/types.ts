// ============================================================
// الأنواع المشتركة لمحركات BioNova
// ============================================================

// ━━━━ Curriculum Engine ━━━━
export interface CurriculumContext {
  // معلومات عامة
  level: string;
  levelCode: string;
  branch: string;
  branchCode: string;
  domain: string;
  unit: string;
  lesson: string;
  lessonId: string;
  duration: string;
  sessionsCount: number | null;

  // الكفاءات
  terminalCompetency: string;
  stageCompetency: string;

  // الموارد
  targetLearnings: string[];
  knowledgeResources: string[];
  methodResources: string[];
  valueResources: string[];
  transversalCompetencies: string[];
  prerequisites: string[];
  keyConcepts: { ar: string; fr: string; definition?: string }[];
  objectives: string[];
  indicators: string[];
  pedagogicalTools: string[];
  evaluationCriteria: string[];
}

// ━━━━ RAG Engine ━━━━
export interface KnowledgeChunk {
  id?: string;
  source: string;
  sourceTitle: string;
  chunkType: string;
  title: string;
  content: string;
  relevanceScore?: number;
}

export interface RelatedFile {
  id: string;
  title: string;
  category: string;
  description: string | null;
}

export interface SourceAttribution {
  element: string;
  source: string;
  type: "official" | "uploaded" | "ai_generated";
}

export interface RetrievedContext {
  curriculum: CurriculumContext | null;
  chunks: KnowledgeChunk[];
  relatedFiles: RelatedFile[];
  sources: SourceAttribution[];
}

// ━━━━ Knowledge Engine ━━━━
export interface GlossaryEntry {
  ar: string;
  fr: string;
  definition?: string;
}

export interface LessonKnowledgeObject {
  // من محرك المنهاج (رسمي)
  curriculum: CurriculumContext;

  // كفاءات منظمة
  competencies: {
    terminal: string;
    stage: string;
    indicators: string[];
  };

  // مصطلحات ثنائية اللغة
  glossary: GlossaryEntry[];

  // الأجزاء المرفوعة المصنفة
  uploaded: {
    competencies: KnowledgeChunk[];
    activities: KnowledgeChunk[];
    documents: KnowledgeChunk[];
    evaluations: KnowledgeChunk[];
    other: KnowledgeChunk[];
  };

  // ملفات مرتبطة
  relatedFiles: RelatedFile[];

  // الإحالات
  sources: SourceAttribution[];
}

// ━━━━ Pedagogical Engine ━━━━
export type PhaseId =
  | "launch"
  | "hypothesis"
  | "investigation_1"
  | "investigation_2"
  | "investigation_3"
  | "synthesis"
  | "formative_eval"
  | "integrative"
  | "remediation";

export interface LessonPhase {
  id: PhaseId;
  name: string;
  duration: string;
  purpose: string;
  grouping: "whole_class" | "pairs" | "groups" | "individual";
  requiredOutputs: string[];
}

export interface PedagogicalPlan {
  structure: {
    type: "investigation" | "problem_solving" | "documentary" | "experimental";
    phases: LessonPhase[];
  };
  timing: {
    totalMinutes: number;
    sessionsCount: number;
    currentSession: number;
  };
  activities: {
    count: number;
    types: string[];
  };
  assessment: {
    formativeQuestions: number;
    evaluationCriteria: string[];
  };
}

// ━━━━ Validation Engine ━━━━
export interface RuleResult {
  ruleId: string;
  passed: boolean;
  message: string;
  weight: number;
}

export interface ValidationReport {
  score: number; // 0-10
  passed: boolean;
  results: {
    completeness: RuleResult[];
    terminology: RuleResult[];
    pedagogy: RuleResult[];
    alignment: RuleResult[];
  };
  suggestions: string[];
}

// ━━━━ المذكرة الكاملة (ناتج المنسّق) ━━━━
export interface GeneratedLessonPlan {
  coverPage: {
    institution: string;
    teacherName: string;
    subject: string;
    level: string;
    branch: string;
    schoolYear: string;
    domain: string;
    unit: string;
    lessonTitle: string;
    duration: string;
    sessionNumber: number;
  };
  curriculumData: {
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
  lessonContent: Record<string, unknown>;
  sources: SourceAttribution[];
  ragInfo: { chunksUsed: number; filesFound: number; hasCurriculum: boolean };
  pedagogicalPlan?: PedagogicalPlan;
  validation?: ValidationReport | null;
}
