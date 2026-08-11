# 🧬 BioNova — منصة الأستاذ الذكية لعلوم الطبيعة والحياة

منصة تعليمية جزائرية مدعومة بالذكاء الاصطناعي تساعد أساتذة علوم الطبيعة والحياة في التعليم الثانوي على إنشاء **مذكرات تعليمية، أنشطة المسعى العلمي، فروض واختبارات، شبكات تقويم، نصوص علمية، ووضعيات إدماجية** — متوافقة مع المنهاج الوطني الجزائري والمقاربة بالكفاءات.

## ✨ المميزات

- 📚 **متصفح المنهاج**: شجرة كاملة (مستويات ← شعب ← مجالات ← وحدات ← دروس) من قاعدة البيانات
- 🤖 **توليد ذكي**: مذكرات كاملة عبر 8 محركات متخصصة (منهاج، RAG، معرفة، بيداغوجيا، برومبت، AI، تحقق، منسّق)
- 📖 **مكتبة رقمية**: رفع ملفات PDF/نصوص وفهرستها تلقائيًا في RAG
- 💬 **مساعد ذكي**: شات تفاعلي مع بث مباشر (Streaming)
- 🛡️ **محرك تحقق**: درجة جودة (0-10) لكل مذكرة وفق معايير بيداغوجية جزائرية
- 📄 **تصدير Word/PDF**: المذكرات جاهزة للطباعة والتصدير
- 🔐 **مصادقة آمنة**: JWT + bcrypt + صلاحيات أدوار (مدرس/مشرف)

## 🏗️ التقنيات

| الطبقة | التقنية |
|---|---|
| الواجهة | Next.js 16 + React 19 + Tailwind CSS 4 (RTL) |
| قاعدة البيانات | PostgreSQL + Drizzle ORM |
| الذكاء الاصطناعي | Groq (مجاني) / OpenAI + RAG |
| التحقق | Zod (كل المسارات) |
| الاختبارات | Vitest (26 اختبار وحدة) |

## 🚀 التشغيل المحلي

### المتطلبات
- Node.js 20+
- PostgreSQL (أو استخدم embedded-postgres: انظر الأسفل)

### الخطوات

```bash
# 1. تثبيت الاعتماديات
npm install

# 2. إعداد المتغيرات
cp .env.example .env.local
# ثم عدّل DATABASE_URL و JWT_SECRET ومفتاح AI (Groq مجاني أو OpenAI)

# 3. إنشاء الجداول (مرة واحدة)
npm run db:push

# 4. تشغيل خادم التطوير
npm run dev
```

### بدون PostgreSQL محلي؟ استخدم embedded-postgres

```bash
mkdir -p /tmp/pgsetup && cd /tmp/pgsetup
npm init -y && npm install embedded-postgres
```

ثم شغّل هذا السكربت (متوفر في `scripts/start-local-pg.mjs`):
```bash
node scripts/start-local-pg.mjs   # يبدأ PostgreSQL على المنفذ 5432
```

### الخطوات بعد التشغيل

1. سجّل حسابًا جديدًا (يُنشأ تلقائيًا كأستاذ)
2. امنح نفسك صلاحيات المشرف:
   ```bash
   npm run make-admin -- your@email.com
   ```
3. سجّل الدخول → لوحة المشرف → **تحميل المنهاج الكامل** (27 درسًا)

## 🧠 الذكاء الاصطناعي

بدون مفتاح AI، يعمل التطبيق بمحتوى تجريبي (مُعلَّم بوضوح). للتفعيل الكامل:

- **Groq (مجاني — موصى به):** أنشئ حسابًا في [console.groq.com](https://console.groq.com) وضع المفتاح في `GROQ_API_KEY`
- **OpenAI:** ضع المفتاح في `OPENAI_API_KEY`

## 🗄️ قاعدة البيانات والهجرات

```bash
npm run db:generate   # توليد ملف هجرة SQL من المخطط (drizzle/)
npm run db:migrate    # تطبيق الهجرات على قاعدة البيانات
npm run db:push       # مزامنة مباشرة (تطوير فقط)
```

## ✅ الاختبارات

```bash
npm test          # 26 اختبار وحدة للمحركات
npm run typecheck # فحص الأنواع
npm run lint      # فحص الكود
```

## ☁️ النشر على Vercel

1. ارفع الكود إلى GitHub
2. في [vercel.com](https://vercel.com): **New Project** → استورد المستودع
3. أنشئ قاعدة بيانات سحابية مجانية: [neon.tech](https://neon.tech) أو [supabase.com](https://supabase.com)
4. في إعدادات Vercel → Environment Variables:
   | المتغير | القيمة |
   |---|---|
   | `DATABASE_URL` | رابط PostgreSQL السحابي |
   | `JWT_SECRET` | سلسلة عشوائية طويلة |
   | `GROQ_API_KEY` أو `OPENAI_API_KEY` | مفتاح الذكاء الاصطناعي |
5. في Vercel Build Settings: `Build Command: npm run build`
6. بعد النشر الأول: شغّل `npm run db:migrate` مع `DATABASE_URL` السحابي، ثم أنشئ مشرفًا عبر `npm run make-admin -- your@email.com` (مع ضبط `DATABASE_URL`)

## 🗂️ هيكل المشروع

```
src/
├── app/            # صفحات ومسارات API (Next.js App Router)
│   ├── (auth)/     # تسجيل/دخول
│   ├── dashboard/  # لوحة التحكم (13 صفحة)
│   └── api/        # 19 مسار API
├── engines/        # المحركات الثمانية (قلب BioNova 2.0)
│   ├── curriculum/ # بيانات المنهاج الرسمية
│   ├── rag/        # استرجاع وتقطيع وفهرسة الوثائق
│   ├── knowledge/  # كائن المعرفة الكامل للدرس
│   ├── pedagogical/# القرارات البيداغوجية الحتمية
│   ├── prompt/     # بناء البرومبت
│   ├── ai/         # مزودو الذكاء الاصطناعي (Groq/OpenAI)
│   ├── validation/ # التحقق (درجة 0-10)
│   └── lesson-generator/ # المنسّق
├── lib/            # أدوات مشتركة (auth, validation, sanitize, pdf)
└── db/             # مخطط قاعدة البيانات (Drizzle)
tests/              # اختبارات الوحدة
drizzle/            # ملفات الهجرة SQL
```

## 📚 التوثيق

- `BIONOVA_CORE_DESIGN.md` — التصميم المعماري الكامل (المرجع)
- `PROJECT_AUDIT.md` — تدقيق الكود المبدئي
- `COMPLETION_ROADMAP.md` — خارطة طريق الإكمال وحالة التنفيذ

## 📄 الترخيص

خاص — لصاحب المشروع.
