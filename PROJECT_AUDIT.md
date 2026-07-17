# BioNova — Complete Project Audit

> **Date:** 2025  
> **Scope:** Full codebase analysis — no files modified  
> **Codebase:** 10,192 lines across 49 source files

---

## Table of Contents

1. [Complete Folder Tree](#1-complete-folder-tree)
2. [Source File Inventory](#2-source-file-inventory)
3. [Duplicate Files & Code](#3-duplicate-files--code)
4. [Dead Code](#4-dead-code)
5. [Unused Components](#5-unused-components)
6. [Unused API Routes](#6-unused-api-routes)
7. [Unused Database Tables](#7-unused-database-tables)
8. [Missing Indexes](#8-missing-indexes)
9. [Circular Imports](#9-circular-imports)
10. [Large Files (>300 lines)](#10-large-files-300-lines)
11. [Single Responsibility Violations](#11-single-responsibility-violations)
12. [Current RAG Architecture](#12-current-rag-architecture)
13. [Current AI Architecture](#13-current-ai-architecture)
14. [Authentication Flow](#14-authentication-flow)
15. [Database Architecture](#15-database-architecture)
16. [Frontend Architecture](#16-frontend-architecture)
17. [Performance Bottlenecks](#17-performance-bottlenecks)
18. [Security Issues](#18-security-issues)
19. [Technical Debt](#19-technical-debt)
20. [Refactoring Priorities](#20-refactoring-priorities)

---

## 1. Complete Folder Tree

```
/app/
├── .env
├── .gitignore
├── BIONOVA_CORE_DESIGN.md          (1,425 lines — architecture blueprint)
├── drizzle.config.json             (7 lines)
├── eslint.config.mjs               (8 lines)
├── next.config.ts                  (5 lines)
├── package.json                    (38 lines)
├── package-lock.json               (8,630 lines)
├── postcss.config.mjs              (7 lines)
├── tsconfig.json                   (42 lines)
│
├── public/
│   └── images/
│       └── hero-bio.jpg
│
└── src/                            (10,192 lines total)
    ├── db/
    │   ├── index.ts                (24 lines)
    │   └── schema.ts               (162 lines)
    │
    ├── lib/
    │   ├── auth.ts                 (27 lines)
    │   ├── curriculum-data.ts      (949 lines)  ⚠️ DEAD CODE
    │   ├── library-data.ts         (261 lines)
    │   ├── rag-engine.ts           (383 lines)
    │   └── seed-curriculum.ts      (352 lines)
    │
    ├── components/
    │   └── DashboardShell.tsx       (175 lines)
    │
    └── app/
        ├── globals.css              (98 lines)
        ├── layout.tsx               (28 lines)
        ├── page.tsx                 (312 lines)
        │
        ├── (auth)/
        │   ├── layout.tsx           (11 lines)
        │   ├── login/page.tsx       (122 lines)
        │   └── register/page.tsx    (231 lines)
        │
        ├── dashboard/
        │   ├── layout.tsx           (6 lines)
        │   ├── page.tsx             (236 lines)
        │   ├── admin/page.tsx       (195 lines)
        │   ├── ai/page.tsx          (289 lines)
        │   ├── assistant/page.tsx   (353 lines)
        │   ├── create-lesson/page.tsx (493 lines)
        │   ├── curriculum/page.tsx  (497 lines) ⚠️ HARDCODED DATA
        │   ├── documents/page.tsx   (423 lines)
        │   ├── generate/page.tsx    (391 lines)
        │   ├── help/page.tsx        (252 lines)
        │   ├── library/page.tsx     (500 lines)
        │   ├── settings/page.tsx    (354 lines)
        │   ├── stats/page.tsx       (201 lines)
        │   ├── tools/page.tsx       (255 lines)
        │   └── tools/improve/page.tsx (314 lines)
        │
        └── api/
            ├── health/route.ts      (13 lines)
            ├── auth/login/route.ts  (68 lines)
            ├── auth/register/route.ts (74 lines)
            ├── chat/route.ts        (253 lines)
            ├── curriculum/route.ts  (109 lines)
            ├── generate/route.ts    (547 lines) ⚠️ LARGEST API
            ├── generate-lesson/route.ts (192 lines)
            ├── improve/route.ts     (254 lines)
            ├── documents/route.ts   (64 lines)
            ├── documents/[id]/route.ts (100 lines)
            ├── conversations/route.ts (56 lines)
            ├── conversations/[id]/route.ts (58 lines)
            ├── library/route.ts     (34 lines)
            ├── library/files/route.ts (149 lines)
            ├── library/files/[id]/route.ts (61 lines)
            ├── user/profile/route.ts (106 lines)
            ├── user/stats/route.ts  (71 lines)
            ├── admin/seed/route.ts  (17 lines)
            └── admin/curriculum/route.ts (72 lines)
```

---

## 2. Source File Inventory

### Configuration Files

| File | Purpose | Lines | Dependencies |
|------|---------|-------|-------------|
| `package.json` | Dependencies & scripts | 38 | — |
| `tsconfig.json` | TypeScript config | 42 | — |
| `next.config.ts` | Next.js settings | 5 | — |
| `drizzle.config.json` | Drizzle ORM config | 7 | — |
| `postcss.config.mjs` | PostCSS + Tailwind | 7 | — |
| `eslint.config.mjs` | ESLint rules | 8 | — |
| `.env` | Environment variables | 2 | — |
| `.gitignore` | Git ignore rules | 28 | — |

### Database Layer

| File | Purpose | Lines | Dependencies |
|------|---------|-------|-------------|
| `src/db/index.ts` | PG pool + Drizzle client | 24 | `drizzle-orm/node-postgres`, `pg` |
| `src/db/schema.ts` | 8 table definitions + types | 162 | `drizzle-orm/pg-core` |

### Library Layer

| File | Purpose | Lines | Dependencies |
|------|---------|-------|-------------|
| `src/lib/auth.ts` | JWT sign/verify/extract | 27 | `jsonwebtoken` |
| `src/lib/curriculum-data.ts` | Static curriculum (TypeScript) | 949 | None |
| `src/lib/library-data.ts` | Static lesson documents | 261 | None |
| `src/lib/rag-engine.ts` | RAG: retrieval + chunking + prompts | 383 | `@/db`, `@/db/schema`, `drizzle-orm` |
| `src/lib/seed-curriculum.ts` | Fills curriculum DB tables | 352 | `@/db`, `@/db/schema` |

### Components

| File | Purpose | Lines | Dependencies |
|------|---------|-------|-------------|
| `src/components/DashboardShell.tsx` | Sidebar + topbar layout | 175 | `next/link`, `next/navigation`, `react` |

### Pages — Auth

| File | Purpose | Lines | Dependencies |
|------|---------|-------|-------------|
| `src/app/(auth)/layout.tsx` | Auth pages wrapper | 11 | `react` |
| `src/app/(auth)/login/page.tsx` | Login form | 122 | `next/link`, `next/navigation`, `react` |
| `src/app/(auth)/register/page.tsx` | Register form + 58 wilayas | 231 | `next/link`, `next/navigation`, `react` |

### Pages — Dashboard

| File | Purpose | Lines | Dependencies |
|------|---------|-------|-------------|
| `src/app/dashboard/layout.tsx` | Dashboard wrapper | 6 | `DashboardShell` |
| `src/app/dashboard/page.tsx` | Home: stats + quick actions | 236 | `next/link`, `react` |
| `src/app/dashboard/create-lesson/page.tsx` | 3-step wizard + 9-tab viewer | 493 | `react` |
| `src/app/dashboard/library/page.tsx` | File upload + browse + view | 500 | `react` |
| `src/app/dashboard/curriculum/page.tsx` | Tree browser (HARDCODED data) | 497 | `next/link`, `react` |
| `src/app/dashboard/documents/page.tsx` | Saved documents CRUD | 423 | `react` |
| `src/app/dashboard/generate/page.tsx` | Generic doc generator | 391 | `next/navigation`, `react` |
| `src/app/dashboard/settings/page.tsx` | Profile + password | 354 | `react` |
| `src/app/dashboard/assistant/page.tsx` | AI chat interface | 353 | `react` |
| `src/app/dashboard/tools/improve/page.tsx` | Content improvement | 314 | `next/navigation`, `react` |
| `src/app/dashboard/ai/page.tsx` | AI info page (static) | 289 | `next/link` |
| `src/app/dashboard/tools/page.tsx` | Tools catalog | 255 | `next/link` |
| `src/app/dashboard/help/page.tsx` | FAQ & guides | 252 | `react` |
| `src/app/dashboard/stats/page.tsx` | Usage statistics | 201 | `react` |
| `src/app/dashboard/admin/page.tsx` | Curriculum management | 195 | `react` |
| `src/app/page.tsx` | Landing page | 312 | `next/link` |

### API Routes

| File | Purpose | Lines | Auth | Dependencies |
|------|---------|-------|------|-------------|
| `api/health/route.ts` | DB ping | 13 | No | `@/db`, `drizzle-orm` |
| `api/auth/login/route.ts` | Login | 68 | No | `@/db`, `bcryptjs` |
| `api/auth/register/route.ts` | Register | 74 | No | `@/db`, `bcryptjs` |
| `api/generate/route.ts` | Generic doc gen (6 types) | 547 | Yes | `@/lib/auth` |
| `api/generate-lesson/route.ts` | RAG lesson gen | 192 | Yes | `@/lib/rag-engine` |
| `api/chat/route.ts` | AI chat + conversations | 253 | Yes | `@/db`, `@/lib/auth` |
| `api/improve/route.ts` | Content tools | 254 | Yes | `@/lib/auth` |
| `api/curriculum/route.ts` | Curriculum queries | 109 | No | `@/db` |
| `api/documents/route.ts` | Docs CRUD | 64 | Yes | `@/db` |
| `api/documents/[id]/route.ts` | Single doc ops | 100 | Yes | `@/db` |
| `api/conversations/route.ts` | Conv list + delete | 56 | Yes | `@/db` |
| `api/conversations/[id]/route.ts` | Single conv | 58 | Yes | `@/db` |
| `api/library/route.ts` | Static library data | 34 | No | `@/lib/library-data` |
| `api/library/files/route.ts` | File upload + list | 149 | Yes | `@/db`, `@/lib/rag-engine` |
| `api/library/files/[id]/route.ts` | File get + delete | 61 | Yes | `@/db` |
| `api/user/profile/route.ts` | Profile CRUD | 106 | Yes | `@/db`, `bcryptjs` |
| `api/user/stats/route.ts` | Usage stats | 71 | Yes | `@/db` |
| `api/admin/seed/route.ts` | Seed curriculum | 17 | Yes | `@/lib/seed-curriculum` |
| `api/admin/curriculum/route.ts` | Curriculum tree | 72 | Yes | `@/db` |

---

## 3. Duplicate Files & Code

### 🔴 Critical: Three Curriculum Data Sources

The curriculum data exists in **three separate, unsynchronized** locations:

| Source | File | Used By |
|--------|------|---------|
| **Static TypeScript** | `src/lib/curriculum-data.ts` (949 lines) | **NOTHING** — completely dead |
| **Static TypeScript** | `src/app/dashboard/curriculum/page.tsx` (hardcoded inside component) | Curriculum browser page |
| **PostgreSQL DB** | `lessons`, `units`, `domains`, `branches`, `levels` tables | `api/curriculum`, `api/generate-lesson`, `api/admin` |

This means the curriculum browser page shows **different data** than what the lesson generator uses.

### 🟡 Duplicated Constants

| Constant | Files Where Duplicated |
|----------|----------------------|
| `docTypeLabels` (6 doc types with icons/colors) | `dashboard/page.tsx`, `dashboard/documents/page.tsx`, `dashboard/stats/page.tsx` — **3 copies** |
| `wilayas` (58 Algerian wilayas array) | `(auth)/register/page.tsx`, `dashboard/settings/page.tsx` — **2 copies** |
| `roleLabels` (teacher/trainee/trainer/inspector) | `components/DashboardShell.tsx`, `dashboard/settings/page.tsx` — **2 copies** |
| `levels` select options | `dashboard/generate/page.tsx`, `dashboard/create-lesson/page.tsx`, `dashboard/tools/improve/page.tsx` — **3 copies** |

### 🟡 Duplicated Interface Definitions

Interfaces defined multiple times across files instead of shared:

| Interface | Count | Files |
|-----------|-------|-------|
| `Stats` | 3 | `dashboard/page.tsx`, `stats/page.tsx`, `admin/page.tsx` |
| `Level` | 2 | `create-lesson/page.tsx`, `admin/page.tsx` |
| `LessonItem` | 2 | `create-lesson/page.tsx`, `admin/page.tsx` |
| `Document` | 2 | `documents/page.tsx`, `dashboard/page.tsx` |
| `UnitItem` | 2 | `create-lesson/page.tsx`, `admin/page.tsx` |

### 🟡 Duplicated Markdown Renderer

Lines ~270-330 in `generate/page.tsx` and lines ~250-300 in `documents/page.tsx` contain nearly identical markdown-to-JSX rendering logic (bold, headers, lists, tables). This is copy-pasted 2 times.

---

## 4. Dead Code

### 🔴 Completely Dead Files

| File | Lines | Evidence |
|------|-------|---------|
| `src/lib/curriculum-data.ts` | **949** | Zero imports anywhere in the project. Every exported function (`findLesson`, `getLevelBranches`, `getBranchDomains`, `getDomainUnits`, `getUnitLessons`, `getFullLessonData`) has **zero callers**. The static `curriculumData` array is never referenced. |

**Impact:** 949 lines (9.3% of total codebase) are completely dead.

### 🟡 Partially Dead Code

| Location | Dead Code | Reason |
|----------|-----------|--------|
| `rag-engine.ts` → `retrieveChunks()` | Function `chunkText()` and `indexUploadedFile()` are exported but `chunkText` is only called by `indexUploadedFile` (could be private) | Over-exported |
| `api/generate/route.ts` lines 150-547 | 397 lines of `generateDemoContent()` with 6 full demo responses in Arabic | Only used when no API key; bloats the route |
| `api/chat/route.ts` lines 120-253 | 133 lines of `generateDemoResponse()` with 5 hardcoded responses | Same: demo fallback bloat |
| `api/improve/route.ts` lines 120-254 | 134 lines of `generateDemoImprovement()` | Same pattern |
| `library-data.ts` → `getDocumentsForLesson()` | Exported but never called | Only `getLibraryForLesson` and `libraryData` are used |

---

## 5. Unused Components

| Component / Page | Status | Evidence |
|-----------------|--------|---------|
| `dashboard/curriculum/page.tsx` | **Functionally orphaned** | Contains its own hardcoded curriculum data (not from DB). Links to `/dashboard/generate` with query params that the generate page partially handles, but the data shown is inconsistent with the database. |
| `dashboard/help/page.tsx` | **Low value** | Removed from sidebar nav (no nav item points to it). Still accessible via URL `/dashboard/help` but not discoverable. |

---

## 6. Unused API Routes

| Route | Status | Evidence |
|-------|--------|---------|
| `api/library/route.ts` (GET) | **Nearly orphaned** | Only used by `dashboard/library/page.tsx` for the "builtin" tab, which shows static data from `library-data.ts` for exactly one lesson. This data is not connected to the DB at all. |

All other API routes are actively used by frontend pages.

---

## 7. Unused Database Tables

| Table | Schema Definition | Actually Used In API Routes |
|-------|------------------|---------------------------|
| `levels` | ✅ Defined | ✅ Used (curriculum, admin) |
| `branches` | ✅ Defined | ✅ Used (curriculum, admin) |
| `domains` | ✅ Defined | ✅ Used (curriculum, admin) |
| `units` | ✅ Defined | ✅ Used (curriculum, admin) |
| `lessons` | ✅ Defined | ✅ Used (curriculum, admin, RAG) |
| `users` | ✅ Defined | ✅ Used (auth, profile, stats) |
| `documents` | ✅ Defined | ✅ Used (documents API) |
| `conversations` | ✅ Defined | ✅ Used (chat, conversations API) |
| `library_files` | ✅ Defined | ✅ Used (library files API) |
| `knowledge_chunks` | ✅ Defined | ✅ Used (RAG engine, library files) |

**Result:** No fully unused tables. All 10 tables are referenced.

### Underused Table Columns

| Table | Column | Issue |
|-------|--------|-------|
| `lessons` | `keywords` | Defined as JSONB, never populated by seeder, never read |
| `lessons` | `textbookPages` | Set by seeder but never read by any API |
| `lessons` | `textbookActivities` | Set by seeder but never read by any API |
| `lessons` | `textbookDocuments` | Set by seeder but never read by any API |
| `documents` | `structuredContent` | Defined, never populated |
| `documents` | `lessonId` | FK defined, never populated (always null) |
| `library_files` | `domainName` | Defined, never used in queries |
| `library_files` | `unitName` | Defined, never used in queries |
| `library_files` | `tags` | Defined, never used in queries |
| `knowledge_chunks` | `metadata` | Defined, never populated |

---

## 8. Missing Indexes

### Current Indexes (12)

| Index | Table | Type |
|-------|-------|------|
| `users_pkey` | users | PK (UUID) |
| `users_email_unique` | users | Unique |
| `levels_pkey` | levels | PK |
| `levels_code_unique` | levels | Unique |
| `branches_pkey` | branches | PK |
| `domains_pkey` | domains | PK |
| `units_pkey` | units | PK |
| `lessons_pkey` | lessons | PK |
| `documents_pkey` | documents | PK |
| `conversations_pkey` | conversations | PK |
| `library_files_pkey` | library_files | PK |
| `knowledge_chunks_pkey` | knowledge_chunks | PK |

### 🔴 Missing Indexes (Critical)

| Table | Column(s) | Reason | Query Pattern |
|-------|-----------|--------|--------------|
| `documents` | `user_id` | Every document query filters by userId | `WHERE user_id = $1` |
| `documents` | `type` | Filter by document type | `WHERE type = $1` |
| `conversations` | `user_id` | Every conversation query filters by userId | `WHERE user_id = $1` |
| `library_files` | `user_id` | Every file query filters by userId | `WHERE user_id = $1` |
| `library_files` | `lesson_title` | RAG retrieval searches by lesson title | `WHERE lesson_title ILIKE $1` |
| `library_files` | `level_code` | Filter by level | `WHERE level_code = $1` |
| `knowledge_chunks` | `lesson_title` | RAG retrieval primary search | `WHERE lesson_title ILIKE $1` |
| `knowledge_chunks` | `level_code` | Combined with lesson search | `WHERE level_code = $1` |
| `knowledge_chunks` | `file_id` | Cascade operations | FK lookup |
| `branches` | `level_id` | Curriculum tree query | `WHERE level_id = $1` |
| `domains` | `branch_id` | Curriculum tree query | `WHERE branch_id = $1` |
| `units` | `domain_id` | Curriculum tree query | `WHERE domain_id = $1` |
| `lessons` | `unit_id` | Curriculum tree query | `WHERE unit_id = $1` |
| `lessons` | `title` | Lesson search by title | `WHERE title ILIKE $1` |

**Impact:** 14 missing indexes. The curriculum tree query in `admin/curriculum` executes up to **4 levels of nested loops** without indexes on foreign keys.

---

## 9. Circular Imports

**Result: No circular imports detected.**

Import graph is strictly hierarchical:
```
schema.ts ← db/index.ts ← lib/*.ts ← api/routes ← pages (client)
```

No file imports from a file that imports back from it.

---

## 10. Large Files (>300 lines)

| File | Lines | Concern |
|------|-------|---------|
| `src/lib/curriculum-data.ts` | **949** | 🔴 **DEAD CODE** — entirely unused |
| `src/app/api/generate/route.ts` | **547** | 🔴 Mixes prompt building + demo content (6 full templates) + API call |
| `src/app/dashboard/library/page.tsx` | **500** | 🟡 Upload modal + file grid + builtin docs + curriculum tab + 2 modals |
| `src/app/dashboard/curriculum/page.tsx` | **497** | 🟡 Contains hardcoded curriculum data + tree UI |
| `src/app/dashboard/create-lesson/page.tsx` | **493** | 🟡 3-step wizard + 9-tab viewer + helper components |
| `src/app/dashboard/documents/page.tsx` | **423** | 🟡 CRUD list + filters + viewer modal + editor |
| `src/app/dashboard/generate/page.tsx` | **391** | 🟡 Form + markdown renderer |
| `src/lib/rag-engine.ts` | **383** | 🔴 5 different responsibilities in one file |
| `src/app/dashboard/settings/page.tsx` | **354** | 🟢 Acceptable (profile + password forms) |
| `src/app/dashboard/assistant/page.tsx` | **353** | 🟢 Acceptable (chat UI) |
| `src/lib/seed-curriculum.ts` | **352** | 🟢 Data file (expected to be large) |
| `src/app/dashboard/tools/improve/page.tsx` | **314** | 🟢 Acceptable |
| `src/app/page.tsx` | **312** | 🟢 Landing page (expected) |

**Files that urgently need splitting:** `generate/route.ts`, `rag-engine.ts`, `curriculum-data.ts` (or deletion).

---

## 11. Single Responsibility Violations

### 🔴 Critical Violations

| File | Responsibilities | Should Be |
|------|-----------------|-----------|
| `src/lib/rag-engine.ts` (383 lines) | 1. Curriculum retrieval from DB 2. Chunk retrieval from DB 3. File retrieval from DB 4. Source attribution 5. Prompt construction 6. Text chunking 7. File indexing | 5 separate modules: CurriculumRetriever, ChunkRetriever, PromptBuilder, Chunker, Indexer |
| `src/app/api/generate/route.ts` (547 lines) | 1. Authentication 2. Input parsing 3. Prompt building (6 different types) 4. OpenAI API call 5. Demo content generation (6 templates, 397 lines) | Route handler + PromptBuilder + AIService + DemoContentService |
| `src/app/api/chat/route.ts` (253 lines) | 1. Authentication 2. Conversation management 3. OpenAI API call 4. Demo response generation 5. Conversation persistence | Route handler + ChatService + AIService + DemoService |

### 🟡 Moderate Violations

| File | Issue |
|------|-------|
| `dashboard/library/page.tsx` (500 lines) | Contains UploadModal component (100+ lines) that should be extracted |
| `dashboard/create-lesson/page.tsx` (493 lines) | Contains full Viewer, Box, Sel, Inp components inline |
| `dashboard/curriculum/page.tsx` (497 lines) | Contains data + UI mixed (data should come from API) |

---

## 12. Current RAG Architecture

```
INGESTION (at file upload time)
─────────────────────────────────
POST /api/library/files
    │
    ├── Save file as base64 to library_files table
    │
    ├── Extract text:
    │   ├── Attempt Buffer.from(base64, "utf-8")
    │   └── Fallback: use title + description only
    │   ⚠️ PROBLEM: PDFs are NOT parsed — binary content decoded as UTF-8 produces garbage
    │
    ├── chunkText(content, 1000):
    │   └── Split by double newlines, merge until ~1000 chars
    │   ⚠️ PROBLEM: No overlap between chunks — context lost at boundaries
    │
    ├── Classify each chunk by keyword:
    │   └── "كفاءة" → competency, "نشاط" → activity, etc.
    │   ⚠️ PROBLEM: Naive keyword matching, high misclassification rate
    │
    └── INSERT INTO knowledge_chunks

RETRIEVAL (at lesson generation time)
─────────────────────────────────────
retrieveFullContext(levelCode, branchCode, lessonTitle)
    │
    ├── retrieveCurriculumData():
    │   └── SELECT * FROM lessons (ALL lessons) → filter in JavaScript
    │   ⚠️ PROBLEM: Full table scan, then string matching in JS
    │
    ├── retrieveChunks():
    │   └── SELECT FROM knowledge_chunks WHERE lesson_title ILIKE %input%
    │   ⚠️ PROBLEM: No semantic search, only substring matching
    │   ⚠️ PROBLEM: No relevance ranking
    │
    └── retrieveRelatedFiles():
        └── SELECT FROM library_files WHERE lesson_title ILIKE %input%
        ⚠️ PROBLEM: Same substring matching

PROMPT BUILDING
───────────────
buildRAGPrompt():
    └── Concatenates: curriculum data + chunks + file refs + instructions
    ⚠️ PROBLEM: Single monolithic prompt, no token budget management
    ⚠️ PROBLEM: No block modularity
```

### RAG Verdict

| Aspect | Status | Issue |
|--------|--------|-------|
| PDF parsing | ❌ Non-functional | Binary decoded as UTF-8 |
| Word parsing | ❌ Non-functional | Same issue |
| Image OCR | ❌ Not implemented | — |
| Text chunking | ⚠️ Basic | No overlap, no semantic awareness |
| Chunk classification | ⚠️ Naive | Keyword-only |
| Search | ⚠️ Keyword only | ILIKE substring, no embeddings |
| Ranking | ❌ None | Results returned in insertion order |
| Embeddings | ❌ Not implemented | No vector column, no pgvector |

---

## 13. Current AI Architecture

```
AI FLOW
───────
3 independent AI entry points, each with its own:
  - System prompt (hardcoded in route file)
  - OpenAI fetch call (duplicated 3 times)
  - Demo fallback (duplicated 3 times)

Entry points:
  1. /api/generate         → Generic docs (6 types)
  2. /api/generate-lesson  → RAG lesson plans
  3. /api/chat             → Assistant chat
  4. /api/improve          → Content tools

PROVIDER
────────
  Single provider: OpenAI
  Model: gpt-4o-mini
  Endpoint: https://api.openai.com/v1/chat/completions
  Auth: process.env.OPENAI_API_KEY
  Streaming: ❌ No
  Response format: JSON mode (generate-lesson), text (others)
  Max tokens: 4000 (generate), 2000 (chat)
  Temperature: 0.7

FALLBACK
────────
  When no API key: each route has its own demo content
  generate/route.ts: 397 lines of demo Arabic content
  chat/route.ts: 133 lines of demo responses
  improve/route.ts: 134 lines of demo improvements
  generate-lesson/route.ts: fallback defaults (50 lines)

  Total demo content: ~714 lines across 4 files
```

### AI Verdict

| Aspect | Status | Issue |
|--------|--------|-------|
| Provider abstraction | ❌ None | OpenAI hardcoded in each route |
| Multi-model support | ❌ None | Only gpt-4o-mini |
| Streaming | ❌ Not implemented | Full blocking response |
| Error handling | ⚠️ Basic | Try/catch, falls back to demo |
| Retry logic | ❌ None | Single attempt |
| Token tracking | ❌ None | No usage logging |
| Cost tracking | ❌ None | No spending data |
| Prompt versioning | ❌ None | Prompts hardcoded in route files |
| Response caching | ❌ None | Identical requests re-call API |

---

## 14. Authentication Flow

```
CLIENT                          SERVER                         DATABASE
  │                               │                               │
  │  POST /api/auth/register      │                               │
  │  {name, email, password}      │                               │
  ├──────────────────────────────►│                               │
  │                               │  bcrypt.hash(pw, 10)          │
  │                               │  INSERT INTO users             │
  │                               ├──────────────────────────────►│
  │                               │  jwt.sign({userId, email},    │
  │                               │    secret, {expiresIn:"7d"})  │
  │  {token, user}                │                               │
  │◄──────────────────────────────┤                               │
  │                               │                               │
  │  localStorage.setItem("token")│                               │
  │  localStorage.setItem("user") │                               │
  │                               │                               │
  │  POST /api/xxx                │                               │
  │  Authorization: Bearer <tok>  │                               │
  ├──────────────────────────────►│                               │
  │                               │  jwt.verify(tok, secret)      │
  │                               │  → {userId, email} or null    │
  │                               │  if null → 401                │
```

### Auth Verdict

| Aspect | Status | Issue |
|--------|--------|-------|
| Password hashing | ✅ bcrypt (cost 10) | Secure |
| JWT signing | ✅ Works | — |
| Token storage | ⚠️ localStorage | Vulnerable to XSS; httpOnly cookies are safer |
| Token expiry | ⚠️ 7 days, no refresh | Long-lived token, no rotation |
| Secret | 🔴 Hardcoded fallback | `"bionova-secret-key-2024-dz"` in source code |
| Admin protection | 🔴 None | Admin routes (`/api/admin/*`) check auth but NOT admin role |
| Input validation | 🔴 None | No Zod/schema validation on any auth request |
| Rate limiting | 🔴 None | Unlimited login attempts |
| Session revocation | ❌ Not possible | No token blacklist |
| CSRF protection | ❌ None | — |

---

## 15. Database Architecture

### Schema Summary (10 tables)

```
users ──┬── documents
        ├── conversations
        └── library_files ──── knowledge_chunks

levels ── branches ── domains ── units ── lessons
```

### Table Sizes (estimated from seed)

| Table | Estimated Rows | Row Size |
|-------|---------------|----------|
| levels | 3 | Small |
| branches | 8 | Small |
| domains | ~12 | Small |
| units | ~15 | Medium (JSONB) |
| lessons | ~27 | Large (many JSONB fields) |
| users | Variable | Medium |
| documents | Variable | Large (full text content) |
| conversations | Variable | Large (messages JSONB) |
| library_files | Variable | **Very large** (base64 file data) |
| knowledge_chunks | Variable | Medium |

### Critical Schema Issues

| Issue | Severity | Detail |
|-------|----------|--------|
| File storage in DB | 🔴 Critical | `library_files.file_data` stores entire files as base64 text. A 5MB PDF becomes ~7MB of base64. 100 files = 700MB in a single column. |
| No FK indexes | 🔴 Critical | 14 foreign key columns have no indexes (see Section 8) |
| Lessons JSONB fields | 🟡 Medium | 12 JSONB fields on lessons table — complex to query, no validation |
| No `ON DELETE CASCADE` | 🟡 Medium | Deleting a user leaves orphaned documents, conversations, files |
| No `updated_at` on library_files | 🟢 Low | Cannot track file modifications |

---

## 16. Frontend Architecture

### Component Tree

```
RootLayout (RTL, Arabic font)
├── Landing Page (/)
│
├── Auth Layout (gradient background)
│   ├── Login Page
│   └── Register Page
│
└── Dashboard Layout
    └── DashboardShell (sidebar + topbar)
        ├── Home (stats, quick actions, recent docs)
        ├── Create Lesson (3-step wizard → 9-tab viewer)
        ├── Library (3 tabs: files, builtin, curriculum)
        ├── Generate (generic doc generator)
        ├── Assistant (chat interface)
        ├── Documents (CRUD list + viewer modal)
        ├── Curriculum (static tree browser)
        ├── Tools (catalog + improve sub-page)
        ├── AI Info (static info page)
        ├── Stats (charts)
        ├── Settings (profile + password)
        ├── Help (FAQ)
        └── Admin (curriculum management)
```

### Frontend Verdict

| Aspect | Status | Issue |
|--------|--------|-------|
| State management | ⚠️ Local state only | Each page manages its own state via `useState`; no shared state (Context/Zustand) |
| Auth state | 🔴 localStorage only | No React Context for auth; each page reads localStorage independently |
| Protected routes | ⚠️ Client-side only | `DashboardShell` checks localStorage; no middleware protection |
| Shared components | ⚠️ Minimal | Only `DashboardShell`; no shared Button, Input, Modal, Card components |
| Error handling | ⚠️ try/catch only | No React Error Boundaries |
| Loading states | ✅ Implemented | Each page has loading indicators |
| Mobile support | ✅ Implemented | Responsive sidebar, mobile menu |
| Accessibility | ⚠️ Limited | Arabic RTL works; no ARIA labels, no keyboard navigation |
| SEO | ✅ Acceptable | Metadata set on root layout |

---

## 17. Performance Bottlenecks

### 🔴 Critical

| Bottleneck | Location | Impact |
|-----------|----------|--------|
| **Full table scan in RAG** | `rag-engine.ts:65` — `db.select().from(lessons)` loads ALL lessons, then filters in JavaScript | O(n) scan on every lesson generation |
| **N+1 queries in admin tree** | `admin/curriculum/route.ts:41-55` — 4 nested loops, each executing a separate query | For 3 levels × 8 branches × 12 domains × 15 units = **~38 queries** per request |
| **Base64 files in DB** | `library_files.file_data` — full file content as base64 | 1 file read = entire base64 blob loaded into memory |
| **No query result caching** | Every page load re-fetches all data from API | Redundant DB hits on every navigation |
| **Blocking AI calls** | `generate-lesson/route.ts` — waits 5-15 seconds for OpenAI response | UI frozen during generation |

### 🟡 Medium

| Bottleneck | Location | Impact |
|-----------|----------|--------|
| No pagination on documents | `api/documents/route.ts` | Returns ALL user documents |
| No pagination on library files | `api/library/files/route.ts` | `LIMIT 100` but no page parameter |
| Multiple sequential API calls on dashboard | `dashboard/page.tsx` | Fetches `/api/documents` AND `/api/user/stats` sequentially |
| Curriculum tree fully loaded | `dashboard/admin/page.tsx` | Loads entire tree (all levels/branches/domains/units/lessons) at once |

---

## 18. Security Issues

### 🔴 Critical

| Issue | Location | Risk |
|-------|----------|------|
| **Hardcoded JWT secret** | `src/lib/auth.ts:3` — fallback `"bionova-secret-key-2024-dz"` | If `JWT_SECRET` env var is not set, all tokens use the same known key. Any attacker can forge tokens. |
| **No admin role check** | `api/admin/seed/route.ts`, `api/admin/curriculum/route.ts` | Any authenticated user can seed/destroy the entire curriculum database. Only checks `getUserFromRequest()`, not admin role. |
| **XSS via dangerouslySetInnerHTML** | `generate/page.tsx`, `documents/page.tsx`, `assistant/page.tsx`, `help/page.tsx` | AI-generated content is rendered as HTML. If the AI returns `<script>` tags or malicious HTML, it executes in the browser. |
| **No input validation** | All 19 API routes | No Zod/schema validation. Malformed JSON, unexpected types, or extra fields pass through unchecked. |
| **No rate limiting** | All API routes, especially `/api/auth/login` | Unlimited login attempts enable brute-force attacks. |

### 🟡 Medium

| Issue | Location | Risk |
|-------|----------|------|
| **SQL injection surface** | `rag-engine.ts:129-165` — user-provided `lessonTitle` interpolated into ILIKE | Drizzle ORM parameterizes queries, so this is mitigated, but the pattern is risky if ORM changes. |
| **Token in localStorage** | `(auth)/login/page.tsx:34` | XSS attack can steal token. httpOnly cookies are safer. |
| **No file type validation** | `api/library/files/route.ts` | Server accepts any file type. No MIME validation. |
| **No file size server validation** | `api/library/files/route.ts` | Only checks base64 length (~14MB), not actual file content. |
| **CORS not configured** | No CORS headers set | API accessible from any origin |

### 🟢 Low

| Issue | Location | Risk |
|-------|----------|------|
| No CSRF protection | All mutation routes | Mitigated by Bearer token auth (not cookies) |
| No Content Security Policy | `layout.tsx` | No CSP headers |
| No audit logging | — | No record of who did what |

---

## 19. Technical Debt

### Debt Inventory

| ID | Category | Description | Estimated Fix Effort |
|----|----------|-------------|---------------------|
| TD-01 | Dead Code | `curriculum-data.ts` (949 lines) is completely unused | 5 min (delete file) |
| TD-02 | Data Duplication | 3 separate curriculum data sources (static TS, hardcoded page, PostgreSQL) | 2 hours (consolidate to DB only) |
| TD-03 | Constant Duplication | `docTypeLabels`, `wilayas`, `roleLabels` duplicated across 2-3 files each | 1 hour (extract to shared constants) |
| TD-04 | Interface Duplication | Same TypeScript interfaces defined in 2-3 files | 1 hour (extract to shared types) |
| TD-05 | SRP Violation | `rag-engine.ts` has 5 responsibilities | 4 hours (split into modules) |
| TD-06 | SRP Violation | `generate/route.ts` has 5 responsibilities including 397 lines of demo content | 3 hours (extract demo + prompt) |
| TD-07 | Missing Indexes | 14 foreign key columns without indexes | 30 min (SQL migrations) |
| TD-08 | No Input Validation | Zero validation on all 19 API routes | 4 hours (add Zod schemas) |
| TD-09 | Admin Security | No admin role check on destructive operations | 1 hour (add isAdmin check) |
| TD-10 | File Storage | Binary files stored as base64 in PostgreSQL | 8 hours (migrate to S3) |
| TD-11 | AI Duplication | OpenAI fetch code duplicated 4 times | 2 hours (extract AIService) |
| TD-12 | Demo Content Bloat | ~714 lines of hardcoded demo content across 4 routes | 2 hours (extract to files) |
| TD-13 | Markdown Renderer | Copy-pasted markdown renderer in 2 files | 1 hour (extract component) |
| TD-14 | Auth State | No React Context for auth; each page reads localStorage | 2 hours (AuthContext) |
| TD-15 | RAG Broken for PDFs | PDF files are not parsed, only title indexed | 4 hours (add pdf-parse) |

**Total estimated debt: ~35 hours of refactoring work.**

---

## 20. Refactoring Priorities

### 🔴 CRITICAL (Do First)

| Priority | ID | Action | Impact | Effort |
|----------|----|--------|--------|--------|
| C1 | TD-01 | Delete `src/lib/curriculum-data.ts` | Remove 949 lines of dead code (9.3% of codebase) | 5 min |
| C2 | TD-09 | Add `isAdmin` to users table; protect admin routes | Prevent any user from destroying curriculum DB | 1 hour |
| C3 | TD-07 | Add 14 missing database indexes | Fix N+1 queries; prevent table scans | 30 min |
| C4 | Security | Replace hardcoded JWT fallback with required env var | Prevent token forgery | 15 min |
| C5 | Security | Sanitize `dangerouslySetInnerHTML` usage (4 files) | Prevent XSS from AI responses | 2 hours |

### 🟡 HIGH (Do Soon)

| Priority | ID | Action | Impact | Effort |
|----------|----|--------|--------|--------|
| H1 | TD-08 | Add Zod validation to all API routes | Prevent malformed requests | 4 hours |
| H2 | TD-02 | Remove hardcoded data from `curriculum/page.tsx`; use `/api/curriculum` | Single source of truth | 2 hours |
| H3 | TD-05 | Split `rag-engine.ts` into 5 modules | Maintainability | 4 hours |
| H4 | TD-11 | Extract shared AIService with provider abstraction | Eliminate 4x duplication | 2 hours |
| H5 | TD-15 | Add `pdf-parse` for PDF text extraction in RAG | Make uploaded PDFs actually useful | 4 hours |
| H6 | Performance | Fix full table scan in `retrieveCurriculumData()` | Use SQL WHERE instead of JS filter | 30 min |

### 🟢 MEDIUM (Plan For)

| Priority | ID | Action | Impact | Effort |
|----------|----|--------|--------|--------|
| M1 | TD-03 | Extract shared constants (`docTypeLabels`, `wilayas`, `roleLabels`) | DRY code | 1 hour |
| M2 | TD-04 | Extract shared TypeScript interfaces | DRY code | 1 hour |
| M3 | TD-06 | Extract demo content from route handlers into separate files | Cleaner routes | 2 hours |
| M4 | TD-13 | Extract shared MarkdownRenderer component | DRY code | 1 hour |
| M5 | TD-14 | Create AuthContext for React state | Better auth UX | 2 hours |
| M6 | TD-12 | Consolidate demo content into single service | Maintainability | 2 hours |
| M7 | Performance | Add pagination to documents and library files APIs | Scalability | 2 hours |

### 🔵 LOW (Nice to Have)

| Priority | ID | Action | Impact | Effort |
|----------|----|--------|--------|--------|
| L1 | TD-10 | Migrate file storage to S3/MinIO | DB performance | 8 hours |
| L2 | Feature | Add streaming AI responses | UX improvement | 4 hours |
| L3 | Feature | Add Word/PDF export | Teacher workflow | 6 hours |
| L4 | Feature | Add pgvector for semantic search | RAG quality | 6 hours |
| L5 | DevOps | Add CI/CD pipeline (lint + typecheck + build) | Code quality | 2 hours |
| L6 | Testing | Add unit tests for engines | Reliability | 8 hours |

---

### Summary Statistics

| Metric | Value |
|--------|-------|
| Total source files | 49 |
| Total source lines | 10,192 |
| Dead code lines | 949 (9.3%) |
| Duplicate code instances | 12 |
| Missing indexes | 14 |
| Security issues (critical) | 5 |
| API routes without validation | 19/19 (100%) |
| Large files (>300 lines) | 13 |
| SRP violations | 5 |
| Estimated tech debt | ~35 hours |

---

*Audit completed. No files were modified.*
