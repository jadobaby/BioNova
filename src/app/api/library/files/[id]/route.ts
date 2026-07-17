import { db } from "@/db";
import { libraryFiles } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { eq, and } from "drizzle-orm";

export const dynamic = "force-dynamic";

// تحميل الملف
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) return Response.json({ error: "غير مصرح" }, { status: 401 });

    const { id } = await params;

    const [file] = await db
      .select()
      .from(libraryFiles)
      .where(eq(libraryFiles.id, id))
      .limit(1);

    if (!file) {
      return Response.json({ error: "الملف غير موجود" }, { status: 404 });
    }

    // التحقق من الصلاحية
    if (file.userId !== user.userId && !file.isPublic) {
      return Response.json({ error: "غير مصرح" }, { status: 403 });
    }

    return Response.json({ file });
  } catch (error) {
    console.error("Get file error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

// حذف ملف
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) return Response.json({ error: "غير مصرح" }, { status: 401 });

    const { id } = await params;

    await db
      .delete(libraryFiles)
      .where(and(eq(libraryFiles.id, id), eq(libraryFiles.userId, user.userId)));

    return Response.json({ success: true });
  } catch (error) {
    console.error("Delete file error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
