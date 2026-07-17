import { db } from "@/db";
import { documents, conversations } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { eq, count, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json({ error: "غير مصرح" }, { status: 401 });
    }

    // Get document counts by type
    const docStats = await db
      .select({
        type: documents.type,
        count: count(),
      })
      .from(documents)
      .where(eq(documents.userId, user.userId))
      .groupBy(documents.type);

    // Get total documents
    const [totalDocs] = await db
      .select({ count: count() })
      .from(documents)
      .where(eq(documents.userId, user.userId));

    // Get total conversations
    const [totalConvs] = await db
      .select({ count: count() })
      .from(conversations)
      .where(eq(conversations.userId, user.userId));

    // Get documents by level
    const levelStats = await db
      .select({
        level: documents.level,
        count: count(),
      })
      .from(documents)
      .where(eq(documents.userId, user.userId))
      .groupBy(documents.level);

    // Get recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentDocs = await db
      .select({ count: count() })
      .from(documents)
      .where(
        sql`${documents.userId} = ${user.userId} AND ${documents.createdAt} >= ${sevenDaysAgo}`
      );

    return Response.json({
      stats: {
        totalDocuments: totalDocs?.count || 0,
        totalConversations: totalConvs?.count || 0,
        documentsByType: docStats,
        documentsByLevel: levelStats,
        recentDocuments: recentDocs[0]?.count || 0,
      },
    });
  } catch (error) {
    console.error("Get stats error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
