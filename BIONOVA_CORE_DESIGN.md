# BioNova Core Design Document

## Pedagogical Operating System for Algerian Life & Natural Sciences Teachers

> **Version:** 2.0 Blueprint  
> **Status:** Architecture Design — No Implementation  
> **Date:** 2025  
> **Author:** BioNova Engineering

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Current Architecture Analysis](#2-current-architecture-analysis)
3. [Target Architecture Overview](#3-target-architecture-overview)
4. [Engine 1: Curriculum Engine](#4-engine-1-curriculum-engine)
5. [Engine 2: Knowledge Engine](#5-engine-2-knowledge-engine)
6. [Engine 3: Pedagogical Engine](#6-engine-3-pedagogical-engine)
7. [Engine 4: RAG Engine](#7-engine-4-rag-engine)
8. [Engine 5: Prompt Builder](#8-engine-5-prompt-builder)
9. [Engine 6: AI Engine](#9-engine-6-ai-engine)
10. [Engine 7: Validation Engine](#10-engine-7-validation-engine)
11. [Engine 8: Lesson Generator (Orchestrator)](#11-engine-8-lesson-generator-orchestrator)
12. [Complete Pipeline Diagram](#12-complete-pipeline-diagram)
13. [Database Schema Evolution](#13-database-schema-evolution)
14. [Migration Strategy](#14-migration-strategy)
15. [Recommendations](#15-recommendations)

---

## 1. Executive Summary

BioNova 1.0 is a working application with authentication, a curriculum database, a library, a RAG system, and an AI generator. However, the current architecture conflates responsibilities: the single `generate-lesson` API route handler performs curriculum lookup, RAG retrieval, prompt building, AI calling, and response assembly within one function chain. The `rag-engine.ts` file alone contains retrieval, chunking, indexing, prompt building, and text utilities — five distinct responsibilities in 384 lines.

BioNova 2.0 decomposes this monolith into **eight specialized engines**, each with a single responsibility, clear interface, and independent evolution path. The goal is not replacement but reorganization: every line of existing working code has a precise destination in the new architecture.

### Core Principle

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   The AI knows NOTHING about the Algerian curriculum.           │
│                                                                 │
│   It receives pre-assembled knowledge + pedagogical decisions   │
│   and its only job is to generate Arabic text.                  │
│                                                                 │
│   All intelligence about the curriculum, pedagogy, and          │
│   validation lives in the other seven engines.                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Current Architecture Analysis

### What Exists and Works

| Component | File(s) | Status |
|-----------|---------|--------|
| Auth (JWT + bcrypt) | `src/lib/auth.ts`, `api/auth/*` | ✅ Working |
| Curriculum DB (5 tables) | `src/db/schema.ts`, `api/curriculum` | ✅ Working |
| Curriculum Seeder | `src/lib/seed-curriculum.ts` | ✅ Working (27 lessons) |
| Static Library Data | `src/lib/library-data.ts`, `curriculum-data.ts` | ✅ Working (1 lesson detailed) |
| File Upload + Indexing | `api/library/files`, RAG engine | ✅ Working |
| RAG Retrieval | `src/lib/rag-engine.ts` | ✅ Working (ILIKE search) |
| Prompt Building | `src/lib/rag-engine.ts` → `buildRAGPrompt()` | ✅ Working |
| AI Generation | `api/generate-lesson` → OpenAI fetch | ✅ Working |
| Lesson Viewer (9 tabs) | `dashboard/create-lesson/page.tsx` | ✅ Working |
| Chat Assistant | `api/chat` | ✅ Working |
| Document Management | `api/documents` | ✅ Working |
| Dashboard + Stats | `dashboard/*` | ✅ Working |

### What Is Mixed Together (Problem)

```
Current: rag-engine.ts (384 lines)
├── Curriculum retrieval    ←── should be Curriculum Engine
├── Chunk retrieval         ←── should be RAG Engine
├── File retrieval          ←── should be RAG Engine
├── Source attribution      ←── should be Validation Engine
├── Prompt construction     ←── should be Prompt Builder
├── Text chunking           ←── should be RAG Engine
└── File indexing           ←── should be RAG Engine

Current: generate-lesson/route.ts (193 lines)
├── Auth check              ←── stays in route handler
├── RAG orchestration       ←── should be Lesson Generator
├── OpenAI API call         ←── should be AI Engine
├── Response assembly       ←── should be Lesson Generator
├── Default content         ←── should be Pedagogical Engine
└── JSON utilities          ←── shared utility
```

---

## 3. Target Architecture Overview

```
                        ┌──────────────┐
                        │   Teacher    │
                        │   (Client)   │
                        └──────┬───────┘
                               │
                    POST /api/generate-lesson
                               │
                        ┌──────▼───────┐
                        │   Route      │
                        │   Handler    │
                        │   (Auth +    │
                        │    Input)    │
                        └──────┬───────┘
                               │
                 ┌─────────────▼─────────────┐
                 │                           │
                 │    LESSON GENERATOR       │
                 │    (Orchestrator)         │
                 │                           │
                 │    Coordinates all        │
                 │    engines in sequence    │
                 │                           │
                 └─────────────┬─────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
    ┌─────▼─────┐       ┌─────▼─────┐       ┌─────▼─────┐
    │ Curriculum │       │ Knowledge │       │Pedagogical│
    │  Engine    │──────►│  Engine   │──────►│  Engine   │
    │            │       │           │       │           │
    │ Official   │       │ Complete  │       │ Decisions │
    │ data from  │       │ knowledge │       │ on lesson │
    │ DB tables  │       │ object    │       │ structure │
    └────────────┘       └───────────┘       └─────┬─────┘
                                                   │
          ┌────────────────────┼────────────────────┘
          │                    │
    ┌─────▼─────┐       ┌─────▼─────┐
    │    RAG    │       │  Prompt   │
    │  Engine   │──────►│  Builder  │
    │           │       │           │
    │ Semantic  │       │ Modular   │
    │ retrieval │       │ prompt    │
    │ from docs │       │ assembly  │
    └───────────┘       └─────┬─────┘
                              │
                        ┌─────▼─────┐
                        │    AI     │
                        │  Engine   │
                        │           │
                        │ Provider- │
                        │ agnostic  │
                        │ text gen  │
                        └─────┬─────┘
                              │
                        ┌─────▼─────┐
                        │Validation │
                        │  Engine   │
                        │           │
                        │ Verify    │
                        │ complete- │
                        │ ness      │
                        └─────┬─────┘
                              │
                        ┌─────▼─────┐
                        │  Export   │
                        │ (Word/   │
                        │  PDF)    │
                        └──────────┘
```

### File Structure Target

```
src/
├── engines/
│   ├── curriculum/
│   │   ├── index.ts              # CurriculumEngine class
│   │   ├── types.ts              # CurriculumRecord, LevelTree
│   │   └── queries.ts            # DB query helpers
│   │
│   ├── knowledge/
│   │   ├── index.ts              # KnowledgeEngine class
│   │   ├── types.ts              # LessonKnowledgeObject
│   │   ├── builder.ts            # Builds knowledge object
│   │   └── enricher.ts           # Merges uploaded docs
│   │
│   ├── pedagogical/
│   │   ├── index.ts              # PedagogicalEngine class
│   │   ├── types.ts              # LessonPlan structure
│   │   ├── strategies.ts         # Teaching strategy rules
│   │   ├── timing.ts             # Session timing calculator
│   │   └── algerian-pedagogy.ts  # Competency-based rules
│   │
│   ├── rag/
│   │   ├── index.ts              # RAGEngine class
│   │   ├── types.ts              # Chunk, SearchResult
│   │   ├── chunker.ts            # Text splitting
│   │   ├── indexer.ts            # Document indexing
│   │   ├── retriever.ts          # Semantic search
│   │   └── ranker.ts             # Relevance scoring
│   │
│   ├── prompt/
│   │   ├── index.ts              # PromptBuilder class
│   │   ├── types.ts              # PromptBlock
│   │   ├── blocks/
│   │   │   ├── identity.ts       # System identity block
│   │   │   ├── curriculum.ts     # Curriculum data block
│   │   │   ├── knowledge.ts      # Knowledge context block
│   │   │   ├── pedagogy.ts       # Pedagogical decisions block
│   │   │   ├── documents.ts      # Official documents block
│   │   │   ├── preferences.ts    # Teacher preferences block
│   │   │   └── schema.ts         # Output format block
│   │   └── templates/
│   │       ├── lesson-plan.ts    # Lesson plan template
│   │       ├── exam.ts           # Exam template
│   │       └── activity.ts       # Activity template
│   │
│   ├── ai/
│   │   ├── index.ts              # AIEngine class
│   │   ├── types.ts              # AIRequest, AIResponse
│   │   ├── providers/
│   │   │   ├── base.ts           # Abstract AIProvider
│   │   │   ├── openai.ts         # OpenAI implementation
│   │   │   ├── claude.ts         # Anthropic implementation
│   │   │   └── gemini.ts         # Google implementation
│   │   └── fallback.ts           # Demo content when no API key
│   │
│   └── validation/
│       ├── index.ts              # ValidationEngine class
│       ├── types.ts              # ValidationResult
│       ├── rules/
│       │   ├── completeness.ts   # Required sections check
│       │   ├── terminology.ts    # Scientific terms check
│       │   ├── pedagogy.ts       # Pedagogical compliance
│       │   └── curriculum.ts     # Curriculum alignment
│       └── report.ts             # Validation report builder
│
├── generator/
│   ├── index.ts                  # LessonGenerator orchestrator
│   ├── types.ts                  # GeneratedLesson
│   └── pipeline.ts              # Pipeline step definitions
│
└── (existing: db/, lib/, app/, components/)
```

---

## 4. Engine 1: Curriculum Engine

### Purpose

The **single source of truth** for all official Algerian curriculum data. No other engine reads from curriculum tables directly. All curriculum data flows through this engine.

### Responsibilities

1. Query curriculum hierarchy (level → branch → domain → unit → lesson)
2. Resolve a lesson from partial input (level + title → full lesson record)
3. Return structured, typed curriculum records
4. Provide tree traversal for UI (progressive select dropdowns)
5. Manage curriculum versioning (when Ministry updates the program)
6. Validate that requested lesson exists before downstream processing

### Inputs

| Input | Type | Source |
|-------|------|--------|
| `levelCode` | `string` | Teacher selection |
| `branchCode` | `string` | Teacher selection |
| `lessonTitle` | `string` | Teacher selection |
| OR `lessonId` | `UUID` | Direct reference |

### Outputs

```
CurriculumRecord {
  level:    { code, name }
  branch:   { code, name, fullName }
  domain:   { code, name }
  unit:     { code, name, duration, terminalCompetency, stageCompetency }
  lesson:   {
    id, code, title, order, duration, sessionsCount,
    targetLearnings[],
    knowledgeResources[],
    methodResources[],
    valueResources[],
    transversalCompetencies[],
    prerequisites[],
    keyConcepts[{ ar, fr, definition }],
    objectives[],
    indicators[],
    pedagogicalTools[],
    evaluationCriteria[],
    textbookPages,
    textbookActivities[],
    textbookDocuments[]
  }
}
```

### Internal Workflow

```
resolveLesson(levelCode, branchCode, lessonTitle)
    │
    ├── 1. SELECT FROM lessons WHERE title ILIKE %lessonTitle%
    │      (current: scans ALL lessons then filters in JS — must use SQL)
    │
    ├── 2. Walk UP the hierarchy:
    │      lesson → unit → domain → branch → level
    │      (current: 4 sequential queries — must use JOINs)
    │
    ├── 3. Validate level/branch match the request
    │
    ├── 4. Parse JSONB fields into typed arrays
    │
    └── 5. Return CurriculumRecord or throw CurriculumNotFoundError
```

### Database Tables Involved

| Table | Usage |
|-------|-------|
| `levels` | Read: lookup by code |
| `branches` | Read: lookup by levelId + code |
| `domains` | Read: lookup by branchId |
| `units` | Read: lookup by domainId |
| `lessons` | Read: lookup by unitId or title search |

### Migration from Current Code

| Current Location | Target |
|-----------------|--------|
| `rag-engine.ts` → `retrieveCurriculumData()` (lines 59–110) | `CurriculumEngine.resolve()` |
| `api/curriculum/route.ts` → all query logic | `CurriculumEngine.getTree()`, `.getBranches()`, etc. |
| `seed-curriculum.ts` | Stays, but calls `CurriculumEngine.seed()` |

### Future Improvements

- **Curriculum versioning:** Add `version` and `effectiveDate` columns to `levels` table; support querying by academic year
- **Bulk import:** Admin uploads a structured JSON/CSV and the engine validates + inserts
- **Diff detection:** Compare two curriculum versions and highlight changes
- **Multi-subject support:** Add a `subject` table above `levels` to support subjects beyond biology

---

## 5. Engine 2: Knowledge Engine

### Purpose

Transforms a flat curriculum record into a **complete lesson knowledge object** — the richest possible representation of everything known about a lesson. This is the heart of BioNova. The knowledge object becomes the universal input for all downstream engines.

### Responsibilities

1. Start from the Curriculum Engine's output
2. Enrich with uploaded official documents (from `libraryFiles`)
3. Enrich with indexed chunks (from `knowledgeChunks`)
4. Enrich with static library data (from `library-data.ts`)
5. Organize all resources by type (documents, diagrams, experiments, etc.)
6. Build the scientific terminology glossary
7. Produce a single self-contained knowledge object

### Inputs

| Input | Type | Source |
|-------|------|--------|
| `CurriculumRecord` | Structured object | Curriculum Engine |
| `uploadedChunks[]` | Text chunks | RAG Engine |
| `relatedFiles[]` | File metadata | RAG Engine |

### Outputs

```
LessonKnowledgeObject {
  // ━━━━ FROM CURRICULUM ENGINE (official, immutable) ━━━━
  curriculum: {
    level, branch, domain, unit
    terminalCompetency
    stageCompetency
    targetLearnings[]
    knowledgeResources[]        // e.g. "المنعكس العضلي (Réflexe myotatique)"
    methodResources[]
    valueResources[]
    transversalCompetencies[]
    evaluationCriteria[]
  }

  // ━━━━ FROM KNOWLEDGE ENGINE (assembled) ━━━━
  competencies: {
    terminal: string            // الكفاءة الختامية
    stage: string               // الكفاءة المرحلية
    base: string[]              // الكفاءات القاعدية
    transversal: string[]       // الكفاءات العرضية
    indicators: string[]        // مؤشرات الكفاءة
  }

  learnings: {
    objectives: string[]        // الأهداف التعلمية
    targetLearnings: string[]   // التعلمات المستهدفة
    prerequisites: string[]     // المكتسبات القبلية
  }

  concepts: {
    keyConcepts: KeyConcept[]   // المفاهيم الأساسية (ar + fr + definition)
    glossary: GlossaryEntry[]   // المعجم العلمي الكامل
    scientificProcess: string[] // المراحل العلمية المفصلة
  }

  // ━━━━ FROM TEACHER GUIDE + COMPANION DOC ━━━━
  teacherGuide: {
    pedagogicalApproach: string
    sessionPlan: string[]
    tips: string[]
    commonErrors: CommonError[] // الأخطاء الشائعة
  }

  // ━━━━ FROM TEXTBOOK + UPLOADED FILES ━━━━
  textbook: {
    pages: string
    activities: TextbookActivity[]
    documents: OfficialDocument[]   // الوثائق الرسمية مع أسئلتها
  }

  // ━━━━ FROM UPLOADED FILES (RAG) ━━━━
  uploadedKnowledge: {
    chunks: RetrievedChunk[]        // أجزاء مسترجعة من الملفات
    files: RelatedFile[]            // ملفات مرتبطة
  }

  // ━━━━ METADATA ━━━━
  metadata: {
    duration: string
    sessionsCount: number
    textbookPages: string
    pedagogicalTools: string[]
    lastUpdated: Date
    dataSources: DataSource[]       // إحالات المصادر
  }
}
```

### Internal Workflow

```
build(curriculumRecord, ragResults)
    │
    ├── 1. Copy curriculum data (competencies, learnings, concepts)
    │
    ├── 2. Build glossary:
    │      Parse knowledgeResources[] → extract Arabic term, French term
    │      Merge with keyConcepts[] definitions
    │      Result: complete bilingual glossary
    │
    ├── 3. Merge uploaded knowledge:
    │      Filter RAG chunks by relevance to this lesson
    │      Classify chunks: competency, activity, document, evaluation
    │      Attach to corresponding section
    │
    ├── 4. Merge static library data:
    │      Look up lesson in library-data.ts
    │      If OfficialDocuments exist → attach with full Q&A
    │      If CurriculumResources exist → merge teacher guide + companion
    │
    ├── 5. Build common errors list:
    │      From static data (if available)
    │      From uploaded teacher guide chunks
    │
    ├── 6. Build data source attribution:
    │      For each field, record: { source, type: official|uploaded|inferred }
    │
    └── 7. Return LessonKnowledgeObject
```

### Database Tables Involved

| Table | Usage |
|-------|-------|
| `lessons` | Read (via Curriculum Engine) |
| `knowledgeChunks` | Read: chunks related to this lesson |
| `libraryFiles` | Read: files tagged with this lesson |

### Future Improvements

- **Knowledge graph:** Link concepts across lessons (e.g., "المشبك" in lesson L1 relates to "النقل المشبكي" in lesson L3)
- **Automatic enrichment:** When new files are uploaded, auto-detect which lesson they belong to using NLP classification
- **Confidence scoring:** Each piece of knowledge gets a confidence score (official source = 1.0, uploaded file = 0.8, inferred = 0.5)
- **Image catalog:** Store and index actual images/diagrams/charts as knowledge resources

---

## 6. Engine 3: Pedagogical Engine

### Purpose

Makes **pedagogical decisions** about how to structure the lesson. This engine does NOT generate text. It produces a skeleton — a structured plan that the AI Engine will fill with content. It encodes Algerian competency-based pedagogy and the scientific investigation approach (*المسعى العلمي*).

### Responsibilities

1. Determine lesson structure based on content type and duration
2. Decide number, order, and type of activities
3. Calculate timing for each phase
4. Select teaching strategies
5. Determine classroom organization (individual, pairs, groups)
6. Design assessment approach
7. Plan remediation and enrichment
8. All decisions are deterministic (no AI involved)

### Inputs

| Input | Type | Source |
|-------|------|--------|
| `LessonKnowledgeObject` | Structured object | Knowledge Engine |
| `sessionNumber` | `number` | Teacher input |
| `teacherPreferences` | Optional overrides | Teacher input |

### Outputs

```
PedagogicalPlan {
  structure: {
    type: "investigation" | "problem_solving" | "documentary" | "experimental"
    phases: Phase[]
  }

  phases: [
    {
      id: "launch"
      name: "وضعية الانطلاق"
      duration: "10 min"
      purpose: "Activate prior knowledge, create cognitive conflict"
      teacherRole: "facilitator"
      studentRole: "observer, questioner"
      grouping: "whole_class"
      requiredOutputs: ["startingSituation", "startingQuestions", "problematic"]
    },
    {
      id: "hypothesis"
      name: "الفرضيات"
      duration: "5 min"
      purpose: "Propose testable hypotheses"
      teacherRole: "recorder"
      studentRole: "proposer"
      grouping: "whole_class"
      requiredOutputs: ["hypotheses"]
    },
    {
      id: "investigation_1"
      name: "النشاط 1"
      duration: "25 min"
      purpose: "First investigation activity"
      teacherRole: "guide, corrector"
      studentRole: "analyzer, deducer"
      grouping: "pairs"
      requiredOutputs: ["activity_with_document", "questions_answers", "partial_conclusion"]
      documentRef: "doc_1"      // links to a specific document in knowledge
    },
    {
      id: "investigation_2"
      name: "النشاط 2"
      duration: "25 min"
      ...
    },
    {
      id: "synthesis"
      name: "الحوصلة"
      duration: "10 min"
      purpose: "Build final summary from partial conclusions"
      ...
      requiredOutputs: ["summary", "blackboard_content"]
    },
    {
      id: "formative_eval"
      name: "التقويم التكويني"
      duration: "10 min"
      requiredOutputs: ["evaluation_questions"]
    },
    {
      id: "integrative"
      name: "الوضعية الإدماجية"
      duration: "15 min"
      requiredOutputs: ["integrative_situation"]
    },
    {
      id: "remediation"
      name: "الدعم والمعالجة"
      duration: "homework"
      requiredOutputs: ["remediation_activity", "enrichment", "homework"]
    }
  ]

  timing: {
    totalMinutes: 120       // derived from lesson.duration
    sessionsCount: 2        // from curriculum
    currentSession: 1       // from teacher input
    minutesPerPhase: { [phaseId]: number }
  }

  activities: {
    count: 2                // determined by: targetLearnings.length, duration, session
    types: ["document_analysis", "experimental_analysis"]
    documentsUsed: ["doc_1", "doc_3"]    // selected from knowledge object
  }

  assessment: {
    formativeType: "written_questions"
    questionsCount: 5
    bloomLevels: ["knowledge", "comprehension", "application", "analysis"]
    integrativeSituation: {
      context: "medical" | "environmental" | "agricultural" | "daily_life"
      criteria: string[]    // from evaluationCriteria
    }
  }

  classroom: {
    launchGrouping: "whole_class"
    activityGrouping: "pairs"
    synthesisGrouping: "whole_class"
    evaluationGrouping: "individual"
  }
}
```

### Internal Workflow — Decision Rules

```
decide(knowledge, sessionNumber)
    │
    ├── 1. TIMING CALCULATION
    │      Parse duration string → total minutes (e.g., "4 ساعات" → 240)
    │      Split by sessions → minutes per session (e.g., 240/2 = 120)
    │      Allocate per phase:
    │        launch: 10%
    │        hypothesis: 5%
    │        activities: 50% (divided among activities)
    │        synthesis: 10%
    │        evaluation: 15%
    │        integrative: 10%
    │
    ├── 2. ACTIVITY COUNT
    │      IF targetLearnings.length <= 2 AND duration <= 120 → 2 activities
    │      IF targetLearnings.length <= 4 AND duration <= 120 → 2 activities
    │      IF targetLearnings.length > 4 OR duration > 120 → 3 activities
    │      IF sessionNumber > 1 → reduce to 1-2 (continuation)
    │
    ├── 3. ACTIVITY TYPE SELECTION
    │      Match targetLearnings to activity types:
    │        "يحدد" / "يتعرف" → document_analysis
    │        "يحلل" / "يفسر" → experimental_analysis
    │        "يقارن" → comparative_analysis
    │        "ينجز" → practical_work
    │        "يشرح" → guided_discovery
    │
    ├── 4. DOCUMENT SELECTION
    │      IF knowledge.textbook.documents exists:
    │        Select documents that match targetLearnings
    │        Order by relevance to current session
    │      ELSE:
    │        Flag as "documents_needed" for AI to describe
    │
    ├── 5. ASSESSMENT DESIGN
    │      Questions per Bloom level:
    │        Knowledge (تعريف): 1 question per keyConcept (max 2)
    │        Comprehension (تفسير): 1 question
    │        Application (تطبيق): 1 question
    │        Analysis (تحليل): 1 question
    │      Integrative situation context:
    │        Select from: medical, environmental, daily_life
    │        based on lesson domain keywords
    │
    ├── 6. CLASSROOM ORGANIZATION
    │      Phase-specific (hardcoded Algerian standard):
    │        Launch: whole class
    │        Activities: pairs or small groups (2-4)
    │        Synthesis: whole class
    │        Evaluation: individual
    │
    └── 7. Return PedagogicalPlan
```

### Database Tables Involved

None directly. This engine operates on in-memory objects only. All its rules are encoded in code.

### Future Improvements

- **Differentiated instruction:** Adapt activity count/type based on student level (remediation vs. advanced)
- **Multi-session planning:** Generate a coherent sequence of sessions for a unit, not just one lesson
- **Inspector compliance scoring:** Validate plan against official inspection criteria
- **Teacher preference learning:** Over time, learn that this teacher prefers group work or experimental approaches

---

## 7. Engine 4: RAG Engine

### Purpose

Retrieves relevant knowledge from uploaded official documents (PDFs, Word files, images) to augment the curriculum database. This is the bridge between the files teachers upload and the content the AI generates.

### Responsibilities

1. **Ingest:** Accept uploaded files, extract text, split into chunks
2. **Index:** Store chunks with metadata for fast retrieval
3. **Retrieve:** Given a lesson context, find the most relevant chunks
4. **Rank:** Score results by relevance
5. **Cite:** Track source attribution for every retrieved chunk

### Inputs

| Input | Type | Source |
|-------|------|--------|
| For indexing: uploaded file content | `string` | Library upload API |
| For retrieval: lesson title, level, concepts | `string[]` | Knowledge Engine |

### Outputs

```
RAGResult {
  chunks: {
    id: string
    content: string
    source: string           // "المنهاج الرسمي", "الكتاب المدرسي", etc.
    sourceTitle: string
    chunkType: string         // competency, activity, document, etc.
    relevanceScore: number    // 0.0 - 1.0
    citation: string          // "المنهاج الرسمي، ص 15"
  }[]

  relatedFiles: {
    id: string
    title: string
    category: string
    relevanceScore: number
  }[]

  metadata: {
    totalChunksSearched: number
    chunksReturned: number
    searchStrategy: "keyword" | "semantic" | "hybrid"
    searchDuration: number    // ms
  }
}
```

### Internal Workflow — Current vs. Target

#### Current (ILIKE-based)

```
retrieve(levelCode, lessonTitle)
    │
    └── SELECT FROM knowledgeChunks
        WHERE lessonTitle ILIKE %input%
           OR searchText ILIKE %input%
        LIMIT 20
```

**Problems:**
- No semantic understanding ("المنعكس" won't match "الانعكاس")
- No relevance ranking
- Scans all chunks regardless of context
- No PDF text extraction (uploaded PDFs are not parsed)

#### Target (Semantic Search)

```
Phase A: INGESTION (at upload time)
    │
    ├── 1. Receive file (PDF/Word/image)
    │
    ├── 2. Extract text:
    │      PDF → pdf-parse library
    │      Word → mammoth library
    │      Image → OCR (future: Tesseract.js or API)
    │
    ├── 3. Split into chunks:
    │      Strategy: paragraph-aware splitting
    │      Size: 500-1000 tokens
    │      Overlap: 100 tokens (for context continuity)
    │
    ├── 4. Classify each chunk:
    │      Rule-based (current keyword matching)
    │      + LLM-based classification (future)
    │
    ├── 5. Generate embeddings:
    │      Provider: OpenAI text-embedding-3-small
    │      OR local: Xenova/transformers.js
    │      Store: pgvector column in knowledgeChunks
    │
    └── 6. Store in knowledgeChunks table

Phase B: RETRIEVAL (at lesson generation time)
    │
    ├── 1. Build search query:
    │      Combine: lessonTitle + keyConcepts + targetLearnings
    │      → single search string
    │
    ├── 2. Generate query embedding
    │
    ├── 3. Vector search:
    │      SELECT * FROM knowledgeChunks
    │      ORDER BY embedding <=> query_embedding
    │      WHERE levelCode = input
    │      LIMIT 20
    │
    ├── 4. Keyword fallback:
    │      Also run ILIKE search for exact term matches
    │      Merge results (hybrid search)
    │
    ├── 5. Re-rank:
    │      Score by: vector distance × type relevance × source authority
    │      Source authority: curriculum (1.0) > textbook (0.9) > uploaded (0.7)
    │
    ├── 6. Build citations:
    │      For each chunk: { source, page, relevance }
    │
    └── 7. Return RAGResult
```

### Database Tables Involved

| Table | Usage |
|-------|-------|
| `knowledgeChunks` | Read/Write: store and query chunks |
| `libraryFiles` | Read: file metadata for citations |

### Schema Addition Required

```sql
-- Add to knowledgeChunks table:
ALTER TABLE knowledge_chunks ADD COLUMN embedding vector(1536);
-- Requires: CREATE EXTENSION IF NOT EXISTS vector;

-- Add index for vector similarity search:
CREATE INDEX ON knowledge_chunks
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);
```

### Future Improvements

- **PDF parsing:** Integrate `pdf-parse` for proper text extraction from uploaded PDFs
- **OCR:** Add Tesseract.js or cloud OCR for scanned documents and images
- **Cross-lesson retrieval:** When generating lesson L3, also retrieve relevant chunks from L1 and L2 prerequisites
- **User feedback loop:** Allow teachers to rate chunk relevance to improve ranking
- **Automatic chunk classification:** Use a small LLM call to classify chunk type instead of keyword matching

---

## 8. Engine 5: Prompt Builder

### Purpose

Assembles the final prompt from independent, reusable blocks. Instead of one monolithic 300-line string, the prompt is composed of 7 modular blocks that can be independently versioned, tested, and customized.

### Responsibilities

1. Maintain a registry of prompt blocks
2. Assemble blocks in correct order based on generation type
3. Enforce token budget across blocks
4. Support multiple output formats (lesson plan, exam, activity, etc.)
5. Inject teacher preferences and session-specific overrides

### Block Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    ASSEMBLED PROMPT                      │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Block 1: IDENTITY                                │  │
│  │ "أنت نظام BioNova الخبير..."                     │  │
│  │ Rules, constraints, language requirements         │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Block 2: CURRICULUM                              │  │
│  │ Official curriculum data (from Curriculum Engine) │  │
│  │ Competencies, learnings, resources               │  │
│  │ Source: "المنهاج الرسمي"                          │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Block 3: KNOWLEDGE                               │  │
│  │ Concepts, glossary, scientific processes          │  │
│  │ Official documents with descriptions              │  │
│  │ Source: "الكتاب المدرسي / الوثيقة المرافقة"      │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Block 4: PEDAGOGICAL DECISIONS                   │  │
│  │ Lesson structure, phase timing, activity count    │  │
│  │ Teaching strategies, grouping                     │  │
│  │ Source: PedagogicalEngine                         │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Block 5: UPLOADED DOCUMENTS                      │  │
│  │ RAG chunks from uploaded files                    │  │
│  │ Source: teacher-uploaded PDFs/images              │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Block 6: TEACHER PREFERENCES                     │  │
│  │ Teacher name, institution, session number         │  │
│  │ Custom instructions                               │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Block 7: OUTPUT SCHEMA                           │  │
│  │ Exact JSON structure expected                     │  │
│  │ Field-by-field description                        │  │
│  │ Validation requirements                           │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### Block Responsibilities

| Block | Responsibility | Source | Mutable? |
|-------|---------------|--------|----------|
| Identity | Define AI persona, language rules, constraints | Hardcoded | Rarely |
| Curriculum | Official curriculum data for this specific lesson | Curriculum Engine | Per-lesson |
| Knowledge | Concepts, glossary, documents, scientific processes | Knowledge Engine | Per-lesson |
| Pedagogical | Structure, timing, activity types, grouping | Pedagogical Engine | Per-lesson |
| Documents | RAG chunks from uploaded files | RAG Engine | Per-user |
| Preferences | Teacher-specific settings and instructions | Teacher input | Per-request |
| Schema | Expected JSON output format | Template | Per-type |

### Token Budget Management

```
Total budget: 4000 tokens (output) + prompt tokens

Block allocation (approximate):
  Identity:     200 tokens  (fixed)
  Curriculum:   500 tokens  (variable by lesson complexity)
  Knowledge:    800 tokens  (variable by available knowledge)
  Pedagogical:  300 tokens  (fixed per plan type)
  Documents:    1000 tokens (variable by uploaded content)
  Preferences:  100 tokens  (fixed)
  Schema:       400 tokens  (fixed per type)
  ─────────────────────────
  Total prompt: ~3300 tokens

  If Documents block exceeds budget:
    → Truncate by relevance score (drop lowest-scored chunks)
```

### Future Improvements

- **Prompt versioning:** Store prompt block versions in the database; A/B test different versions
- **Prompt analytics:** Track which prompt versions produce higher teacher satisfaction
- **Dynamic block ordering:** Some generation types might benefit from different block orders
- **Multi-turn prompting:** For complex lessons, split generation into multiple smaller AI calls

---

## 9. Engine 6: AI Engine

### Purpose

Pure language generation. The AI Engine knows **nothing** about curriculum, pedagogy, or Algerian education. It receives a fully assembled prompt and returns generated text. It abstracts the AI provider so BioNova can switch between OpenAI, Claude, and Gemini without changing any other engine.

### Responsibilities

1. Accept a prompt string and output schema
2. Call the configured AI provider
3. Parse and validate the response
4. Handle retries and fallbacks
5. Track usage and costs
6. Provide demo fallback when no API key is configured

### Provider Abstraction

```
                    ┌──────────────────────┐
                    │    AIEngine          │
                    │                      │
                    │  generate(request)   │
                    │  → AIResponse        │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  AIProvider          │
                    │  (abstract)          │
                    │                      │
                    │  + generate(prompt)  │
                    │  + getModel()        │
                    │  + estimateCost()    │
                    └──────────┬───────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
    ┌─────────▼──────┐ ┌──────▼────────┐ ┌─────▼────────┐
    │ OpenAIProvider │ │ClaudeProvider │ │GeminiProvider│
    │                │ │               │ │              │
    │ gpt-4o-mini    │ │ claude-sonnet │ │ gemini-pro   │
    │ gpt-4o         │ │ claude-haiku  │ │ gemini-flash │
    │                │ │               │ │              │
    │ Endpoint:      │ │ Endpoint:     │ │ Endpoint:    │
    │ openai.com/v1  │ │ anthropic.com │ │ google AI    │
    └────────────────┘ └───────────────┘ └──────────────┘
```

### Interface

```
interface AIProvider {
  name: string
  generate(request: AIRequest): Promise<AIResponse>
  estimateTokens(text: string): number
  estimateCost(tokens: number): number
}

interface AIRequest {
  systemPrompt: string
  userPrompt: string
  outputFormat: "json" | "text" | "markdown"
  temperature: number         // 0.0 - 1.0
  maxOutputTokens: number
  timeout: number             // ms
}

interface AIResponse {
  content: string             // raw response
  parsed: object | null       // JSON parsed (if json format)
  model: string               // actual model used
  provider: string            // "openai" | "claude" | "gemini"
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
    estimatedCost: number     // USD
  }
  latency: number             // ms
  cached: boolean
}
```

### Provider Selection Logic

```
selectProvider()
    │
    ├── IF OPENAI_API_KEY is set → OpenAIProvider
    ├── ELIF ANTHROPIC_API_KEY is set → ClaudeProvider
    ├── ELIF GEMINI_API_KEY is set → GeminiProvider
    └── ELSE → DemoProvider (returns pre-built content)
```

### Database Tables Involved

None. The AI Engine is stateless.

Future: Add `ai_usage_log` table to track per-request usage and costs.

### Future Improvements

- **Response streaming:** SSE stream tokens to client for real-time display
- **Response caching:** Cache identical requests to avoid redundant API calls
- **Cost tracking:** Per-user usage quotas and spending dashboard
- **Model routing:** Use a fast model (GPT-4o-mini) for drafts, a powerful model (GPT-4o) for final quality
- **Local model support:** Run a local model (Ollama + LLaMA) for schools without internet

---

## 10. Engine 7: Validation Engine

### Purpose

Automatically validates generated lesson plans to ensure they meet Algerian pedagogical standards. Catches missing sections, incorrect terminology, and curriculum misalignment before the teacher sees the output.

### Responsibilities

1. Verify structural completeness (all required sections present)
2. Validate scientific terminology (correct Arabic and French terms)
3. Check pedagogical compliance (competency-based approach respected)
4. Verify curriculum alignment (generated content matches official data)
5. Produce a validation report with scores and suggestions

### Validation Rules

```
COMPLETENESS RULES (structural)
├── [C1] Has cover page with all fields             Weight: 1.0
├── [C2] Has terminal competency                     Weight: 1.0
├── [C3] Has stage competency                        Weight: 1.0
├── [C4] Has target learnings (≥ 2)                  Weight: 1.0
├── [C5] Has knowledge resources                     Weight: 0.8
├── [C6] Has starting situation                      Weight: 1.0
├── [C7] Has problematic                             Weight: 1.0
├── [C8] Has hypotheses (≥ 2)                        Weight: 0.8
├── [C9] Has activities (≥ 1)                        Weight: 1.0
├── [C10] Each activity has document reference        Weight: 0.9
├── [C11] Each activity has Q&A (≥ 3)                Weight: 0.9
├── [C12] Each activity has teacher/student roles     Weight: 0.9
├── [C13] Has summary (حوصلة)                        Weight: 1.0
├── [C14] Has formative evaluation (≥ 3 questions)   Weight: 1.0
├── [C15] Has integrative situation                   Weight: 0.8
├── [C16] Has remediation                             Weight: 0.7
├── [C17] Has enrichment                              Weight: 0.6
├── [C18] Has homework                                Weight: 0.7
└── [C19] Has blackboard content                      Weight: 0.5

TERMINOLOGY RULES (scientific accuracy)
├── [T1] Key concepts from curriculum are present in content
├── [T2] French terms appear in parentheses after Arabic terms
├── [T3] No made-up scientific terms (cross-check with glossary)
└── [T4] Bilingual terminology is consistent throughout

PEDAGOGICAL RULES (Algerian standards)
├── [P1] Scientific investigation approach is followed
│         (observation → problem → hypothesis → investigation → conclusion)
├── [P2] Competency-based assessment criteria are used
├── [P3] Activity duration totals match session duration
├── [P4] Teacher role is "guide/facilitator" not "lecturer"
├── [P5] Student role includes active verbs (يلاحظ, يحلل, يستنتج)
└── [P6] Integrative situation has: context + support + task + criteria

CURRICULUM ALIGNMENT RULES
├── [A1] Generated competencies match DB competencies exactly
├── [A2] Target learnings are addressed by activities
├── [A3] Evaluation questions cover target learnings
└── [A4] Prerequisites are acknowledged
```

### Outputs

```
ValidationReport {
  score: number              // 0.0 - 10.0
  passed: boolean            // score >= 7.0
  
  results: {
    completeness: { score: number, passed: RuleResult[], failed: RuleResult[] }
    terminology:  { score: number, passed: RuleResult[], failed: RuleResult[] }
    pedagogy:     { score: number, passed: RuleResult[], failed: RuleResult[] }
    alignment:    { score: number, passed: RuleResult[], failed: RuleResult[] }
  }

  suggestions: string[]      // actionable improvement suggestions
  
  autoFixable: {             // things the engine can fix automatically
    ruleId: string
    currentValue: string
    suggestedValue: string
  }[]
}
```

### Future Improvements

- **Auto-fix:** Automatically repair common issues (missing terminology, wrong competency text)
- **Inspector mode:** Simulate an inspector's evaluation using the official inspection grid
- **Quality scoring over time:** Track validation scores per teacher to show improvement
- **Peer review:** Allow teachers to validate each other's lesson plans

---

## 11. Engine 8: Lesson Generator (Orchestrator)

### Purpose

The orchestrator that coordinates all seven engines into a single pipeline. It is the **only entry point** for lesson generation. No engine calls another engine directly — all communication flows through the orchestrator.

### Complete Pipeline

```
┌────────────────────────────────────────────────────────────────┐
│                    LESSON GENERATOR PIPELINE                    │
│                                                                │
│  Step 1 ──► CURRICULUM ENGINE                                  │
│             Input:  levelCode, branchCode, lessonTitle          │
│             Output: CurriculumRecord                           │
│             Time:   ~50ms (DB queries)                         │
│                                                                │
│  Step 2 ──► RAG ENGINE (retrieval)                             │
│             Input:  lessonTitle, keyConcepts                   │
│             Output: RAGResult (chunks + files)                 │
│             Time:   ~100ms (DB search)                         │
│                                                                │
│  Step 3 ──► KNOWLEDGE ENGINE                                   │
│             Input:  CurriculumRecord + RAGResult               │
│             Output: LessonKnowledgeObject                      │
│             Time:   ~20ms (in-memory assembly)                 │
│                                                                │
│  Step 4 ──► PEDAGOGICAL ENGINE                                 │
│             Input:  LessonKnowledgeObject + sessionNumber      │
│             Output: PedagogicalPlan                            │
│             Time:   ~5ms (deterministic rules)                 │
│                                                                │
│  Step 5 ──► PROMPT BUILDER                                     │
│             Input:  Knowledge + Plan + RAGResult + Preferences │
│             Output: Assembled prompt string                    │
│             Time:   ~10ms (string assembly)                    │
│                                                                │
│  Step 6 ──► AI ENGINE                                          │
│             Input:  Assembled prompt                           │
│             Output: AIResponse (JSON)                          │
│             Time:   ~5-15 seconds (API call)                   │
│                                                                │
│  Step 7 ──► VALIDATION ENGINE                                  │
│             Input:  AIResponse + CurriculumRecord              │
│             Output: ValidationReport                           │
│             Time:   ~20ms (rule checks)                        │
│                                                                │
│  Step 8 ──► ASSEMBLY                                           │
│             Input:  All outputs above                          │
│             Output: CompleteLessonPlan                         │
│             Time:   ~10ms                                      │
│                                                                │
│  Step 9 ──► EXPORT (future)                                    │
│             Input:  CompleteLessonPlan                         │
│             Output: Word/PDF file                              │
│                                                                │
│  TOTAL PIPELINE TIME: ~6-16 seconds                            │
└────────────────────────────────────────────────────────────────┘
```

### Error Handling Strategy

```
Step fails?
    │
    ├── Curriculum Engine fails → ABORT (no lesson without curriculum)
    │
    ├── RAG Engine fails → CONTINUE (generate without uploaded docs)
    │   └── Set ragInfo.chunksUsed = 0
    │
    ├── Knowledge Engine fails → FALLBACK (use curriculum data only)
    │
    ├── Pedagogical Engine fails → USE DEFAULTS (standard 2-activity plan)
    │
    ├── Prompt Builder fails → ABORT (cannot call AI without prompt)
    │
    ├── AI Engine fails → FALLBACK (use demo content from fallback.ts)
    │   └── Mark all lessonContent as source: "demo"
    │
    └── Validation Engine fails → CONTINUE (return unvalidated plan)
        └── Set validation.score = null
```

---

## 12. Complete Pipeline Diagram

```
                           ┌──────────────┐
                           │   TEACHER    │
                           │              │
                           │ Selects:     │
                           │ • Level      │
                           │ • Branch     │
                           │ • Lesson     │
                           │ • Session #  │
                           └──────┬───────┘
                                  │
                           POST /api/generate-lesson
                                  │
                           ┌──────▼───────┐
                           │ AUTH + INPUT │
                           │ VALIDATION  │
                           └──────┬───────┘
                                  │
╔═════════════════════════════════╪═══════════════════════════════════╗
║                        LESSON GENERATOR                            ║
║                        (Orchestrator)                              ║
║                                │                                   ║
║   ┌────────────────────────────▼──────────────────────────────┐   ║
║   │                                                           │   ║
║   │  ┌──────────────┐                                        │   ║
║   │  │  CURRICULUM  │ ─── reads ──► levels, branches,        │   ║
║   │  │   ENGINE     │              domains, units, lessons    │   ║
║   │  └──────┬───────┘                                        │   ║
║   │         │ CurriculumRecord                               │   ║
║   │         ▼                                                │   ║
║   │  ┌──────────────┐                                        │   ║
║   │  │     RAG      │ ─── reads ──► knowledgeChunks,         │   ║
║   │  │   ENGINE     │              libraryFiles              │   ║
║   │  └──────┬───────┘                                        │   ║
║   │         │ RAGResult                                      │   ║
║   │         ▼                                                │   ║
║   │  ┌──────────────┐                                        │   ║
║   │  │  KNOWLEDGE   │ ─── merges CurriculumRecord            │   ║
║   │  │   ENGINE     │    + RAGResult + static library        │   ║
║   │  └──────┬───────┘                                        │   ║
║   │         │ LessonKnowledgeObject                          │   ║
║   │         ▼                                                │   ║
║   │  ┌──────────────┐                                        │   ║
║   │  │ PEDAGOGICAL  │ ─── applies rules (NO database)        │   ║
║   │  │   ENGINE     │    timing, strategies, structure       │   ║
║   │  └──────┬───────┘                                        │   ║
║   │         │ PedagogicalPlan                                │   ║
║   │         ▼                                                │   ║
║   │  ┌──────────────┐                                        │   ║
║   │  │   PROMPT     │ ─── assembles 7 blocks                 │   ║
║   │  │   BUILDER    │    into a single prompt                │   ║
║   │  └──────┬───────┘                                        │   ║
║   │         │ Assembled Prompt                               │   ║
║   │         ▼                                                │   ║
║   │  ┌──────────────┐                                        │   ║
║   │  │     AI       │ ─── calls ──► OpenAI / Claude / Gemini │   ║
║   │  │   ENGINE     │    (knows NOTHING about curriculum)    │   ║
║   │  └──────┬───────┘                                        │   ║
║   │         │ AIResponse                                     │   ║
║   │         ▼                                                │   ║
║   │  ┌──────────────┐                                        │   ║
║   │  │ VALIDATION   │ ─── checks completeness, terminology,  │   ║
║   │  │   ENGINE     │    pedagogy, alignment                 │   ║
║   │  └──────┬───────┘                                        │   ║
║   │         │ ValidationReport                               │   ║
║   │         ▼                                                │   ║
║   │  ┌──────────────┐                                        │   ║
║   │  │  ASSEMBLY +  │ ─── merges all outputs                 │   ║
║   │  │  EXPORT      │ ─── generates Word/PDF                 │   ║
║   │  └──────┬───────┘                                        │   ║
║   │         │                                                │   ║
║   └─────────┼────────────────────────────────────────────────┘   ║
║             │                                                     ║
╚═════════════╪═════════════════════════════════════════════════════╝
              │
              ▼
    CompleteLessonPlan {
      coverPage
      curriculumData       ← from Curriculum Engine (official)
      lessonContent        ← from AI Engine (generated)
      validation           ← from Validation Engine (score + report)
      sources              ← from RAG Engine (citations)
      ragInfo              ← from RAG Engine (metadata)
      pedagogicalPlan      ← from Pedagogical Engine (decisions)
    }
```

---

## 13. Database Schema Evolution

### Current Tables (keep as-is)

| Table | Status | Notes |
|-------|--------|-------|
| `users` | ✅ Keep | Add `isAdmin` boolean |
| `levels` | ✅ Keep | Add `version`, `effectiveYear` |
| `branches` | ✅ Keep | No changes |
| `domains` | ✅ Keep | No changes |
| `units` | ✅ Keep | No changes |
| `lessons` | ✅ Keep | Add `scientificProcess` JSONB |
| `documents` | ✅ Keep | Add `validationScore` float |
| `conversations` | ✅ Keep | No changes |
| `libraryFiles` | ✅ Keep | No changes to structure |
| `knowledgeChunks` | ✅ Keep | Add `embedding` vector(1536) |

### New Tables (future)

| Table | Purpose |
|-------|---------|
| `ai_usage_log` | Track AI API calls per user (tokens, cost, model, latency) |
| `generation_history` | Store every generated lesson plan with validation scores |
| `teacher_preferences` | Per-teacher settings (preferred activity types, grouping, etc.) |
| `curriculum_versions` | Track curriculum updates with diff detection |

---

## 14. Migration Strategy

### Phase 1: Extract Engines (No Breaking Changes)

1. Create `src/engines/` directory
2. Move `retrieveCurriculumData()` → `engines/curriculum/index.ts`
3. Move `retrieveChunks()`, `chunkText()`, `indexUploadedFile()` → `engines/rag/`
4. Move `buildRAGPrompt()` → `engines/prompt/`
5. Create `engines/ai/providers/openai.ts` wrapping the current `fetch()` call
6. Keep existing API routes calling the new engine locations
7. **Result:** Same functionality, better organization

### Phase 2: Add New Engines

1. Build `engines/knowledge/` (assembles LessonKnowledgeObject)
2. Build `engines/pedagogical/` (decision rules)
3. Build `engines/validation/` (rule checks)
4. Update `generate-lesson/route.ts` to use the orchestrator pipeline

### Phase 3: Enhance RAG

1. Install `pgvector` extension
2. Add `embedding` column to `knowledgeChunks`
3. Install `pdf-parse` for PDF text extraction
4. Update indexing pipeline to generate embeddings
5. Update retrieval to use vector similarity

### Phase 4: Multi-Provider AI

1. Build provider abstraction
2. Add Claude and Gemini providers
3. Add provider selection in settings
4. Add streaming support

---

## 15. Recommendations

### Immediate Priorities

| Priority | Action | Impact |
|----------|--------|--------|
| 🔴 Critical | Extract engines from monolithic files | Foundation for everything else |
| 🔴 Critical | Add input validation (Zod) to all API routes | Security |
| 🟡 High | Build the Pedagogical Engine | Lesson quality |
| 🟡 High | Add PDF text extraction to RAG | Uploaded files actually useful |
| 🟢 Medium | Build the Validation Engine | Quality assurance |
| 🟢 Medium | Add Word/PDF export | Teacher workflow completion |
| 🔵 Low | Add vector embeddings | Better retrieval |
| 🔵 Low | Add streaming responses | User experience |

### Architecture Principles

1. **Each engine is testable in isolation** — mock its dependencies, test its logic
2. **The AI Engine is stateless and dumb** — all intelligence lives in other engines
3. **Official data flows one way** — Curriculum Engine → downstream (never backward)
4. **Every generated element has a source** — Validation Engine enforces this
5. **The Pedagogical Engine is deterministic** — same input always produces same structure
6. **RAG is additive, not required** — the system works without uploaded files; they only improve quality

---

*This document is the blueprint for BioNova 2.0. It describes the target architecture without implementing any code. All existing functionality is preserved and reorganized into a scalable, maintainable system.*