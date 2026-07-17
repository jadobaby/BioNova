"use client";

import Link from "next/link";

const capabilities = [
  {
    icon: "🧠",
    title: "فهم اللغة الطبيعية",
    desc: "يفهم طلبات الأستاذ بأي صياغة عربية، ويحلل السياق التربوي والمستوى الدراسي تلقائيًا",
  },
  {
    icon: "📚",
    title: "تحليل المنهاج الجزائري",
    desc: "يربط المحتوى بالمستوى الدراسي والكفاءات المستهدفة وفق المنهاج الوطني",
  },
  {
    icon: "📝",
    title: "إنشاء المذكرات التربوية",
    desc: "ينتج مذكرات متوافقة مع المقاربة بالكفاءات جاهزة للاستخدام المباشر",
  },
  {
    icon: "🎯",
    title: "تصميم الوضعيات التعليمية",
    desc: "يصمم وضعيات الانطلاق والإشكالية والتقصي والإدماج بشكل متكامل",
  },
  {
    icon: "📋",
    title: "إنتاج التقويمات",
    desc: "يُعد تمارين وفروض واختبارات مع سلالم التنقيط والإجابات النموذجية",
  },
  {
    icon: "📊",
    title: "شبكات التقويم",
    desc: "ينشئ شبكات تقويم بالمعايير والمؤشرات ومستويات التحكم",
  },
  {
    icon: "💊",
    title: "الأنشطة العلاجية والإثرائية",
    desc: "يقترح أنشطة علاجية وإثرائية وفق نتائج التقويم واحتياجات المتعلمين",
  },
  {
    icon: "🔬",
    title: "تحليل الوثائق العلمية",
    desc: "يحلل النصوص والصور والرسوم البيانية ويستخلص الأفكار الأساسية",
  },
  {
    icon: "📖",
    title: "تبسيط وتعميق المفاهيم",
    desc: "يبسط المفاهيم المعقدة أو يعمّقها حسب مستوى المتعلمين",
  },
  {
    icon: "✍️",
    title: "تحسين الصياغة",
    desc: "يحسن الصياغة العلمية واللغوية مع الحفاظ على الدقة التربوية",
  },
  {
    icon: "🗂️",
    title: "تنظيم الوثائق",
    desc: "ينظم الوثائق ويحفظها بشكل منهجي للرجوع إليها لاحقًا",
  },
  {
    icon: "📤",
    title: "التصدير المتعدد",
    desc: "يصدر الوثائق بصيغ قابلة للطباعة والتعديل",
  },
];

const workflow = [
  {
    step: "01",
    title: "استقبال الطلب",
    desc: "يستقبل طلب الأستاذ مع تحديد المستوى والموضوع والأهداف",
    icon: "📥",
  },
  {
    step: "02",
    title: "تحليل السياق",
    desc: "يحلل السياق التربوي ويحدد العناصر المرتبطة بالمنهاج والكفاءات",
    icon: "🔍",
  },
  {
    step: "03",
    title: "توليد المحتوى",
    desc: "ينتج المحتوى الأولي وفق المعايير البيداغوجية والمسعى العلمي",
    icon: "⚙️",
  },
  {
    step: "04",
    title: "المراجعة والتدقيق",
    desc: "يراجع المحتوى لضمان الاتساق والدقة العلمية واللغوية",
    icon: "✅",
  },
  {
    step: "05",
    title: "العرض والتخصيص",
    desc: "يعرض النتيجة مع إمكانية التعديل أو إعادة التوليد أو التخصيص",
    icon: "🎨",
  },
];

const differences = [
  {
    feature: "التخصص",
    bionova: "متخصص في علوم الطبيعة والحياة بالجزائر",
    general: "مساعد عام لجميع المواضيع",
  },
  {
    feature: "المنهاج",
    bionova: "يفهم المنهاج الجزائري والمقاربة بالكفاءات",
    general: "لا يعرف خصوصيات المناهج المحلية",
  },
  {
    feature: "المخرجات",
    bionova: "وثائق تربوية جاهزة للاستخدام",
    general: "نصوص عامة تحتاج تعديلًا كبيرًا",
  },
  {
    feature: "المسعى العلمي",
    bionova: "يطبق مراحل المسعى العلمي في كل نشاط",
    general: "لا يراعي المسعى العلمي",
  },
  {
    feature: "التقويم",
    bionova: "ينتج شبكات تقويم بمعايير ومؤشرات دقيقة",
    general: "لا يفهم نظام التقويم بالكفاءات",
  },
  {
    feature: "اللغة",
    bionova: "عربية مع مصطلحات علمية فرنسية",
    general: "قد لا يتقن المصطلحات العلمية بالعربية",
  },
];

export default function AIPage() {
  return (
    <div className="space-y-10">
      {/* Hero */}
      <div className="gradient-bio rounded-3xl p-8 lg:p-12 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3" />
        <div className="relative max-w-3xl">
          <div className="text-5xl mb-4">🧠</div>
          <h1 className="text-3xl lg:text-4xl font-black mb-4">
            الذكاء الاصطناعي في BioNova
          </h1>
          <p className="text-lg text-emerald-100 leading-relaxed">
            ليس مجرد روبوت محادثة عام، بل <strong className="text-white">مساعد تربوي متخصص</strong> يفهم 
            طبيعة المنهاج الجزائري وآليات التدريس بالمقاربة بالكفاءات ومتطلبات المسعى العلمي.
          </p>
        </div>
      </div>

      {/* How it works */}
      <div>
        <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-2">
          <span>⚙️</span> كيف يعمل الذكاء الاصطناعي؟
        </h2>
        <div className="bg-white rounded-2xl border border-gray-100 p-6 lg:p-8">
          <p className="text-gray-600 leading-relaxed mb-8">
            يعتمد النظام على <strong>معالجة اللغة الطبيعية (NLP)</strong> لفهم طلب الأستاذ مهما كانت طريقة صياغته، 
            ثم يحلل السياق التربوي والمستوى الدراسي والوحدة التعليمية والكفاءة المستهدفة، 
            قبل أن يبني استجابة متكاملة تراعي التسلسل البيداغوجي والدقة العلمية واللغة التعليمية المناسبة.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {workflow.map((item, i) => (
              <div key={item.step} className="relative">
                <div className="bg-emerald-50 rounded-2xl p-5 text-center border border-emerald-100 h-full">
                  <div className="text-3xl mb-2">{item.icon}</div>
                  <div className="w-8 h-8 gradient-bio rounded-full flex items-center justify-center text-white text-sm font-bold mx-auto mb-2">
                    {item.step}
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm mb-1">{item.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
                {i < workflow.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -left-2 transform -translate-y-1/2 text-emerald-300">
                    ←
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Capabilities */}
      <div>
        <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-2">
          <span>💡</span> القدرات الأساسية
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {capabilities.map((cap, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-5 border border-gray-100 hover:border-emerald-200 hover:shadow-lg transition-all group"
            >
              <div className="text-3xl mb-3">{cap.icon}</div>
              <h3 className="font-bold text-gray-900 group-hover:text-emerald-700 transition mb-2">
                {cap.title}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">{cap.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Comparison */}
      <div>
        <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-2">
          <span>⚖️</span> ما يميز BioNova عن المساعدات العامة
        </h2>
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-emerald-50 border-b border-emerald-100">
                  <th className="text-right py-4 px-6 font-bold text-gray-900">الميزة</th>
                  <th className="text-right py-4 px-6 font-bold text-emerald-700">
                    <span className="flex items-center gap-2">
                      <span className="w-6 h-6 gradient-bio rounded text-white text-xs flex items-center justify-center">B</span>
                      BioNova
                    </span>
                  </th>
                  <th className="text-right py-4 px-6 font-bold text-gray-500">المساعدات العامة</th>
                </tr>
              </thead>
              <tbody>
                {differences.map((diff, i) => (
                  <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition">
                    <td className="py-4 px-6 font-medium text-gray-900">{diff.feature}</td>
                    <td className="py-4 px-6 text-emerald-700 text-sm">
                      <span className="flex items-center gap-2">
                        <span className="text-emerald-500">✓</span>
                        {diff.bionova}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-400 text-sm">
                      <span className="flex items-center gap-2">
                        <span className="text-gray-300">✗</span>
                        {diff.general}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Philosophy */}
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-8 border border-emerald-100">
        <h2 className="text-xl font-black text-emerald-800 mb-4 flex items-center gap-2">
          <span>🎓</span> فلسفة الذكاء الاصطناعي في BioNova
        </h2>
        <div className="space-y-4 text-emerald-900">
          <p className="leading-relaxed">
            لا يهدف الذكاء الاصطناعي إلى <strong>استبدال</strong> الأستاذ، بل إلى <strong>تمكينه</strong> من التركيز 
            على العملية التعليمية بدل الانشغال بالأعمال الروتينية.
          </p>
          <p className="leading-relaxed">
            يبقى الأستاذ <strong>صاحب القرار</strong> في مراجعة المحتوى واعتماده وتعديله قبل استخدامه داخل القسم. 
            الذكاء الاصطناعي أداة لرفع الكفاءة والإنتاجية، وليس بديلًا عن الخبرة التربوية للأستاذ.
          </p>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-900 mb-4">جاهز لتجربة الذكاء الاصطناعي؟</h2>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/dashboard/generate"
            className="gradient-bio text-white px-8 py-4 rounded-2xl font-bold shadow-xl hover:shadow-2xl transition-all hover:scale-105 flex items-center gap-2"
          >
            <span>✨</span> إنشاء وثيقة
          </Link>
          <Link
            href="/dashboard/assistant"
            className="bg-white text-emerald-700 px-8 py-4 rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all border border-emerald-200 flex items-center gap-2"
          >
            <span>🤖</span> المساعد الذكي
          </Link>
        </div>
      </div>
    </div>
  );
}
