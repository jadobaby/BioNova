import Link from "next/link";

const features = [
  {
    icon: "📝",
    title: "المذكرات التعليمية",
    desc: "إنشاء مذكرات تعليمية متكاملة وفق المنهاج الوطني والمقاربة بالكفاءات في دقائق معدودة",
  },
  {
    icon: "🔬",
    title: "أنشطة المسعى العلمي",
    desc: "تصميم أنشطة تعليمية تطبق مراحل المسعى العلمي: الملاحظة، الفرضيات، التجريب، الاستنتاج",
  },
  {
    icon: "📋",
    title: "الفروض والاختبارات",
    desc: "إنتاج فروض واختبارات متوافقة مع المنهاج مع سلم التنقيط والإجابة النموذجية",
  },
  {
    icon: "📊",
    title: "شبكات التقويم",
    desc: "إنشاء شبكات تقويم بالمعايير والمؤشرات مع سلم التنقيط المفصل",
  },
  {
    icon: "📖",
    title: "النصوص العلمية",
    desc: "إعداد نصوص علمية مع أسئلة الاستدلال العلمي والإجابة النموذجية",
  },
  {
    icon: "🎯",
    title: "الوضعيات التعلمية",
    desc: "تصميم وضعيات تعليمية-تعلمية وإدماجية مع السياق والسندات والتعليمات",
  },
];

const levels = [
  { name: "السنة الأولى ثانوي", code: "1AS", subjects: "جذع مشترك علوم وتكنولوجيا / آداب" },
  { name: "السنة الثانية ثانوي", code: "2AS", subjects: "علوم تجريبية / رياضيات / تقني رياضي / تسيير واقتصاد / آداب وفلسفة" },
  { name: "السنة الثالثة ثانوي", code: "3AS", subjects: "علوم تجريبية / رياضيات / تقني رياضي / تسيير واقتصاد / آداب وفلسفة" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="fixed top-0 right-0 left-0 z-50 glass-card border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 gradient-bio rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                B
              </div>
              <div>
                <h1 className="text-xl font-bold text-gradient-bio">BioNova</h1>
              </div>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-gray-600 hover:text-emerald-600 transition text-sm font-medium">المميزات</a>
              <a href="#levels" className="text-gray-600 hover:text-emerald-600 transition text-sm font-medium">المستويات</a>
              <a href="#how" className="text-gray-600 hover:text-emerald-600 transition text-sm font-medium">كيف تعمل</a>
            </nav>
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-emerald-700 hover:text-emerald-800 font-medium text-sm transition">
                تسجيل الدخول
              </Link>
              <Link
                href="/register"
                className="gradient-bio text-white px-5 py-2 rounded-xl text-sm font-medium shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                إنشاء حساب
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 overflow-hidden">
        <div className="absolute inset-0 gradient-bio-light" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-200 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-float" />
        <div className="absolute top-40 right-10 w-72 h-72 bg-teal-200 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-float" style={{ animationDelay: "2s" }} />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur px-4 py-2 rounded-full mb-6 shadow-sm border border-emerald-100">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-sm text-emerald-700 font-medium">منصة تعليمية ذكية مدعومة بالذكاء الاصطناعي</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 leading-tight mb-6">
              <span className="text-gradient-bio">BioNova</span>
              <br />
              <span className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-700">
                الذكاء الاصطناعي في خدمة الأستاذ
              </span>
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-600 mb-8 leading-relaxed max-w-3xl mx-auto">
              منصة تربوية متخصصة تساعد أساتذة <strong className="text-emerald-700">علوم الطبيعة والحياة</strong> في التعليم الثانوي بالجزائر 
              على إعداد الوثائق البيداغوجية وفق <strong className="text-emerald-700">المنهاج الوطني</strong> والمقاربة بالكفاءات
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="gradient-bio text-white px-8 py-4 rounded-2xl text-lg font-bold shadow-xl hover:shadow-2xl transition-all hover:scale-105 flex items-center gap-2"
              >
                ابدأ الآن مجانًا
                <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <a
                href="#features"
                className="bg-white text-emerald-700 px-8 py-4 rounded-2xl text-lg font-bold shadow-md hover:shadow-lg transition-all border border-emerald-200 hover:border-emerald-300"
              >
                اكتشف المميزات
              </a>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 mt-16 max-w-2xl mx-auto">
              {[
                { num: "6+", label: "أنواع وثائق" },
                { num: "3", label: "مستويات دراسية" },
                { num: "∞", label: "وثائق قابلة للإنشاء" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-3xl font-black text-gradient-bio">{stat.num}</div>
                  <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">
              أدوات ذكية <span className="text-gradient-bio">لكل احتياجاتك التربوية</span>
            </h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              اختصر ساعات من التحضير إلى دقائق مع الحفاظ على الجودة والدقة التربوية
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="group bg-white rounded-2xl p-6 border border-gray-100 hover:border-emerald-200 hover:shadow-xl transition-all duration-300 cursor-pointer"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-emerald-700 transition">
                  {feature.title}
                </h3>
                <p className="text-gray-500 leading-relaxed text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Levels Section */}
      <section id="levels" className="py-20 gradient-bio-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">
              جميع <span className="text-gradient-bio">مستويات التعليم الثانوي</span>
            </h2>
            <p className="text-lg text-gray-500">
              محتوى متوافق مع المنهاج الوطني لكل مستوى وشعبة
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {levels.map((level) => (
              <div
                key={level.code}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all border border-emerald-50 text-center"
              >
                <div className="w-16 h-16 gradient-bio rounded-2xl flex items-center justify-center text-white text-2xl font-black mx-auto mb-4 shadow-lg">
                  {level.code}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{level.name}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{level.subjects}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">
              كيف تعمل <span className="text-gradient-bio">BioNova؟</span>
            </h2>
            <p className="text-lg text-gray-500">ثلاث خطوات بسيطة للحصول على وثائقك التربوية</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "اختر نوع الوثيقة",
                desc: "حدد نوع الوثيقة المطلوبة: مذكرة، نشاط، اختبار، شبكة تقويم...",
                icon: "🎯",
              },
              {
                step: "02",
                title: "حدد التفاصيل",
                desc: "اختر المستوى والموضوع والوحدة التعليمية مع أي تعليمات إضافية",
                icon: "⚙️",
              },
              {
                step: "03",
                title: "احصل على وثيقتك",
                desc: "في ثوانٍ تحصل على وثيقة جاهزة للاستخدام يمكنك تعديلها وحفظها",
                icon: "✨",
              },
            ].map((item) => (
              <div key={item.step} className="relative text-center">
                <div className="text-5xl mb-4">{item.icon}</div>
                <div className="inline-flex items-center justify-center w-10 h-10 gradient-bio text-white rounded-full font-bold text-sm mb-4 shadow-lg">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Section */}
      <section className="py-20 gradient-bio text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black mb-6">
              ذكاء اصطناعي يفهم المنهاج الجزائري
            </h2>
            <p className="text-lg text-emerald-100 mb-10 leading-relaxed">
              ليست BioNova روبوت دردشة عامًا، بل هي مساعد تربوي متخصص يفهم متطلبات تدريس
              علوم الطبيعة والحياة في الجزائر
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                "فهم المنهاج الجزائري",
                "المقاربة بالكفاءات",
                "المسعى العلمي",
                "الدقة العلمية",
                "مصطلحات عربية/فرنسية",
                "حلول تربوية مبتكرة",
              ].map((item) => (
                <div
                  key={item}
                  className="bg-white/10 backdrop-blur rounded-xl p-4 text-sm font-medium border border-white/20"
                >
                  ✓ {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">
            جاهز لتبدأ مع <span className="text-gradient-bio">BioNova</span>؟
          </h2>
          <p className="text-lg text-gray-500 mb-8">
            انضم الآن واكتشف كيف يمكن للذكاء الاصطناعي أن يغيّر طريقة تحضيرك للدروس
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 gradient-bio text-white px-10 py-4 rounded-2xl text-lg font-bold shadow-xl hover:shadow-2xl transition-all hover:scale-105"
          >
            أنشئ حسابك المجاني الآن
            <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 gradient-bio rounded-lg flex items-center justify-center text-white font-bold text-sm">
                B
              </div>
              <span className="font-bold text-white">BioNova</span>
              <span className="text-sm text-gray-500">— الذكاء الاصطناعي في خدمة الأستاذ</span>
            </div>
            <div className="text-sm">
              © 2024 BioNova. منصة الأستاذ الذكية لعلوم الطبيعة والحياة.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
