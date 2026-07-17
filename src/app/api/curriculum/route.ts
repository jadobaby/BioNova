import { db } from "@/db";
import { levels, branches, domains, units, lessons } from "@/db/schema";
import { eq, asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const levelCode = url.searchParams.get("level");
  const branchCode = url.searchParams.get("branch");
  const domainCode = url.searchParams.get("domain");
  const unitCode = url.searchParams.get("unit");
  const lessonCode = url.searchParams.get("lesson");

  try {
    // درس محدد بكل بياناته
    if (levelCode && branchCode && domainCode && unitCode && lessonCode) {
      const [level] = await db.select().from(levels).where(eq(levels.code, levelCode)).limit(1);
      if (!level) return Response.json({ error: "المستوى غير موجود" }, { status: 404 });

      const branchList = await db.select().from(branches).where(eq(branches.levelId, level.id));
      const branch = branchList.find(b => b.code === branchCode);
      if (!branch) return Response.json({ error: "الشعبة غير موجودة" }, { status: 404 });

      const domainList = await db.select().from(domains).where(eq(domains.branchId, branch.id)).orderBy(asc(domains.order));
      const domain = domainList.find(d => d.code === domainCode);
      if (!domain) return Response.json({ error: "المجال غير موجود" }, { status: 404 });

      const unitList = await db.select().from(units).where(eq(units.domainId, domain.id)).orderBy(asc(units.order));
      const unit = unitList.find(u => u.code === unitCode);
      if (!unit) return Response.json({ error: "الوحدة غير موجودة" }, { status: 404 });

      const lessonList = await db.select().from(lessons).where(eq(lessons.unitId, unit.id)).orderBy(asc(lessons.order));
      const lesson = lessonList.find(l => l.code === lessonCode);
      if (!lesson) return Response.json({ error: "الدرس غير موجود" }, { status: 404 });

      return Response.json({
        data: {
          level: { code: level.code, name: level.name },
          branch: { code: branch.code, name: branch.name, fullName: branch.fullName },
          domain: { code: domain.code, name: domain.name },
          unit: { code: unit.code, name: unit.name, duration: unit.duration, terminalCompetency: unit.terminalCompetency, stageCompetency: unit.stageCompetency },
          lesson
        }
      });
    }

    // دروس وحدة
    if (levelCode && branchCode && domainCode && unitCode) {
      const unit = await findUnit(levelCode, branchCode, domainCode, unitCode);
      if (!unit) return Response.json({ lessons: [] });
      const lessonList = await db.select().from(lessons).where(eq(lessons.unitId, unit.id)).orderBy(asc(lessons.order));
      return Response.json({ lessons: lessonList.map(l => ({ code: l.code, title: l.title, duration: l.duration, sessionsCount: l.sessionsCount })) });
    }

    // وحدات مجال
    if (levelCode && branchCode && domainCode) {
      const domain = await findDomain(levelCode, branchCode, domainCode);
      if (!domain) return Response.json({ units: [] });
      const unitList = await db.select().from(units).where(eq(units.domainId, domain.id)).orderBy(asc(units.order));
      return Response.json({ units: unitList.map(u => ({ code: u.code, name: u.name, duration: u.duration, terminalCompetency: u.terminalCompetency, stageCompetency: u.stageCompetency })) });
    }

    // مجالات شعبة
    if (levelCode && branchCode) {
      const branch = await findBranch(levelCode, branchCode);
      if (!branch) return Response.json({ domains: [] });
      const domainList = await db.select().from(domains).where(eq(domains.branchId, branch.id)).orderBy(asc(domains.order));
      return Response.json({ domains: domainList.map(d => ({ code: d.code, name: d.name })) });
    }

    // شعب مستوى
    if (levelCode) {
      const [level] = await db.select().from(levels).where(eq(levels.code, levelCode)).limit(1);
      if (!level) return Response.json({ branches: [] });
      const branchList = await db.select().from(branches).where(eq(branches.levelId, level.id));
      return Response.json({ branches: branchList.map(b => ({ code: b.code, name: b.name, fullName: b.fullName })) });
    }

    // كل المستويات
    const allLevels = await db.select().from(levels).orderBy(asc(levels.order));
    return Response.json({ levels: allLevels.map(l => ({ code: l.code, name: l.name })) });

  } catch (error) {
    console.error("Curriculum API error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

async function findBranch(levelCode: string, branchCode: string) {
  const [level] = await db.select().from(levels).where(eq(levels.code, levelCode)).limit(1);
  if (!level) return null;
  const branchList = await db.select().from(branches).where(eq(branches.levelId, level.id));
  return branchList.find(b => b.code === branchCode) || null;
}

async function findDomain(levelCode: string, branchCode: string, domainCode: string) {
  const branch = await findBranch(levelCode, branchCode);
  if (!branch) return null;
  const domainList = await db.select().from(domains).where(eq(domains.branchId, branch.id));
  return domainList.find(d => d.code === domainCode) || null;
}

async function findUnit(levelCode: string, branchCode: string, domainCode: string, unitCode: string) {
  const domain = await findDomain(levelCode, branchCode, domainCode);
  if (!domain) return null;
  const unitList = await db.select().from(units).where(eq(units.domainId, domain.id));
  return unitList.find(u => u.code === unitCode) || null;
}
