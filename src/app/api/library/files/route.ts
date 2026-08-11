import { db } from "@/db";
import { libraryFiles } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { uploadFileSchema } from "@/lib/validation";
import { indexUploadedFile } from "@/engines/rag";
import { eq, desc, and, or, ilike } from "drizzle-orm";
import { extractPdfText } from "@/lib/pdf-extract";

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

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "بيانات غير صالحة" }, { status: 400 });
    }

    const parsed = uploadFileSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "البيانات ناقصة" },
        { status: 400 }
      );
    }

    const {
      title, description, category, levelCode, branchCode,
      domainName, unitName, lessonTitle, fileType, fileName,
      fileSize, fileData, tags, isPublic
    } = parsed.data;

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
    let indexed = false;
    try {
      const base64Data = fileData.split(",")[1] || fileData;
      let textContent = "";

      if (fileType === "pdf") {
        // قراءة فعلية لمحتوى ملف PDF عبر pdf-parse
        textContent = await extractPdfText(base64Data);
      } else if (fileType === "doc" || fileType === "pptx") {
        // الملفات المعقدة: العنوان والوصف كمحتوى أولي
        textContent = `${title}\n${description || ""}\n${lessonTitle || ""}`;
      } else {
        // محاولة فك base64 كنص
        try {
          const decoded = Buffer.from(base64Data, "base64").toString("utf-8");
          if (!decoded.includes("\ufffd") && decoded.length >= 10) {
            textContent = decoded;
          } else {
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
        indexed = true;
      }
    } catch (indexError) {
      console.error("Indexing error (non-blocking):", indexError);
    }

    return Response.json({ file, indexed });
  } catch (error) {
    console.error("Upload file error:", error);
    return Response.json({ error: "حدث خطأ أثناء الرفع" }, { status: 500 });
  }
}
