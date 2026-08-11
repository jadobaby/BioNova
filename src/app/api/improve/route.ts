import { getUserFromRequest } from "@/lib/auth";
import { completeChat } from "@/engines/ai";
import { improveSchema } from "@/lib/validation";
import { generateDemoImprovement } from "@/lib/demo-improvement";

export const maxDuration = 60;

interface ImproveRequest {
  content: string;
  action: "simplify" | "deepen" | "improve" | "questions" | "remedial";
  level?: string;
  context?: string;
}

function buildPrompts(body: ImproveRequest): { system: string; user: string } {
  const { content, action, level, context } = body;

  const system = `أنت خبير تربوي في علوم الطبيعة والحياة بالجزائر. تتقن المنهاج الوطني والمقاربة بالكفاءات والمسعى العلمي.`;
  let user = "";

  switch (action) {
    case "simplify":
      user = `قم بتبسيط النص التالي ليناسب مستوى ${level || "التعليم الثانوي"}، مع الحفاظ على الدقة العلمية واستخدام أمثلة من الحياة اليومية:

${content}

أعد صياغة النص بشكل مبسط وواضح مع شرح المصطلحات الصعبة.`;
      break;

    case "deepen":
      user = `قم بتعميق وإثراء النص التالي علميًا، مع إضافة:
- تفاصيل علمية إضافية
- مصطلحات علمية بالعربية والفرنسية
- أمثلة وتطبيقات
- روابط مع مفاهيم أخرى

النص:
${content}`;
      break;

    case "improve":
      user = `قم بتحسين النص التالي من الناحية العلمية واللغوية:
- صحح أي أخطاء علمية
- حسّن الصياغة اللغوية
- أضف المصطلحات العلمية بالفرنسية
- اجعل النص أكثر وضوحًا وترابطًا
- حافظ على الأسلوب التعليمي

النص:
${content}`;
      break;

    case "questions":
      user = `بناءً على النص التالي، أنشئ مجموعة متنوعة من الأسئلة التربوية:

1. أسئلة استخراج المعلومات (3 أسئلة)
2. أسئلة التحليل والتفسير (3 أسئلة)
3. أسئلة الاستدلال العلمي (2 أسئلة)
4. سؤال تركيبي/إدماجي (1 سؤال)

مع الإجابات النموذجية لكل سؤال.

النص:
${content}`;
      break;

    case "remedial":
      user = `بناءً على الموضوع التالي، صمم نشاطًا علاجيًا للمتعلمين الذين يواجهون صعوبات:

الموضوع/المفهوم: ${content}
${context ? `السياق: ${context}` : ""}

يجب أن يتضمن النشاط العلاجي:
1. تحديد الصعوبات المتوقعة
2. أنشطة تدريجية للمعالجة
3. وسائل وأدوات مساعدة
4. أمثلة محسوسة ومبسطة
5. تمارين تطبيقية متدرجة
6. معايير التحقق من اكتساب المفهوم`;
      break;
  }

  return { system, user };
}

export async function POST(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json({ error: "غير مصرح" }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "بيانات غير صالحة" }, { status: 400 });
    }

    const parsed = improveSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "المحتوى ونوع العملية مطلوبان" },
        { status: 400 }
      );
    }

    const validBody = parsed.data;
    const { system, user: userPrompt } = buildPrompts(validBody);

    let result: string | null = null;
    try {
      result = await completeChat({
        system,
        user: userPrompt,
        maxTokens: 3000,
      });
    } catch (error) {
      console.error("Improve AI error:", error);
      result = null;
    }

    if (!result) {
      result = generateDemoImprovement(validBody.action, validBody.content);
    }

    return Response.json({ result });
  } catch (error) {
    console.error("Improve error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
