// ============================================================
// محرك المعرفة (Knowledge Engine)
// مسؤوليته: تحويل سجل المنهاج + أجزاء RAG إلى كائن معرفة كامل للدرس
// (LessonKnowledgeObject) — القلب النابض لـ BioNova
// ============================================================
import type {
  CurriculumContext,
  KnowledgeChunk,
  RelatedFile,
  SourceAttribution,
  LessonKnowledgeObject,
  GlossaryEntry,
} from "@/engines/types";

// ━━━━ 1. بناء المعجم ثنائي اللغة (Glossary) ━━━━
// يستخرج المصطلحات من الموارد المعرفية والمفاهيم الأساسية
export function buildGlossary(curriculum: CurriculumContext): GlossaryEntry[] {
  const glossary: GlossaryEntry[] = [];

  // من المفاهيم الأساسية (بها عربي/فرنسي/تعريف)
  for (const concept of curriculum.keyConcepts || []) {
    if (concept.ar && concept.fr) {
      glossary.push({
        ar: concept.ar,
        fr: concept.fr,
        definition: concept.definition,
      });
    }
  }

  // من الموارد المعرفية: نحاول استخراج (المصطلح العربي (Terme FR))
  for (const resource of curriculum.knowledgeResources || []) {
    const match = resource.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
    if (match && !glossary.some((g) => g.ar === match[1].trim())) {
      glossary.push({ ar: match[1].trim(), fr: match[2].trim() });
    }
  }

  return glossary;
}

// ━━━━ 2. تصنيف أجزاء المعرفة المرفوعة ━━━━
export function classifyChunks(chunks: KnowledgeChunk[]): LessonKnowledgeObject["uploaded"] {
  const classified = {
    competencies: [] as KnowledgeChunk[],
    activities: [] as KnowledgeChunk[],
    documents: [] as KnowledgeChunk[],
    evaluations: [] as KnowledgeChunk[],
    other: [] as KnowledgeChunk[],
  };

  for (const chunk of chunks) {
    switch (chunk.chunkType) {
      case "competency":
      case "learning":
        classified.competencies.push(chunk);
        break;
      case "activity":
        classified.activities.push(chunk);
        break;
      case "document":
        classified.documents.push(chunk);
        break;
      case "evaluation":
        classified.evaluations.push(chunk);
        break;
      default:
        classified.other.push(chunk);
    }
  }

  return classified;
}

// ━━━━ 3. تجميع كائن المعرفة الكامل ━━━━
export function buildKnowledgeObject(params: {
  curriculum: CurriculumContext;
  chunks?: KnowledgeChunk[];
  relatedFiles?: RelatedFile[];
  sources?: SourceAttribution[];
}): LessonKnowledgeObject {
  const { curriculum, chunks = [], relatedFiles = [], sources = [] } = params;

  const glossary = buildGlossary(curriculum);
  const uploaded = classifyChunks(chunks);

  return {
    curriculum,
    competencies: {
      terminal: curriculum.terminalCompetency,
      stage: curriculum.stageCompetency,
      indicators: curriculum.indicators || [],
    },
    glossary,
    uploaded,
    relatedFiles,
    sources,
  };
}
