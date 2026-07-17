import { db } from "@/db";
import { libraryFiles } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { eq, desc, and, or, ilike } from "drizzle-orm";
import { indexUploadedFile } from "@/lib/rag-engine";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) return Response.json({ error: "غير مصرح" }, { status: 401 });

    const url = new URL(request.url);
    const category = url.searchParams.get("category");
    const levelCode = url.searchParams.get("level");
    const lessonTitle = url.searchParams.get("lesson");
    const search = url.searchParams.get("search");

    const conditions = [
      or(
        eq(libraryFiles.userId, user.userId),
        eq(libraryFiles.isPublic, true)
      )
    ];

    if (category) conditions.push(eq(libraryFiles.category, category));
    if (levelCode) conditions.push(eq(libraryFiles.levelCode, levelCode));
    if (lessonTitle) conditions.push(eq(libraryFiles.lessonTitle, lessonTitle));
    if (search) conditions.push(ilike(libraryFiles.title, `%${search}%`));

    const files = await db
      .select({
        id: libraryFiles.id,
        userId: libraryFiles.userId,
        title: libraryFiles.title,
        description: libraryFiles.description,
        category: libraryFiles.category,
        levelCode: libraryFiles.levelCode,
        branchCode: libraryFiles.branchCode,
        domainName: libraryFiles.domainName,
        unitName: libraryFiles.unitName,
        lessonTitle: libraryFiles.lessonTitle,
        fileType: libraryFiles.fileType,
        fileName: libraryFiles.fileName,
        fileSize: libraryFiles.fileSize,
        tags: libraryFiles.tags,
        isPublic: libraryFiles.isPublic,
        createdAt: libraryFiles.createdAt,
      })
      .from(libraryFiles)
      .where(and(...conditions))
      .orderBy(desc(libraryFiles.createdAt))
      .limit(100);

    return Response.json({ files });
  } catch (error) {
    console.error("Get library files error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) return Response.json({ error: "غير مصرح" }, { status: 401 });

    const body = await request.json();
    const {
      title, description, category, levelCode, branchCode,
      domainName, unitName, lessonTitle, fileType, fileName,
      fileSize, fileData, tags, isPublic
    } = body;

    if (!title || !category || !fileType || !fileName || !fileData) {
      return Response.json({ error: "البيانات ناقصة" }, { status: 400 });
    }

    // التحقق من حجم الملف (max 10MB base64)
    if (fileData.length > 14_000_000) {
      return Response.json({ error: "حجم الملف كبير جدًا (الحد الأقصى 10 ميغابايت)" }, { status: 400 });
    }

    const [file] = await db
      .insert(libraryFiles)
      .values({
        userId: user.userId,
        title,
        description: description || null,
        category,
        levelCode: levelCode || null,
        branchCode: branchCode || null,
        domainName: domainName || null,
        unitName: unitName || null,
        lessonTitle: lessonTitle || null,
        fileType,
        fileName,
        fileSize: fileSize || null,
        fileData,
        tags: tags || null,
        isPublic: isPublic || false,
      })
      .returning({
        id: libraryFiles.id,
        title: libraryFiles.title,
        category: libraryFiles.category,
        fileName: libraryFiles.fileName,
        createdAt: libraryFiles.createdAt,
      });

    // فهرسة المحتوى النصي للبحث (RAG)
    try {
      // استخراج النص من base64 (للملفات النصية)
      const base64Data = fileData.split(",")[1] || fileData;
      let textContent = "";

      if (fileType === "doc" || fileType === "pdf") {
        // للملفات المعقدة: نستخدم العنوان والوصف كمحتوى أولي
        textContent = `${title}\n${description || ""}\n${lessonTitle || ""}`;
      } else {
        // محاولة فك base64 كنص
        try {
          textContent = Buffer.from(base64Data, "base64").toString("utf-8");
          // التحقق أنه نص صالح
          if (textContent.includes("\ufffd") || textContent.length < 10) {
            textContent = `${title}\n${description || ""}`;
          }
        } catch {
          textContent = `${title}\n${description || ""}`;
        }
      }

      if (textContent.length > 10) {
        await indexUploadedFile(
          file.id, textContent, title,
          category, levelCode || null,
          branchCode || null, lessonTitle || null
        );
      }
    } catch (indexError) {
      console.error("Indexing error (non-blocking):", indexError);
    }

    return Response.json({ file, indexed: true });
  } catch (error) {
    console.error("Upload file error:", error);
    return Response.json({ error: "حدث خطأ أثناء الرفع" }, { status: 500 });
  }
}
