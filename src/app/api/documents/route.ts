import { db } from "@/db";
import { documents } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { eq, desc, and } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json({ error: "غير مصرح" }, { status: 401 });
    }

    const url = new URL(request.url);
    const type = url.searchParams.get("type");

    const conditions = [eq(documents.userId, user.userId)];
    if (type) {
      conditions.push(eq(documents.type, type));
    }

    const docs = await db
      .select()
      .from(documents)
      .where(and(...conditions))
      .orderBy(desc(documents.createdAt));

    return Response.json({ documents: docs });
  } catch (error) {
    console.error("Get documents error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json({ error: "غير مصرح" }, { status: 401 });
    }

    const body = await request.json();
    const { title, type, level, unit, content, metadata } = body;

    const [doc] = await db
      .insert(documents)
      .values({
        userId: user.userId,
        title,
        type,
        level,
        unit: unit || null,
        content,
        metadata: metadata || null,
      })
      .returning();

    return Response.json({ document: doc });
  } catch (error) {
    console.error("Create document error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
