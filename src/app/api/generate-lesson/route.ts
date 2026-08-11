import { getUserFromRequest } from "@/lib/auth";
import { generateLesson } from "@/engines/lesson-generator";
import { generateLessonSchema } from "@/lib/validation";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) return Response.json({ error: "غير مصرح" }, { status: 401 });

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "بيانات غير صالحة" }, { status: 400 });
    }

    const parsed = generateLessonSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "بيانات غير صالحة" },
        { status: 400 }
      );
    }

    const { levelCode, branchCode, lessonTitle, teacherName, institution, schoolYear, sessionNumber } = parsed.data;

    // المسار الكامل: المنهاج ← RAG ← المعرفة ← البيداغوجيا ← البرومبت ← AI ← التحقق ← التجميع
    const result = await generateLesson({
      levelCode,
      branchCode,
      lessonTitle,
      teacherName: teacherName || "",
      institution: institution || "",
      schoolYear: schoolYear || undefined,
      sessionNumber: sessionNumber || 1,
    });

    return Response.json({
      lessonPlan: result.lessonPlan,
      context: result.context,
      pipeline: result.pipeline,
    });
  } catch (error) {
    console.error("Generate lesson error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
