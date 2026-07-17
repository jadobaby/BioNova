import { getLibraryForLesson, libraryData } from "@/lib/library-data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const level = url.searchParams.get("level");
  const branch = url.searchParams.get("branch");
  const domain = url.searchParams.get("domain");
  const unit = url.searchParams.get("unit");
  const lesson = url.searchParams.get("lesson");

  if (level && branch && domain && unit && lesson) {
    const library = getLibraryForLesson(level, branch, domain, unit, lesson);
    if (!library) {
      return Response.json({ documents: [], resources: null });
    }
    return Response.json({
      documents: library.documents,
      resources: library.resources,
    });
  }

  // إرجاع قائمة الدروس المتوفرة في المكتبة
  const available = Object.entries(libraryData).map(([key, lib]) => ({
    key,
    levelCode: lib.levelCode,
    branchCode: lib.branchCode,
    lessonTitle: lib.lessonTitle,
    documentsCount: lib.documents.length,
  }));

  return Response.json({ available });
}
