import { db } from "@/db";
import { conversations } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { eq, desc, and } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json({ error: "غير مصرح" }, { status: 401 });
    }

    const convs = await db
      .select({
        id: conversations.id,
        title: conversations.title,
        createdAt: conversations.createdAt,
        updatedAt: conversations.updatedAt,
      })
      .from(conversations)
      .where(eq(conversations.userId, user.userId))
      .orderBy(desc(conversations.updatedAt));

    return Response.json({ conversations: convs });
  } catch (error) {
    console.error("Get conversations error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json({ error: "غير مصرح" }, { status: 401 });
    }

    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return Response.json({ error: "المعرف مطلوب" }, { status: 400 });
    }

    // التحقق من الملكية: لا يمكن حذف محادثات الآخرين
    await db
      .delete(conversations)
      .where(and(eq(conversations.id, id), eq(conversations.userId, user.userId)));

    return Response.json({ success: true });
  } catch (error) {
    console.error("Delete conversation error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
