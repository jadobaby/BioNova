// ============================================================
// الأنواع المشتركة لمحركات BioNova
// ============================================================

export interface CurriculumContext {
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
}

export interface KnowledgeChunk {
  source: string;
  sourceTitle: string;
  chunkType: string;
  title: string;
  content: string;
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
  type: "official" | "ai_generated";
}

export interface RetrievedContext {
  curriculum: CurriculumContext | null;
  chunks: KnowledgeChunk[];
  relatedFiles: RelatedFile[];
  sources: SourceAttribution[];
}
