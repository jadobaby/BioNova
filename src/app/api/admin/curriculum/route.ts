import { db } from "@/db";
import { levels, branches, domains, units, lessons } from "@/db/schema";
import { getUserFromRequest, isAdmin } from "@/lib/auth";
import { eq, asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

// جلب هيكل المنهاج الكامل (مشرف فقط)
export async function GET(request: Request) {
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

    const url = new URL(request.url);
    const action = url.searchParams.get("action");

    // إحصائيات سريعة
    if (action === "stats") {
      const allLevels = await db.select().from(levels).orderBy(asc(levels.order));
      const allBranches = await db.select().from(branches);
      const allDomains = await db.select().from(domains);
      const allUnits = await db.select().from(units);
      const allLessons = await db.select().from(lessons);

      return Response.json({
        stats: {
          levels: allLevels.length,
          branches: allBranches.length,
          domains: allDomains.length,
          units: allUnits.length,
          lessons: allLessons.length,
        },
        levelsList: allLevels,
      });
    }

    // جلب الهيكل الكامل
    const allLevels = await db.select().from(levels).orderBy(asc(levels.order));

    const tree = [];
    for (const level of allLevels) {
      const lvlBranches = await db.select().from(branches).where(eq(branches.levelId, level.id));
      const branchTree = [];

      for (const branch of lvlBranches) {
        const brDomains = await db.select().from(domains).where(eq(domains.branchId, branch.id)).orderBy(asc(domains.order));
        const domainTree = [];

        for (const domain of brDomains) {
          const domUnits = await db.select().from(units).where(eq(units.domainId, domain.id)).orderBy(asc(units.order));
          const unitTree = [];

          for (const unit of domUnits) {
            const unitLessons = await db.select().from(lessons).where(eq(lessons.unitId, unit.id)).orderBy(asc(lessons.order));
            unitTree.push({ ...unit, lessons: unitLessons });
          }

          domainTree.push({ ...domain, units: unitTree });
        }

        branchTree.push({ ...branch, domains: domainTree });
      }

      tree.push({ ...level, branches: branchTree });
    }

    return Response.json({ tree });
  } catch (error) {
    console.error("Admin curriculum error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
