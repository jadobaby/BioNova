import { seedFullCurriculum } from "@/lib/seed-curriculum";
import { getUserFromRequest, isAdmin } from "@/lib/auth";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) return Response.json({ error: "غير مصرح" }, { status: 401 });

    const admin = await isAdmin(request);
    if (!admin) {
      return Response.json(
        { error: "صلاحيات المشرف مطلوبة لهذه العملية" },
        { status: 403 }
      );
    }

    const result = await seedFullCurriculum();
    return Response.json(result);
  } catch (error) {
    console.error("Seed error:", error);
    return Response.json({ error: "حدث خطأ أثناء تحميل المنهاج" }, { status: 500 });
  }
}
