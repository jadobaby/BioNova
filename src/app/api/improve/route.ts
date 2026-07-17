import { getUserFromRequest } from "@/lib/auth";

export const maxDuration = 60;

interface ImproveRequest {
  content: string;
  action: "simplify" | "deepen" | "improve" | "questions" | "remedial";
  level?: string;
  context?: string;
}

export async function POST(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json({ error: "غير مصرح" }, { status: 401 });
    }

    const body: ImproveRequest = await request.json();
    const { content, action, level, context } = body;

    if (!content || !action) {
      return Response.json(
        { error: "المحتوى ونوع العملية مطلوبان" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;

    // Build prompt based on action
    let systemPrompt = `أنت خبير تربوي في علوم الطبيعة والحياة بالجزائر. تتقن المنهاج الوطني والمقاربة بالكفاءات والمسعى العلمي.`;
    let userPrompt = "";

    switch (action) {
      case "simplify":
        userPrompt = `قم بتبسيط النص التالي ليناسب مستوى ${level || "التعليم الثانوي"}، مع الحفاظ على الدقة العلمية واستخدام أمثلة من الحياة اليومية:

${content}

أعد صياغة النص بشكل مبسط وواضح مع شرح المصطلحات الصعبة.`;
        break;

      case "deepen":
        userPrompt = `قم بتعميق وإثراء النص التالي علميًا، مع إضافة:
- تفاصيل علمية إضافية
- مصطلحات علمية بالعربية والفرنسية
- أمثلة وتطبيقات
- روابط مع مفاهيم أخرى

النص:
${content}`;
        break;

      case "improve":
        userPrompt = `قم بتحسين النص التالي من الناحية العلمية واللغوية:
- صحح أي أخطاء علمية
- حسّن الصياغة اللغوية
- أضف المصطلحات العلمية بالفرنسية
- اجعل النص أكثر وضوحًا وترابطًا
- حافظ على الأسلوب التعليمي

النص:
${content}`;
        break;

      case "questions":
        userPrompt = `بناءً على النص التالي، أنشئ مجموعة متنوعة من الأسئلة التربوية:

1. أسئلة استخراج المعلومات (3 أسئلة)
2. أسئلة التحليل والتفسير (3 أسئلة)
3. أسئلة الاستدلال العلمي (2 أسئلة)
4. سؤال تركيبي/إدماجي (1 سؤال)

مع الإجابات النموذجية لكل سؤال.

النص:
${content}`;
        break;

      case "remedial":
        userPrompt = `بناءً على الموضوع التالي، صمم نشاطًا علاجيًا للمتعلمين الذين يواجهون صعوبات:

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

    if (!apiKey) {
      // Demo response
      const demoResult = generateDemoImprovement(action, content);
      return Response.json({ result: demoResult });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 3000,
      }),
    });

    if (!response.ok) {
      const demoResult = generateDemoImprovement(action, content);
      return Response.json({ result: demoResult });
    }

    const data = await response.json();
    const result = data.choices?.[0]?.message?.content || "";

    return Response.json({ result });
  } catch (error) {
    console.error("Improve error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

function generateDemoImprovement(action: string, content: string): string {
  const shortContent = content.slice(0, 100);
  
  switch (action) {
    case "simplify":
      return `## النص المُبسّط

${content}

### الشرح المبسط:
تم تبسيط المفاهيم الأساسية مع الحفاظ على الدقة العلمية. 

**المصطلحات الرئيسية:**
- المصطلح 1: شرح بسيط
- المصطلح 2: شرح بسيط

**أمثلة من الحياة اليومية:**
- مثال 1 يوضح المفهوم
- مثال 2 يقرّب الفكرة

*تم التبسيط بواسطة BioNova*`;

    case "deepen":
      return `## النص المُعمّق

${content}

### إضافات علمية:

**التفاصيل المتقدمة:**
يمكن تعميق هذا المفهوم من خلال دراسة الآليات الجزيئية والخلوية المتدخلة...

**المصطلحات العلمية:**
- المصطلح بالعربية (Terme en français)
- المصطلح الثاني (Deuxième terme)

**الروابط مع مفاهيم أخرى:**
- الربط مع وحدة أخرى
- التكامل مع مفهوم سابق

*تم التعميق بواسطة BioNova*`;

    case "improve":
      return `## النص المُحسّن

${content}

### التحسينات المُجراة:
✓ تصحيح الصياغة العلمية
✓ إضافة المصطلحات بالفرنسية
✓ تحسين الترابط المنطقي
✓ توضيح المفاهيم الأساسية

*تم التحسين بواسطة BioNova*`;

    case "questions":
      return `## أسئلة حول النص

### أسئلة استخراج المعلومات:
1. ما هي العناصر الأساسية المذكورة في النص؟
2. حدد المفهوم الرئيسي الوارد في النص.
3. استخرج الخطوات/المراحل المذكورة.

### أسئلة التحليل والتفسير:
1. فسّر العلاقة بين العناصر المدروسة.
2. حلل الآلية الموصوفة في النص.
3. قارن بين المفاهيم المطروحة.

### أسئلة الاستدلال العلمي:
1. استدل على أهمية هذه الظاهرة في العضوية.
2. ماذا يحدث في حالة خلل في هذه العملية؟

### السؤال الإدماجي:
اكتب فقرة علمية من 5 أسطر تلخص فيها المفهوم مع إبراز أهميته البيولوجية.

---

### الإجابات النموذجية:
(متوفرة عند الطلب)

*تم إنشاء الأسئلة بواسطة BioNova*`;

    case "remedial":
      return `## نشاط علاجي: ${shortContent}...

### الصعوبات المتوقعة:
1. صعوبة فهم المفهوم المجرد
2. الخلط بين المصطلحات المتشابهة
3. عدم القدرة على الربط بين البنية والوظيفة

### الأنشطة العلاجية المقترحة:

**النشاط 1: التمثيل الحسي**
- استخدام مجسمات أو رسوم توضيحية
- ربط المفهوم بأمثلة محسوسة

**النشاط 2: التدرج في الصعوبة**
- البدء بأسئلة بسيطة مباشرة
- الانتقال تدريجيًا للأسئلة التحليلية

**النشاط 3: التعلم بالأقران**
- العمل في مجموعات صغيرة
- تبادل الشروحات بين المتعلمين

### تمارين تطبيقية:
1. تمرين تعريفي بسيط
2. تمرين ربط المفاهيم
3. تمرين تطبيقي على وضعية جديدة

### معايير التحقق من الاكتساب:
- يعرّف المفهوم بدقة
- يعطي أمثلة صحيحة
- يحل تمارين مشابهة بنجاح

*تم إنشاء النشاط العلاجي بواسطة BioNova*`;

    default:
      return content;
  }
}
