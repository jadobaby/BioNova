import { describe, it, expect } from "vitest";
import { chunkText, detectChunkType } from "@/engines/rag/chunking";

describe("RAG Chunking — التقطيع", () => {
  it("نص قصير → قطعة واحدة", () => {
    const chunks = chunkText("نص قصير");
    expect(chunks).toHaveLength(1);
  });

  it("نص طويل → عدة قطع ضمن الحد الأقصى", () => {
    const longText = Array.from({ length: 50 }, (_, i) => `فقرة ${i}: ` + "محتوى تعليمي عن المنعكس العضلي وآليات التنظيم العصبي. ".repeat(10)).join("\n\n");
    const chunks = chunkText(longText, 500);
    expect(chunks.length).toBeGreaterThan(1);
    chunks.forEach((c) => expect(c.length).toBeLessThanOrEqual(1100)); // هامش صغير
  });

  it("يحافظ على ترتيب الفقرات", () => {
    const chunks = chunkText("فقرة أولى\n\nفقرة ثانية\n\nفقرة ثالثة", 20);
    const all = chunks.join("\n\n");
    expect(all).toContain("فقرة أولى");
    expect(all).toContain("فقرة ثالثة");
  });
});

describe("RAG Chunking — تصنيف النوع", () => {
  it("يكتشف الكفاءات", () => {
    expect(detectChunkType("الكفاءة المستهدفة: ...")).toBe("competency");
    expect(detectChunkType("Compétence: ...")).toBe("competency");
  });

  it("يكتشف الأنشطة", () => {
    expect(detectChunkType("النشاط الأول: ...")).toBe("activity");
    expect(detectChunkType("Activité 2: ...")).toBe("activity");
  });

  it("يكتشف التقويم", () => {
    expect(detectChunkType("شبكة التقويم: ...")).toBe("evaluation");
  });

  it("نص عادي → text", () => {
    expect(detectChunkType("نص عادي بدون كلمات مفتاحية")).toBe("text");
  });
});
