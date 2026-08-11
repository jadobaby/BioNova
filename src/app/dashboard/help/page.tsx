"use client";

import { useState } from "react";
import { sanitizeHtmlContent } from "@/lib/sanitize";

const faqs = [
  {
    q: "كيف أنشئ مذكرة تعليمية؟",
    a: `لإنشاء مذكرة تعليمية:
1. اذهب إلى "إنشاء وثيقة" من القائمة الجانبية
2. اختر "مذكرة تعليمية"
3. حدد المستوى والشعبة
4. أدخل الموضوع والوحدة التعليمية
5. يمكنك إضافة تعليمات إضافية
6. اضغط على "إنشاء الوثيقة"

ستحصل على مذكرة كاملة تتضمن الكفاءة المستهدفة، المؤشرات، مراحل الدرس، والحصيلة المعرفية.`,
  },
  {
    q: "ما هي أنواع الوثائق المتاحة؟",
    a: `يمكنك إنشاء 6 أنواع من الوثائق التربوية:

• **مذكرة تعليمية**: درس كامل وفق المقاربة بالكفاءات
• **نشاط تعليمي**: نشاط بمراحل المسعى العلمي
• **فرض/اختبار**: تقويم مع سلم التنقيط والإجابة النموذجية
• **شبكة تقويم**: معايير ومؤشرات مع مستويات التحكم
• **نص علمي**: نص مع أسئلة الاستدلال العلمي
• **وضعية تعلمية**: وضعية إدماجية كاملة`,
  },
  {
    q: "كيف أستخدم المساعد الذكي؟",
    a: `المساعد الذكي هو خبير تربوي متخصص في علوم الطبيعة والحياة. يمكنك:

• طرح أي سؤال تربوي أو علمي
• طلب شرح مفهوم معين
• الاستفسار عن طرق التدريس
• الحصول على نصائح بيداغوجية
• مناقشة المنهاج والمقاربة بالكفاءات

اذهب إلى "المساعد الذكي" من القائمة واكتب سؤالك.`,
  },
  {
    q: "كيف أحفظ وأدير وثائقي؟",
    a: `عند إنشاء أي وثيقة:

• اضغط "حفظ" لإضافتها إلى مكتبتك
• يمكنك الوصول للوثائق من "وثائقي"
• فلتر الوثائق حسب النوع
• ابحث في الوثائق بالعنوان أو المحتوى
• أضف للمفضلة بالضغط على ⭐
• عدّل الوثيقة بالضغط على "تعديل"
• احذف ما لا تحتاجه`,
  },
  {
    q: "ما هو متصفح المنهاج؟",
    a: `متصفح المنهاج يتيح لك استعراض محتوى المنهاج الوطني لعلوم الطبيعة والحياة:

• اختر المستوى (1 ث، 2 ث، 3 ث)
• اختر الشعبة
• استعرض المجالات التعلمية
• اطلع على الوحدات والدروس
• أنشئ مذكرة مباشرة من أي درس

هذه الأداة تساعدك في التخطيط السنوي والوصول السريع للدروس.`,
  },
  {
    q: "هل BioNova تدعم جميع المستويات والشعب؟",
    a: `نعم! BioNova تدعم جميع مستويات التعليم الثانوي:

**السنة الأولى:**
• جذع مشترك علوم وتكنولوجيا
• جذع مشترك آداب

**السنة الثانية:**
• علوم تجريبية، رياضيات، تقني رياضي
• تسيير واقتصاد، آداب وفلسفة

**السنة الثالثة:**
• علوم تجريبية، رياضيات، تقني رياضي
• تسيير واقتصاد، آداب وفلسفة`,
  },
  {
    q: "كيف تضمن BioNova التوافق مع المنهاج الجزائري؟",
    a: `BioNova مصممة خصيصًا للمنهاج الوطني الجزائري:

• تطبيق المقاربة بالكفاءات في جميع الوثائق
• استخدام المسعى العلمي التجريبي
• الالتزام بهيكلة الوثائق الرسمية
• استعمال المصطلحات العلمية الصحيحة
• مراعاة معايير التقويم المعتمدة
• توافق مع الكتب المدرسية الرسمية`,
  },
  {
    q: "هل يمكنني تعديل الوثائق المُنشأة؟",
    a: `بالتأكيد! جميع الوثائق قابلة للتعديل:

• بعد الإنشاء، يمكنك نسخ المحتوى وتعديله
• الوثائق المحفوظة قابلة للتعديل من "وثائقي"
• اضغط على "تعديل" في نافذة عرض الوثيقة
• عدّل المحتوى كما تشاء
• احفظ التغييرات

الوثائق المُنشأة هي نقطة انطلاق يمكنك تخصيصها حسب احتياجاتك.`,
  },
];

const guides = [
  {
    title: "البدء السريع",
    icon: "🚀",
    steps: [
      "سجّل حسابًا جديدًا أو سجّل الدخول",
      "من لوحة التحكم، اختر نوع الوثيقة",
      "حدد المستوى والموضوع",
      "أنشئ الوثيقة واحفظها",
    ],
  },
  {
    title: "إعداد مذكرة درس",
    icon: "📝",
    steps: [
      "اذهب إلى إنشاء وثيقة → مذكرة تعليمية",
      "اختر المستوى والشعبة بدقة",
      "أدخل موضوع الدرس والوحدة التعليمية",
      "أضف أي تعليمات خاصة (اختياري)",
      "انتظر توليد المذكرة وراجعها",
      "احفظ المذكرة في مكتبتك",
    ],
  },
  {
    title: "إعداد اختبار",
    icon: "📋",
    steps: [
      "اختر فرض/اختبار من الأدوات",
      "حدد المستوى ومحتوى الاختبار",
      "سيتضمن: تمارين متنوعة + سلم التنقيط",
      "راجع الإجابة النموذجية",
      "عدّل حسب الحاجة واحفظ",
    ],
  },
  {
    title: "استخدام المساعد الذكي",
    icon: "🤖",
    steps: [
      "اذهب إلى المساعد الذكي",
      "اكتب سؤالك بوضوح",
      "يمكنك متابعة المحادثة بأسئلة إضافية",
      "المحادثات تُحفظ للرجوع إليها لاحقًا",
    ],
  },
];

export default function HelpPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
          <span>❓</span> المساعدة والإرشادات
        </h1>
        <p className="text-gray-500 mt-1">دليل استخدام منصة BioNova</p>
      </div>

      {/* Quick Guides */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">أدلة سريعة</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guides.map((guide, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="text-2xl">{guide.icon}</div>
                <h3 className="font-bold text-gray-900">{guide.title}</h3>
              </div>
              <ol className="space-y-2">
                {guide.steps.map((step, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="w-5 h-5 rounded-full gradient-bio text-white text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {j + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">الأسئلة الشائعة</h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition text-right"
              >
                <span className="font-medium text-gray-900">{faq.q}</span>
                <span className={`text-emerald-500 transition-transform ${openFaq === i ? "rotate-180" : ""}`}>
                  ▼
                </span>
              </button>
              {openFaq === i && (
                <div className="px-5 pb-4">
                  <div className="bg-emerald-50 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {faq.a.split("\n").map((line, j) => {
                      if (line.startsWith("**") && line.includes(":**")) {
                        return (
                          <p key={j} className="font-bold text-emerald-800 mt-2">
                            {line.replace(/\*\*/g, "")}
                          </p>
                        );
                      }
                      if (line.startsWith("•")) {
                        return (
                          <div key={j} className="flex items-start gap-2 my-0.5 mr-2">
                            <span className="text-emerald-500">●</span>
                            <span dangerouslySetInnerHTML={{ __html: sanitizeHtmlContent(line.replace("• ", "").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")) }} />
                          </div>
                        );
                      }
                      if (line.match(/^\d+\./)) {
                        return <p key={j} className="my-0.5 mr-2">{line}</p>;
                      }
                      if (line.trim() === "") return <div key={j} className="h-1" />;
                      return <p key={j} className="my-0.5">{line}</p>;
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Contact */}
      <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100 text-center">
        <h3 className="font-bold text-emerald-800 mb-2">هل تحتاج مساعدة إضافية؟</h3>
        <p className="text-emerald-700 text-sm mb-4">
          استخدم المساعد الذكي للحصول على إجابات فورية لأي سؤال
        </p>
        <a
          href="/dashboard/assistant"
          className="inline-flex items-center gap-2 gradient-bio text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition"
        >
          <span>🤖</span> المساعد الذكي
        </a>
      </div>
    </div>
  );
}
