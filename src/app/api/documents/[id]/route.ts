import { db } from "@/db";
import { documents } from "@/db/schema";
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

    const [doc] = await db
      .select()
      .from(documents)
      .where(and(eq(documents.id, id), eq(documents.userId, user.userId)))
      .limit(1);

    if (!doc) {
      return Response.json({ error: "الوثيقة غير موجودة" }, { status: 404 });
    }

    return Response.json({ document: doc });
  } catch (error) {
    console.error("Get document error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json({ error: "غير مصرح" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { title, content, isFavorite } = body;

    const updates: Partial<{
      title: string;
      content: string;
      isFavorite: boolean;
      updatedAt: Date;
    }> = { updatedAt: new Date() };

    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (isFavorite !== undefined) updates.isFavorite = isFavorite;

    const [updated] = await db
      .update(documents)
      .set(updates)
      .where(and(eq(documents.id, id), eq(documents.userId, user.userId)))
      .returning();

    if (!updated) {
      return Response.json({ error: "الوثيقة غير موجودة" }, { status: 404 });
    }

    return Response.json({ document: updated });
  } catch (error) {
    console.error("Update document error:", error);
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
      .delete(documents)
      .where(and(eq(documents.id, id), eq(documents.userId, user.userId)));

    return Response.json({ success: true });
  } catch (error) {
    console.error("Delete document error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
