import { db } from "@/db";
import { conversations } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { eq, and } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json({ error: "غير مصرح" }, { status: 401 });
    }

    const { id } = await params;

    const [conv] = await db
      .select()
      .from(conversations)
      .where(and(eq(conversations.id, id), eq(conversations.userId, user.userId)))
      .limit(1);

    if (!conv) {
      return Response.json({ error: "المحادثة غير موجودة" }, { status: 404 });
    }

    return Response.json({ conversation: conv });
  } catch (error) {
    console.error("Get conversation error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json({ error: "غير مصرح" }, { status: 401 });
    }

    const { id } = await params;

    await db
      .delete(conversations)
      .where(and(eq(conversations.id, id), eq(conversations.userId, user.userId)));

    return Response.json({ success: true });
  } catch (error) {
    console.error("Delete conversation error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
