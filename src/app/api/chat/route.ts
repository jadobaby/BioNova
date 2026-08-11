import { getUserFromRequest } from "@/lib/auth";
import { db } from "@/db";
import { conversations } from "@/db/schema";
import { eq } from "drizzle-orm";
import { completeChat, createAIProvider } from "@/engines/ai";
import { chatSchema } from "@/lib/validation";
import { z } from "zod";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `أنت BioNova، مساعد تربوي ذكي متخصص في مساعدة أساتذة علوم الطبيعة والحياة في التعليم الثانوي بالجزائر.

أنت خبير في:
- المنهاج الوطني الجزائري لعلوم الطبيعة والحياة (جميع المستويات والشعب)
- المقاربة بالكفاءات وتطبيقاتها
- المسعى العلمي التجريبي ومراحله
- طرق التدريس الحديثة والفعالة
- إعداد الوثائق البيداغوجية
- التقويم بأنواعه (تشخيصي، تكويني، تحصيلي)
- المصطلحات العلمية بالعربية والفرنسية

قواعد الإجابة:
1. أجب دائمًا باللغة العربية
2. أدرج المصطلحات العلمية بالفرنسية بين قوسين عند الحاجة
3. كن دقيقًا ومختصرًا ومفيدًا
4. قدم أمثلة عملية عند الإمكان
5. التزم بالمنهاج الجزائري والوثائق الرسمية
6. إذا طُلب منك شيء خارج نطاق التعليم، وجّه المستخدم بلطف للأسئلة التربوية

أنت هنا لمساعدة الأستاذ في:
- شرح المفاهيم العلمية
- اقتراح طرق تدريس
- المساعدة في التخطيط
- الإجابة عن الاستفسارات التربوية
- تقديم نصائح بيداغوجية`;

interface Message {
  role: "user" | "assistant";
  content: string;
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

    const parsed = chatSchema.extend({ stream: z.boolean().optional() }).safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "الرسالة مطلوبة" },
        { status: 400 }
      );
    }

    const { message, conversationId, stream = false } = parsed.data;

    let messages: Message[] = [];
    let convId = conversationId;
    let convOwned = false;

    // Load existing conversation if provided (مع التحقق من الملكية)
    if (convId) {
      const [conv] = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, convId))
        .limit(1);

      if (conv && conv.userId === user.userId) {
        messages = (conv.messages as Message[]) || [];
        convOwned = true;
      }
    }

    // Add new user message
    messages.push({ role: "user", content: message });

    const provider = createAIProvider();

    // ============ وضع البث (SSE) ============
    if (stream && provider) {
      const encoder = new TextEncoder();

      const streamable = new ReadableStream({
        async start(controller) {
          const send = (event: string, data: string) => {
            controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
          };

          let fullText = "";
          let aborted = false;

          try {
            await provider.stream({
              system: SYSTEM_PROMPT,
              user: messages.map((m) => `${m.role}: ${m.content}`).join("\n"),
              maxTokens: 2000,
              onChunk: (delta) => {
                fullText += delta;
                send("chunk", delta);
              },
            });

            if (!fullText.trim()) {
              fullText = generateDemoResponse(message);
              send("chunk", fullText);
            }
          } catch (error) {
            if ((error as Error).name === "AbortError") {
              aborted = true;
            } else {
              console.error("Chat stream error:", error);
              fullText = generateDemoResponse(message);
              send("chunk", fullText);
            }
          }

          // حفظ المحادثة بعد اكتمال البث
          if (!aborted) {
            messages.push({ role: "assistant", content: fullText });
            let savedId = convId;

            if (convId && convOwned) {
              await db
                .update(conversations)
                .set({ messages: JSON.stringify(messages), updatedAt: new Date() })
                .where(eq(conversations.id, convId));
            } else if (!convId) {
              const title = message.slice(0, 50) + (message.length > 50 ? "..." : "");
              const [newConv] = await db
                .insert(conversations)
                .values({ userId: user.userId, title, messages: JSON.stringify(messages) })
                .returning();
              savedId = newConv.id;
            }

            send("done", JSON.stringify({ conversationId: savedId }));
          } else {
            send("aborted", "");
          }

          controller.close();
        },
      });

      return new Response(streamable, {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no",
        },
      });
    }

    // ============ الوضع العادي (JSON) ============
    let assistantMessage: string;

    try {
      const aiResponse = await completeChat({
        system: SYSTEM_PROMPT,
        user: messages.map((m) => `${m.role}: ${m.content}`).join("\n"),
        maxTokens: 2000,
      });
      assistantMessage = aiResponse || generateDemoResponse(message);
    } catch (error) {
      console.error("Chat AI error:", error);
      assistantMessage = generateDemoResponse(message);
    }

    // Add assistant response
    messages.push({ role: "assistant", content: assistantMessage });

    // Save or update conversation (فقط إذا كانت المحادثة مملوكة للمستخدم)
    if (convId && convOwned) {
      await db
        .update(conversations)
        .set({
          messages: JSON.stringify(messages),
          updatedAt: new Date(),
        })
        .where(eq(conversations.id, convId));
    } else if (!convId) {
      const title = message.slice(0, 50) + (message.length > 50 ? "..." : "");
      const [newConv] = await db
        .insert(conversations)
        .values({
          userId: user.userId,
          title,
          messages: JSON.stringify(messages),
        })
        .returning();
      convId = newConv.id;
    }

    return Response.json({
      message: assistantMessage,
      conversationId: convId,
    });
  } catch (error) {
    console.error("Chat error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

function generateDemoResponse(message: string): string {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("مذكرة") || lowerMessage.includes("درس")) {
    return `لإعداد مذكرة تعليمية فعالة، يجب مراعاة العناصر التالية:

**1. المعلومات العامة:**
- المجال التعلمي والوحدة
- الكفاءة المستهدفة ومؤشراتها
- المدة الزمنية والوسائل

**2. مراحل الدرس:**
- **التمهيد:** وضعية انطلاقية تثير الإشكالية
- **بناء التعلمات:** أنشطة متدرجة وفق المسعى العلمي
- **التقويم التكويني:** أسئلة للتحقق من الفهم
- **الحصيلة المعرفية:** ملخص المفاهيم الأساسية

**3. نصائح عملية:**
- استخدم وثائق متنوعة (صور، رسوم، جداول)
- طبّق المسعى العلمي في كل نشاط
- اربط المحتوى بالواقع المعاش

يمكنك استخدام أداة "إنشاء مذكرة" في المنصة لتوليد مذكرة كاملة تلقائيًا! 📝`;
  }

  if (lowerMessage.includes("تقويم") || lowerMessage.includes("اختبار") || lowerMessage.includes("فرض")) {
    return `التقويم في المقاربة بالكفاءات يرتكز على معايير ومؤشرات محددة:

**أنواع التقويم:**
1. **التقويم التشخيصي:** في بداية الوحدة لتحديد المكتسبات القبلية
2. **التقويم التكويني:** أثناء الدرس للتعديل والمعالجة
3. **التقويم التحصيلي:** نهاية الوحدة أو الفصل

**معايير التقويم الأساسية:**
- **الملاءمة:** توظيف المعارف المناسبة
- **الاستعمال السليم:** دقة المصطلحات والمفاهيم
- **الانسجام:** التسلسل المنطقي
- **الإتقان:** جودة العرض

**بنية الاختبار:**
- تمرين استرجاع المعارف (30%)
- تمرين استثمار المعارف (35%)
- وضعية إدماجية (35%)

استخدم أداة "إنشاء فرض/اختبار" للحصول على نموذج جاهز! 📋`;
  }

  if (lowerMessage.includes("مسعى") || lowerMessage.includes("علمي") || lowerMessage.includes("تجريب")) {
    return `المسعى العلمي التجريبي (La démarche scientifique) هو الأساس في تدريس علوم الطبيعة والحياة:

**مراحل المسعى العلمي:**

1. **الملاحظة (Observation)**
   - تقديم وثيقة أو ظاهرة للملاحظة
   - تسجيل الملاحظات بدقة

2. **طرح الإشكالية (Problématique)**
   - صياغة سؤال علمي محدد
   - مثال: "ما العلاقة بين...؟" أو "كيف يتم...؟"

3. **صياغة الفرضيات (Hypothèses)**
   - اقتراح إجابات محتملة قابلة للتحقق
   - يمكن أن تكون صحيحة أو خاطئة

4. **التجريب/التحليل (Expérimentation)**
   - إجراء تجربة أو تحليل وثائق
   - جمع النتائج والمعطيات

5. **الاستنتاج (Conclusion)**
   - التحقق من صحة الفرضيات
   - صياغة استنتاج علمي يجيب عن الإشكالية

**نصيحة:** كل نشاط تعليمي يجب أن يتضمن هذه المراحل! 🔬`;
  }

  if (lowerMessage.includes("كفاء") || lowerMessage.includes("مقاربة")) {
    return `المقاربة بالكفاءات (L'approche par compétences) هي المقاربة البيداغوجية المعتمدة في المنهاج الجزائري:

**تعريف الكفاءة:**
القدرة على توظيف مجموعة من الموارد (معارف، مهارات، مواقف) لحل وضعيات-مشكلة.

**مستويات الكفاءات:**
1. **الكفاءة الشاملة:** على مستوى السنة الدراسية
2. **الكفاءات الختامية:** على مستوى المجال التعلمي
3. **الكفاءات القاعدية:** على مستوى الوحدة التعليمية

**عناصر الكفاءة:**
- **الموارد المعرفية:** المفاهيم والمعارف
- **الموارد المنهجية:** المسعى العلمي، التحليل، الاستدلال
- **الموارد التواصلية:** التعبير العلمي الدقيق

**تقويم الكفاءة:**
يتم من خلال وضعيات إدماجية تتطلب توظيف الموارد المكتسبة في سياق جديد.

المقاربة بالكفاءات تركز على "ماذا يستطيع المتعلم فعله" وليس فقط "ماذا يعرف". 🎯`;
  }

  // Default response
  return `شكرًا على سؤالك! أنا BioNova، مساعدك التربوي الذكي.

يمكنني مساعدتك في:
- 📝 إعداد المذكرات التعليمية
- 🔬 تصميم الأنشطة بالمسعى العلمي
- 📋 إنشاء الفروض والاختبارات
- 📊 بناء شبكات التقويم
- 💡 شرح المفاهيم العلمية
- 🎯 تطبيق المقاربة بالكفاءات

**اطرح سؤالك بوضوح وسأقدم لك إجابة مفصلة!**

مثلاً يمكنك أن تسأل:
- "كيف أعد مذكرة درس التركيب الضوئي؟"
- "ما هي مراحل المسعى العلمي؟"
- "كيف أقوّم كفاءة الاستدلال العلمي؟"`;
}
