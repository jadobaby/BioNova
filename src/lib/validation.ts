// ============================================================
// مخططات التحقق من المدخلات (Zod) — تُستخدم في كل مسارات API
// ============================================================
import { z } from "zod";

// ---------- المصادقة ----------
export const registerSchema = z.object({
  name: z.string().min(2, "الاسم يجب أن يكون حرفين على الأقل").max(100),
  email: z.string().email("بريد إلكتروني غير صالح").max(200),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل").max(100),
  level: z.string().max(50).optional().nullable(),
  wilaya: z.string().max(50).optional().nullable(),
});

export const loginSchema = z.object({
  email: z.string().email("بريد إلكتروني غير صالح").max(200),
  password: z.string().min(1, "كلمة المرور مطلوبة").max(100),
});

// ---------- التوليد ----------
export const generateSchema = z.object({
  type: z.enum(["lesson_plan", "activity", "exam", "evaluation_grid", "scientific_text", "situation"]),
  level: z.string().min(1).max(50),
  topic: z.string().min(2).max(500),
  unit: z.string().max(200).optional(),
  instructions: z.string().max(2000).optional(),
});

export const generateLessonSchema = z.object({
  levelCode: z.string().min(1).max(20),
  branchCode: z.string().max(20).optional().default(""),
  lessonTitle: z.string().min(1).max(300),
  teacherName: z.string().max(100).optional(),
  institution: z.string().max(200).optional(),
  schoolYear: z.string().max(20).optional(),
  sessionNumber: z.number().int().min(1).max(60).optional(),
});

// ---------- التحسين ----------
export const improveSchema = z.object({
  content: z.string().min(1).max(20000),
  action: z.enum(["simplify", "deepen", "improve", "questions", "remedial"]),
  level: z.string().max(50).optional(),
  context: z.string().max(1000).optional(),
});

// ---------- المساعد ----------
export const chatSchema = z.object({
  message: z.string().min(1).max(5000),
  conversationId: z.string().uuid().optional().nullable(),
});

export const createConversationSchema = z.object({
  title: z.string().min(1).max(200),
});

// ---------- الوثائق ----------
export const createDocumentSchema = z.object({
  title: z.string().min(1).max(300),
  type: z.string().min(1).max(50),
  level: z.string().min(1).max(50),
  unit: z.string().max(200).optional().nullable(),
  content: z.string().min(1).max(100_000),
  metadata: z.record(z.string(), z.unknown()).optional().nullable(),
});

export const updateDocumentSchema = z
  .object({
    title: z.string().min(1).max(300).optional(),
    content: z.string().min(1).max(100_000).optional(),
    isFavorite: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "لا توجد حقول للتحديث" });

// ---------- مكتبة الملفات ----------
export const uploadFileSchema = z.object({
  title: z.string().min(1).max(300),
  description: z.string().max(2000).optional().nullable(),
  category: z.string().min(1).max(50),
  levelCode: z.string().max(20).optional().nullable(),
  branchCode: z.string().max(20).optional().nullable(),
  domainName: z.string().max(200).optional().nullable(),
  unitName: z.string().max(200).optional().nullable(),
  lessonTitle: z.string().max(300).optional().nullable(),
  fileType: z.enum(["pdf", "image", "doc", "pptx", "text"]).or(z.string().max(20)),
  fileName: z.string().min(1).max(300),
  fileSize: z.number().int().min(0).max(50_000_000).optional().nullable(),
  fileData: z.string().min(1).max(15_000_000, "حجم الملف كبير جدًا (الحد الأقصى 10 ميغابايت)"),
  tags: z.array(z.string().max(100)).optional().nullable(),
  isPublic: z.boolean().optional(),
});

// ---------- الملف الشخصي ----------
export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  level: z.string().max(50).optional().nullable(),
  wilaya: z.string().max(50).optional().nullable(),
  currentPassword: z.string().min(1).max(100).optional(),
  newPassword: z.string().min(6, "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل").max(100).optional(),
}).refine((v) => Object.keys(v).length > 0, { message: "لا توجد حقول للتحديث" });

// ---------- معرفات ----------
export const idParamSchema = z.string().uuid("معرف غير صالح");

// ---------- أدوات مساعدة ----------
/** تحليل JSON مع التقاط الأخطاء */
export function safeJsonParse(text: string): unknown | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
