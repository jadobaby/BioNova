import { db } from "@/db";
import { conversations } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { idParamSchema } from "@/lib/validation";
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

    const { id: rawId } = await params;
    const id = idParamSchema.safeParse(rawId);
    if (!id.success) {
      return Response.json({ error: "معرف غير صالح" }, { status: 400 });
    }

    const [conv] = await db
      .select()
      .from(conversations)
      .where(and(eq(conversations.id, id.data), eq(conversations.userId, user.userId)))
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

    const { id: rawId } = await params;
    const id = idParamSchema.safeParse(rawId);
    if (!id.success) {
      return Response.json({ error: "معرف غير صالح" }, { status: 400 });
    }

    await db
      .delete(conversations)
      .where(and(eq(conversations.id, id.data), eq(conversations.userId, user.userId)));

    return Response.json({ success: true });
  } catch (error) {
    console.error("Delete conversation error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
