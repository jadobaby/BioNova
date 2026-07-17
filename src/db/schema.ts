import { pgTable, text, timestamp, uuid, integer, jsonb, boolean } from "drizzle-orm/pg-core";

// ========== المستخدمين ==========
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("teacher"),
  level: text("level"),
  wilaya: text("wilaya"),
  institution: text("institution"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ========== قاعدة بيانات المنهاج ==========

// المستويات الدراسية
export const levels = pgTable("levels", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull().unique(), // 1AS, 2AS, 3AS
  name: text("name").notNull(), // السنة الأولى ثانوي
  order: integer("order").notNull(),
});

// الشعب
export const branches = pgTable("branches", {
  id: uuid("id").defaultRandom().primaryKey(),
  levelId: uuid("level_id").notNull().references(() => levels.id),
  code: text("code").notNull(), // SE, M, TM, GE, LP
  name: text("name").notNull(), // علوم تجريبية
  fullName: text("full_name").notNull(), // شعبة العلوم التجريبية
});

// المجالات التعلمية
export const domains = pgTable("domains", {
  id: uuid("id").defaultRandom().primaryKey(),
  branchId: uuid("branch_id").notNull().references(() => branches.id),
  code: text("code").notNull(),
  name: text("name").notNull(), // التنسيق الوظيفي في العضوية
  order: integer("order").notNull(),
});

// الوحدات التعليمية
export const units = pgTable("units", {
  id: uuid("id").defaultRandom().primaryKey(),
  domainId: uuid("domain_id").notNull().references(() => domains.id),
  code: text("code").notNull(),
  name: text("name").notNull(), // آليات التنظيم على مستوى العضوية
  order: integer("order").notNull(),
  duration: text("duration"), // المدة الزمنية المقررة
  terminalCompetency: text("terminal_competency"), // الكفاءة الختامية
  stageCompetency: text("stage_competency"), // الكفاءة المرحلية
});

// الدروس
export const lessons = pgTable("lessons", {
  id: uuid("id").defaultRandom().primaryKey(),
  unitId: uuid("unit_id").notNull().references(() => units.id),
  code: text("code").notNull(),
  title: text("title").notNull(), // المنعكس العضلي
  order: integer("order").notNull(),
  duration: text("duration"), // 4 ساعات
  sessionsCount: integer("sessions_count"), // عدد الحصص
  
  // الكفاءات والموارد
  targetLearnings: jsonb("target_learnings"), // التعلمات المستهدفة
  knowledgeResources: jsonb("knowledge_resources"), // الموارد المعرفية
  methodResources: jsonb("method_resources"), // الموارد المنهجية
  valueResources: jsonb("value_resources"), // الموارد القيمية
  transversalCompetencies: jsonb("transversal_competencies"), // الكفاءات العرضية
  prerequisites: jsonb("prerequisites"), // المكتسبات القبلية
  keyConcepts: jsonb("key_concepts"), // المفاهيم الأساسية
  keywords: jsonb("keywords"), // الكلمات المفتاحية (عربي/فرنسي)
  
  // محتوى الكتاب المدرسي
  textbookPages: text("textbook_pages"), // صفحات الكتاب
  textbookActivities: jsonb("textbook_activities"), // أنشطة الكتاب
  textbookDocuments: jsonb("textbook_documents"), // وثائق الكتاب
  
  // الأهداف والمؤشرات
  objectives: jsonb("objectives"), // الأهداف التعلمية
  indicators: jsonb("indicators"), // مؤشرات الكفاءة
  
  // معلومات إضافية
  pedagogicalTools: jsonb("pedagogical_tools"), // الوسائل البيداغوجية
  evaluationCriteria: jsonb("evaluation_criteria"), // معايير التقويم
});

// ========== وثائق الأستاذ ==========
export const documents = pgTable("documents", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id),
  lessonId: uuid("lesson_id").references(() => lessons.id),
  title: text("title").notNull(),
  type: text("type").notNull(),
  level: text("level").notNull(),
  unit: text("unit"), // الوحدة التعليمية
  content: text("content").notNull(),
  structuredContent: jsonb("structured_content"), // المحتوى المنظم (جداول، أقسام)
  metadata: jsonb("metadata"),
  isFavorite: boolean("is_favorite").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ========== المحادثات ==========
export const conversations = pgTable("conversations", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  messages: jsonb("messages").notNull().default("[]"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ========== ملفات المكتبة الرقمية ==========
export const libraryFiles = pgTable("library_files", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(), // curriculum, textbook, companion, progression, custom, image, document
  levelCode: text("level_code"), // 1AS, 2AS, 3AS
  branchCode: text("branch_code"), // SE, M, etc
  domainName: text("domain_name"),
  unitName: text("unit_name"),
  lessonTitle: text("lesson_title"),
  fileType: text("file_type").notNull(), // pdf, image, doc, pptx
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size"), // بايت
  fileData: text("file_data").notNull(), // base64 encoded
  tags: jsonb("tags"), // كلمات مفتاحية
  isPublic: boolean("is_public").default(false), // مشترك مع الجميع
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ========== أجزاء المعرفة (RAG Chunks) ==========
export const knowledgeChunks = pgTable("knowledge_chunks", {
  id: uuid("id").defaultRandom().primaryKey(),
  fileId: uuid("file_id").references(() => libraryFiles.id),
  source: text("source").notNull(), // curriculum, textbook, companion, guide, custom
  sourceTitle: text("source_title").notNull(), // اسم المصدر
  levelCode: text("level_code"),
  branchCode: text("branch_code"),
  lessonTitle: text("lesson_title"),
  chunkType: text("chunk_type").notNull(), // competency, learning, resource, activity, document, evaluation, methodology, concept, text
  title: text("title").notNull(), // عنوان القطعة
  content: text("content").notNull(), // المحتوى النصي
  metadata: jsonb("metadata"), // بيانات إضافية
  searchText: text("search_text").notNull(), // نص للبحث
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ========== الأنواع ==========
export type Level = typeof levels.$inferSelect;
export type Branch = typeof branches.$inferSelect;
export type Domain = typeof domains.$inferSelect;
export type Unit = typeof units.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type LibraryFile = typeof libraryFiles.$inferSelect;
export type KnowledgeChunk = typeof knowledgeChunks.$inferSelect;
