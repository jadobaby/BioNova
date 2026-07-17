"use client";

import Link from "next/link";

const toolCategories = [
  {
    category: "إنشاء الوثائق",
    icon: "📝",
    tools: [
      {
        icon: "📝",
        title: "مذكرة تعليمية",
        desc: "إنشاء مذكرة درس كاملة وفق المقاربة بالكفاءات مع جميع المراحل",
        href: "/dashboard/generate?type=lesson_plan",
        color: "from-blue-500 to-blue-600",
      },
      {
        icon: "🔬",
        title: "نشاط المسعى العلمي",
        desc: "تصميم أنشطة تطبق مراحل المسعى العلمي التجريبي",
        href: "/dashboard/generate?type=activity",
        color: "from-purple-500 to-purple-600",
      },
      {
        icon: "🎯",
        title: "وضعية تعليمية-تعلمية",
        desc: "إنشاء وضعيات إدماجية مع السياق والسندات والتعليمات",
        href: "/dashboard/generate?type=situation",
        color: "from-pink-500 to-pink-600",
      },
    ],
  },
  {
    category: "التقويم",
    icon: "📋",
    tools: [
      {
        icon: "📋",
        title: "فرض / اختبار",
        desc: "إعداد فروض واختبارات مع سلم التنقيط والإجابة النموذجية",
        href: "/dashboard/generate?type=exam",
        color: "from-orange-500 to-orange-600",
      },
      {
        icon: "📊",
        title: "شبكة تقويم",
        desc: "إنشاء شبكات تقويم بالمعايير والمؤشرات ومستويات التحكم",
        href: "/dashboard/generate?type=evaluation_grid",
        color: "from-green-500 to-green-600",
      },
      {
        icon: "📖",
        title: "نص علمي + أسئلة",
        desc: "إعداد نصوص علمية مع أسئلة الاستدلال العلمي المتنوعة",
        href: "/dashboard/generate?type=scientific_text",
        color: "from-cyan-500 to-cyan-600",
      },
    ],
  },
  {
    category: "تحسين المحتوى",
    icon: "✨",
    tools: [
      {
        icon: "📘",
        title: "تبسيط المحتوى",
        desc: "تبسيط النصوص العلمية لتناسب مستوى المتعلمين",
        href: "/dashboard/tools/improve?action=simplify",
        color: "from-indigo-500 to-indigo-600",
      },
      {
        icon: "🔬",
        title: "تعميق المحتوى",
        desc: "إثراء المحتوى بتفاصيل علمية ومصطلحات متقدمة",
        href: "/dashboard/tools/improve?action=deepen",
        color: "from-violet-500 to-violet-600",
      },
      {
        icon: "✍️",
        title: "تحسين الصياغة",
        desc: "تحسين الصياغة العلمية واللغوية وتصحيح الأخطاء",
        href: "/dashboard/tools/improve?action=improve",
        color: "from-fuchsia-500 to-fuchsia-600",
      },
    ],
  },
  {
    category: "أدوات إضافية",
    icon: "🔧",
    tools: [
      {
        icon: "❓",
        title: "مولّد الأسئلة",
        desc: "إنشاء أسئلة متنوعة من نص علمي مع الإجابات النموذجية",
        href: "/dashboard/tools/improve?action=questions",
        color: "from-amber-500 to-amber-600",
      },
      {
        icon: "💊",
        title: "نشاط علاجي",
        desc: "تصميم أنشطة علاجية للمتعلمين الذين يواجهون صعوبات",
        href: "/dashboard/tools/improve?action=remedial",
        color: "from-rose-500 to-rose-600",
      },
      {
        icon: "🤖",
        title: "المساعد الذكي",
        desc: "محادثة مع الذكاء الاصطناعي للإجابة على أسئلتك التربوية",
        href: "/dashboard/assistant",
        color: "from-emerald-500 to-emerald-600",
      },
    ],
  },
];

const tips = [
  {
    icon: "💡",
    title: "كن دقيقًا في الموضوع",
    desc: "كلما كان الموضوع أكثر تحديدًا، كانت النتيجة أفضل. مثال: \"النقل المشبكي\" بدل \"الجهاز العصبي\"",
  },
  {
    icon: "📌",
    title: "استخدم التعليمات الإضافية",
    desc: "أضف تفاصيل مثل: \"ركز على التجارب المخبرية\" أو \"أضف رسومات تخطيطية\"",
  },
  {
    icon: "✏️",
    title: "عدّل وخصّص",
    desc: "الوثائق المُنشأة قابلة للتعديل. استخدمها كأساس وأضف لمستك الشخصية",
  },
  {
    icon: "💾",
    title: "احفظ وثائقك",
    desc: "احفظ كل وثيقة في حسابك للرجوع إليها لاحقًا وتنظيم عملك التربوي",
  },
];

export default function ToolsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
          <span>🔧</span> أدوات BioNova
        </h1>
        <p className="text-gray-500 mt-1">جميع الأدوات الذكية المتاحة لإعداد وثائقك التربوية</p>
      </div>

      {/* Tools by Category */}
      {toolCategories.map((category) => (
        <div key={category.category}>
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span>{category.icon}</span> {category.category}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {category.tools.map((tool) => (
              <Link
                key={tool.title}
                href={tool.href}
                className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-emerald-200 hover:shadow-xl transition-all group"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${tool.color} flex items-center justify-center text-2xl mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  {tool.icon}
                </div>
                <h3 className="font-bold text-gray-900 group-hover:text-emerald-700 transition mb-2">
                  {tool.title}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">{tool.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      ))}

      {/* AI Info */}
      <Link
        href="/dashboard/ai"
        className="block bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-100 hover:shadow-lg transition group"
      >
        <div className="flex items-center gap-4">
          <div className="text-4xl">🧠</div>
          <div className="flex-1">
            <h3 className="font-bold text-emerald-800 group-hover:text-emerald-900 transition">
              تعرّف على الذكاء الاصطناعي في BioNova
            </h3>
            <p className="text-sm text-emerald-600 mt-1">
              اكتشف كيف يعمل الذكاء الاصطناعي وما يميزه عن المساعدات العامة
            </p>
          </div>
          <span className="text-emerald-400 group-hover:text-emerald-600 transition">←</span>
        </div>
      </Link>

      {/* Tips Section */}
      <div className="bg-white rounded-2xl p-6 lg:p-8 border border-gray-100">
        <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
          <span>💡</span> نصائح للاستخدام الأمثل
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tips.map((tip) => (
            <div
              key={tip.title}
              className="bg-emerald-50 rounded-xl p-4 border border-emerald-100"
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{tip.icon}</span>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">{tip.title}</h3>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">{tip.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Curriculum Info */}
      <div className="bg-white rounded-2xl p-6 lg:p-8 border border-gray-100">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span>📚</span> المنهاج المعتمد
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h3 className="font-bold text-emerald-700 mb-2">المقاربة البيداغوجية</h3>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>● المقاربة بالكفاءات</li>
              <li>● المسعى العلمي التجريبي</li>
              <li>● بيداغوجيا المشروع</li>
              <li>● التقويم التكويني والتحصيلي</li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-emerald-700 mb-2">المجالات التعلمية</h3>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>● بيولوجيا الخلية</li>
              <li>● وراثة وتطور</li>
              <li>● التنسيق الوظيفي</li>
              <li>● المناعة والاستجابة</li>
              <li>● البيئة والتوازنات</li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-emerald-700 mb-2">المراجع الرسمية</h3>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>● المنهاج الوطني الجزائري</li>
              <li>● الوثيقة المرافقة</li>
              <li>● دليل الأستاذ</li>
              <li>● الكتاب المدرسي</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
