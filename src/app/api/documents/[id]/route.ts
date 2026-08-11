import { db } from "@/db";
import { documents } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { updateDocumentSchema, idParamSchema } from "@/lib/validation";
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

    const [doc] = await db
      .select()
      .from(documents)
      .where(and(eq(documents.id, id.data), eq(documents.userId, user.userId)))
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

    const { id: rawId } = await params;
    const id = idParamSchema.safeParse(rawId);
    if (!id.success) {
      return Response.json({ error: "معرف غير صالح" }, { status: 400 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "بيانات غير صالحة" }, { status: 400 });
    }

    const parsed = updateDocumentSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "بيانات غير صالحة" },
        { status: 400 }
      );
    }

    const { title, content, isFavorite } = parsed.data;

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
      .where(and(eq(documents.id, id.data), eq(documents.userId, user.userId)))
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

    const { id: rawId } = await params;
    const id = idParamSchema.safeParse(rawId);
    if (!id.success) {
      return Response.json({ error: "معرف غير صالح" }, { status: 400 });
    }

    await db
      .delete(documents)
      .where(and(eq(documents.id, id.data), eq(documents.userId, user.userId)));

    return Response.json({ success: true });
  } catch (error) {
    console.error("Delete document error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
