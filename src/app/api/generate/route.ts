import { getUserFromRequest } from "@/lib/auth";
import { completeChat } from "@/engines/ai";
import { generateSchema } from "@/lib/validation";
import { generateDemoContent } from "@/lib/demo-content";

export const maxDuration = 60;

const SYSTEM_PROMPT = `أنت BioNova، مساعد تربوي ذكي متخصص في مساعدة أساتذة علوم الطبيعة والحياة في التعليم الثانوي بالجزائر.

أنت تفهم:
- المنهاج الوطني الجزائري لعلوم الطبيعة والحياة
- المقاربة بالكفاءات
- المسعى العلمي (الملاحظة، طرح الإشكالية، الفرضيات، التجريب، الاستنتاج)
- مستويات التعليم الثانوي (1 ث، 2 ث، 3 ث) بجميع الشعب

عند إنشاء أي وثيقة تربوية:
1. التزم بالمنهاج الوطني الجزائري
2. استخدم المصطلحات العلمية الصحيحة بالعربية والفرنسية
3. طبّق المقاربة بالكفاءات
4. راعِ المسعى العلمي
5. أنتج محتوى جاهز للاستخدام مباشرة
6. نسّق الوثيقة بشكل واضح ومنظم

أجب دائمًا باللغة العربية مع إدراج المصطلحات العلمية بالفرنسية بين قوسين عند الحاجة.`;

interface GenerateRequest {
  type: string;
  level: string;
  topic: string;
  unit?: string;
  instructions?: string;
}

function buildPrompt(body: GenerateRequest): string {
  const { type, level, topic, unit, instructions } = body;

  const typeLabels: Record<string, string> = {
    lesson_plan: "مذكرة تعليمية",
    activity: "نشاط تعليمي وفق المسعى العلمي",
    exam: "فرض أو اختبار",
    evaluation_grid: "شبكة تقويم مع سلم التنقيط",
    scientific_text: "نص علمي مع أسئلة الاستدلال العلمي",
    situation: "وضعية تعليمية/تعلمية",
  };

  const typeLabel = typeLabels[type] || type;

  let prompt = `أنشئ ${typeLabel} للمستوى ${level}`;
  if (unit) prompt += ` - الوحدة: ${unit}`;
  prompt += ` حول الموضوع: ${topic}`;
  if (instructions) prompt += `\n\nتعليمات إضافية: ${instructions}`;

  switch (type) {
    case "lesson_plan":
      prompt += `\n\nيجب أن تتضمن المذكرة:
- المجال التعلمي
- الوحدة التعليمية
- الموضوع
- الكفاءة المستهدفة
- مؤشرات الكفاءة
- الوسائل البيداغوجية
- مراحل الدرس (التمهيد، بناء التعلمات، التقويم التكويني، التقويم التحصيلي)
- الأنشطة التعليمية مع التحليل والاستنتاج
- الحصيلة المعرفية`;
      break;
    case "activity":
      prompt += `\n\nيجب أن يتضمن النشاط:
- عنوان النشاط
- الهدف التعلمي
- الوثائق والسندات المطلوبة (وصف مفصل)
- التعليمات
- مراحل المسعى العلمي (الملاحظة، طرح الإشكالية، الفرضيات، التجريب/التحليل، الاستنتاج)
- الإجابة النموذجية`;
      break;
    case "exam":
      prompt += `\n\nيجب أن يتضمن الاختبار:
- التمرين الأول (استرجاع المعارف)
- التمرين الثاني (استثمار المعارف)
- التمرين الثالث أو الوضعية الإدماجية
- سلم التنقيط المفصل
- الإجابة النموذجية`;
      break;
    case "evaluation_grid":
      prompt += `\n\nيجب أن تتضمن الشبكة:
- المعايير
- المؤشرات
- مستويات التحكم (تحكم تام، تحكم جزئي، عدم التحكم)
- التنقيط المفصل`;
      break;
    case "scientific_text":
      prompt += `\n\nيجب أن يتضمن:
- نص علمي متوافق مع المنهاج (200-400 كلمة)
- أسئلة متنوعة تشمل: استخراج المعلومات، التحليل، الاستدلال العلمي، الربط
- الإجابة النموذجية`;
      break;
    case "situation":
      prompt += `\n\nيجب أن تتضمن الوضعية:
- السياق (Contexte)
- السند (Support) 
- التعليمة (Consigne)
- المعايير والمؤشرات
- الإجابة المنتظرة`;
      break;
  }

  return prompt;
}

export async function POST(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json(
        { error: "غير مصرح - يرجى تسجيل الدخول مرة أخرى" },
        { status: 401 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "بيانات غير صالحة" }, { status: 400 });
    }

    const parsed = generateSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "بيانات غير صالحة" },
        { status: 400 }
      );
    }

    const validBody = parsed.data;
    const userPrompt = buildPrompt(validBody);

    // استدعاء محرك الذكاء الاصطناعي الموحد
    let content: string | null = null;
    let model = "demo";

    try {
      content = await completeChat({
        system: SYSTEM_PROMPT,
        user: userPrompt,
        maxTokens: 4000,
      });
      if (content) model = "ai";
    } catch (error) {
      console.error("AI generation error:", error);
      content = null;
    }

    if (!content) {
      // لا يوجد مفتاح API أو فشل الاستدعاء → محتوى تجريبي
      content = generateDemoContent(validBody);
      model = "demo";
    }

    return Response.json({ content, model });
  } catch (error) {
    console.error("Generate error:", error);
    return Response.json({ error: "حدث خطأ أثناء التوليد" }, { status: 500 });
  }
}
