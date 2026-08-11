"use client";

import { useState, useEffect } from "react";

/* ====================== الأنواع ====================== */
interface Level { code: string; name: string }
interface Branch { code: string; name: string; fullName: string }
interface Domain { code: string; name: string }
interface UnitItem { code: string; name: string; duration: string; terminalCompetency: string; stageCompetency: string }
interface LessonItem { code: string; title: string; duration: string; sessionsCount: number }
interface QA { number: number; question: string; answer: string }
interface ActivityRow { duration: string; teacherActivity: string; studentActivity: string; tools: string; evaluation: string }
interface Activity { number: number; title: string; objective: string; document: string; questions: QA[]; conclusion: string; rows: ActivityRow[] }
interface Source { element: string; source: string; type: "official" | "ai_generated" }

interface LessonPlan {
  coverPage: {
    institution: string; teacherName: string; subject: string; level: string;
    branch: string; schoolYear: string; domain: string; unit: string;
    lessonTitle: string; duration: string; sessionNumber: number;
  };
  curriculumData: {
    terminalCompetency: string; stageCompetency: string;
    targetLearnings: string[]; knowledgeResources: string[];
    methodResources: string[]; valueResources: string[];
    prerequisites: string[];
    keyConcepts: { ar: string; fr: string; definition?: string }[];
    objectives: string[]; indicators: string[];
    pedagogicalTools: string[]; evaluationCriteria: string[];
  } | null;
  lessonContent: {
    startingSituation: string; startingQuestions: string[];
    problematic: string; hypotheses: string[];
    activities: Activity[]; summary: string;
    blackboard: { title: string; problematic: string; concepts: string[]; conclusion: string; summary: string[] };
    formativeEvaluation: QA[];
    integrativeSituation: { context: string; support: string; task: string; criteria: string[]; solution: string };
    commonErrors: { error: string; correction: string; strategy: string }[];
    remediation: string; enrichment: string; homework: string;
  };
  sources: Source[];
  ragInfo: { chunksUsed: number; filesFound: number; hasCurriculum: boolean };
  validation?: { score: number; passed: boolean; suggestions: string[] } | null;
}

/* ====================== الصفحة ====================== */
export default function CreateLessonPage() {
  const [step, setStep] = useState(1);
  const [levels, setLevels] = useState<Level[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [units, setUnits] = useState<UnitItem[]>([]);
  const [lessons, setLessons] = useState<LessonItem[]>([]);

  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("");
  const [selectedLesson, setSelectedLesson] = useState("");

  const [teacherName, setTeacherName] = useState("");
  const [institution, setInstitution] = useState("");
  const [schoolYear, setSchoolYear] = useState(`${new Date().getFullYear()}/${new Date().getFullYear() + 1}`);
  const [sessionNumber, setSessionNumber] = useState(1);

  const [lessonPlan, setLessonPlan] = useState<LessonPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { const u = localStorage.getItem("user"); if (u) { try { setTeacherName(JSON.parse(u).name || ""); } catch {} } }, []);
  useEffect(() => { fetch("/api/curriculum").then(r => r.json()).then(d => setLevels(d.levels || [])).catch(() => {}); }, []);
  useEffect(() => { if (selectedLevel) { fetch(`/api/curriculum?level=${selectedLevel}`).then(r => r.json()).then(d => setBranches(d.branches || [])); setSelectedBranch(""); setSelectedDomain(""); setSelectedUnit(""); setSelectedLesson(""); } }, [selectedLevel]);
  useEffect(() => { if (selectedLevel && selectedBranch) { fetch(`/api/curriculum?level=${selectedLevel}&branch=${selectedBranch}`).then(r => r.json()).then(d => setDomains(d.domains || [])); setSelectedDomain(""); setSelectedUnit(""); setSelectedLesson(""); } }, [selectedLevel, selectedBranch]);
  useEffect(() => { if (selectedLevel && selectedBranch && selectedDomain) { fetch(`/api/curriculum?level=${selectedLevel}&branch=${selectedBranch}&domain=${selectedDomain}`).then(r => r.json()).then(d => setUnits(d.units || [])); setSelectedUnit(""); setSelectedLesson(""); } }, [selectedLevel, selectedBranch, selectedDomain]);
  useEffect(() => { if (selectedLevel && selectedBranch && selectedDomain && selectedUnit) { fetch(`/api/curriculum?level=${selectedLevel}&branch=${selectedBranch}&domain=${selectedDomain}&unit=${selectedUnit}`).then(r => r.json()).then(d => setLessons(d.lessons || [])); setSelectedLesson(""); } }, [selectedLevel, selectedBranch, selectedDomain, selectedUnit]);

  const currentLesson = lessons.find(l => l.code === selectedLesson);
  const currentUnit = units.find(u => u.code === selectedUnit);

  async function generate() {
    setError(""); setLoading(true);
    const token = localStorage.getItem("token");
    if (!token) { setError("يرجى تسجيل الدخول"); setLoading(false); return; }
    try {
      const res = await fetch("/api/generate-lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ levelCode: selectedLevel, branchCode: selectedBranch, domainCode: selectedDomain, unitCode: selectedUnit, lessonCode: selectedLesson, lessonTitle: currentLesson?.title || "", teacherName, institution, schoolYear, sessionNumber }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "حدث خطأ");
      else { setLessonPlan(data.lessonPlan); setStep(4); }
    } catch { setError("حدث خطأ في الاتصال"); }
    finally { setLoading(false); }
  }

  /* ============= STEP 4 — عرض المذكرة ============= */
  if (step === 4 && lessonPlan) {
    return <Viewer plan={lessonPlan} onBack={() => { setStep(1); setLessonPlan(null); }} />;
  }

  /* ============= خطوات الاختيار ============= */
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2"><span>📝</span> إنشاء مذكرة تعليمية</h1>
        <p className="text-gray-500 mt-1">نظام خبير يستخرج بيانات المنهاج ويُنشئ مذكرة كاملة</p>
      </div>

      {/* Progress */}
      <div className="flex justify-center gap-2">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${step >= s ? "gradient-bio text-white" : "bg-gray-100 text-gray-400"}`}>{s}</div>
            {s < 3 && <div className={`w-16 h-1 ${step > s ? "bg-emerald-500" : "bg-gray-200"}`} />}
          </div>
        ))}
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div className="bg-white rounded-2xl border p-6 space-y-5">
          <h2 className="text-lg font-bold flex items-center gap-2"><span>📚</span> اختيار الدرس</h2>
          {levels.length === 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
              ⚠️ قاعدة بيانات المنهاج فارغة. اذهب إلى <strong>"إدارة المنهاج"</strong> واضغط <strong>"تحميل المنهاج الكامل"</strong> أولاً.
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Sel label="المستوى" value={selectedLevel} onChange={setSelectedLevel} options={levels.map(l => ({ value: l.code, label: l.name }))} />
            <Sel label="الشعبة" value={selectedBranch} onChange={setSelectedBranch} options={branches.map(b => ({ value: b.code, label: b.name }))} disabled={!selectedLevel} />
            <Sel label="المجال" value={selectedDomain} onChange={setSelectedDomain} options={domains.map(d => ({ value: d.code, label: d.name }))} disabled={!selectedBranch} />
            <Sel label="الوحدة" value={selectedUnit} onChange={setSelectedUnit} options={units.map(u => ({ value: u.code, label: u.name }))} disabled={!selectedDomain} />
            <div className="md:col-span-2">
              <Sel label="الدرس" value={selectedLesson} onChange={setSelectedLesson} options={lessons.map(l => ({ value: l.code, label: `${l.title} (${l.duration})` }))} disabled={!selectedUnit} />
            </div>
          </div>
          {currentLesson && currentUnit && (
            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
              <h3 className="font-bold text-emerald-800 mb-1">✅ {currentLesson.title}</h3>
              <p className="text-sm text-emerald-700">الكفاءة المرحلية: {currentUnit.stageCompetency}</p>
            </div>
          )}
          <div className="flex justify-end">
            <button onClick={() => setStep(2)} disabled={!selectedLesson} className="gradient-bio text-white px-8 py-3 rounded-xl font-bold shadow-lg disabled:opacity-50">التالي ←</button>
          </div>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div className="bg-white rounded-2xl border p-6 space-y-5">
          <h2 className="text-lg font-bold flex items-center gap-2"><span>👤</span> معلومات الأستاذ</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Inp label="اسم الأستاذ(ة)" value={teacherName} onChange={setTeacherName} />
            <Inp label="المؤسسة" value={institution} onChange={setInstitution} placeholder="ثانوية..." />
            <Inp label="السنة الدراسية" value={schoolYear} onChange={setSchoolYear} />
            <Sel label="رقم الحصة" value={String(sessionNumber)} onChange={v => setSessionNumber(Number(v))} options={[1,2,3,4,5].map(n => ({ value: String(n), label: `الحصة ${n}` }))} />
          </div>
          <div className="flex justify-between">
            <button onClick={() => setStep(1)} className="text-gray-500 px-6 py-3 rounded-xl hover:bg-gray-50">→ السابق</button>
            <button onClick={() => setStep(3)} className="gradient-bio text-white px-8 py-3 rounded-xl font-bold shadow-lg">التالي ←</button>
          </div>
        </div>
      )}

      {/* Step 3 */}
      {step === 3 && (
        <div className="bg-white rounded-2xl border p-6 space-y-5">
          <h2 className="text-lg font-bold flex items-center gap-2"><span>✨</span> إنشاء المذكرة</h2>
          <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100 text-sm">
            <strong>📋 الدرس:</strong> {currentLesson?.title} | <strong>المستوى:</strong> {levels.find(l => l.code === selectedLevel)?.name} | <strong>الشعبة:</strong> {branches.find(b => b.code === selectedBranch)?.name}
          </div>
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 text-sm text-blue-800">
            <strong>🧠 النظام سيقوم بـ:</strong> استخراج بيانات المنهاج + البحث في الملفات المرفوعة + إنشاء المذكرة بالذكاء الاصطناعي
          </div>
          {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm border border-red-100">{error}</div>}
          <div className="flex justify-between">
            <button onClick={() => setStep(2)} className="text-gray-500 px-6 py-3 rounded-xl hover:bg-gray-50">→ السابق</button>
            <button onClick={generate} disabled={loading} className="gradient-bio text-white px-8 py-3 rounded-xl font-bold shadow-lg disabled:opacity-50 flex items-center gap-2">
              {loading ? <><svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>جاري الإنشاء...</> : <>✨ إنشاء المذكرة</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ====================== مكوّنات مساعدة ====================== */
function Sel({ label, value, onChange, options, disabled }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; disabled?: boolean }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)} disabled={disabled} className="w-full px-4 py-3 rounded-xl border bg-white disabled:bg-gray-50 text-sm">
        <option value="">اختر</option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
function Inp({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full px-4 py-3 rounded-xl border text-sm" />
    </div>
  );
}

/* ====================== عرض المذكرة ====================== */
function Viewer({ plan, onBack }: { plan: LessonPlan; onBack: () => void }) {
  const [tab, setTab] = useState("cover");
  const cp = plan.coverPage;
  const cd = plan.curriculumData;
  const lc = plan.lessonContent;

  const tabs = [
    { id: "cover", label: "الغلاف", icon: "📄" },
    { id: "curriculum", label: "المنهاج", icon: "📋" },
    { id: "start", label: "الانطلاق", icon: "🎬" },
    { id: "activities", label: "الأنشطة", icon: "🔬" },
    { id: "board", label: "السبورة", icon: "📝" },
    { id: "eval", label: "التقويم", icon: "✍️" },
    { id: "errors", label: "الأخطاء", icon: "⚠️" },
    { id: "extras", label: "الدعم", icon: "💊" },
    { id: "sources", label: "المصادر", icon: "📎" },
  ];

  // تصدير المذكرة إلى ملف Word (.doc) — يُفتح في Word وLibreOffice
  function exportToWord() {
    const content = document.getElementById("lesson-plan-content");
    if (!content) return;

    const html = `
<html dir="rtl" lang="ar">
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: "Noto Kufi Arabic", "Arial", sans-serif; direction: rtl; padding: 20px; }
    h1 { color: #059669; }
    h2 { color: #047857; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
    table { border-collapse: collapse; width: 100%; margin: 8px 0; }
    td, th { border: 1px solid #999; padding: 6px; font-size: 13px; }
    p, li { font-size: 14px; line-height: 1.8; }
  </style>
</head>
<body>
  ${content.innerHTML}
</body>
</html>`;

    const blob = new Blob(["\ufeff" + html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `مذكرة-${plan.coverPage.lessonTitle || "درس"}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="no-print flex items-center justify-between">
        <button onClick={onBack} className="text-emerald-600 font-medium flex items-center gap-1">→ مذكرة جديدة</button>
        <div className="flex gap-2">
          {plan.ragInfo && (
            <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full border border-blue-200">
              📚 {plan.ragInfo.hasCurriculum ? "✅ منهاج" : "❌ منهاج"} | {plan.ragInfo.chunksUsed} أجزاء | {plan.ragInfo.filesFound} ملفات
            </span>
          )}
          {plan.validation && (
            <span className={`text-xs px-3 py-1.5 rounded-full border font-bold ${plan.validation.passed ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}
                  title={plan.validation.suggestions.join("\n")}>
              🛡️ جودة المذكرة: {plan.validation.score}/10 {plan.validation.passed ? "✅" : "⚠️"}
            </span>
          )}
          <button onClick={exportToWord} className="bg-white text-emerald-700 border border-emerald-300 px-5 py-2 rounded-xl font-bold shadow-sm flex items-center gap-1 text-sm hover:bg-emerald-50">📄 Word</button>
          <button onClick={() => window.print()} className="gradient-bio text-white px-5 py-2 rounded-xl font-bold shadow flex items-center gap-1 text-sm">🖨️ طباعة / PDF</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="no-print flex gap-1 overflow-x-auto pb-1">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap flex items-center gap-1 transition ${tab === t.id ? "gradient-bio text-white shadow" : "bg-white text-gray-600 border hover:bg-gray-50"}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* محتوى المذكرة — يُطبع ويُصدَّر */}
      <div id="lesson-plan-content" className="print-area">

      {/* ===== COVER ===== */}
      {tab === "cover" && (
        <div className="bg-white rounded-2xl border-2 border-emerald-200 p-8 text-center space-y-4">
          <div className="w-16 h-16 gradient-bio rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto shadow-xl">B</div>
          <h1 className="text-3xl font-black text-emerald-700">BioNova</h1>
          <div className="h-px bg-emerald-200" />
          <div className="grid grid-cols-2 gap-3 text-right max-w-lg mx-auto text-sm">
            <p><span className="text-gray-500">المؤسسة:</span> <strong>{cp.institution}</strong></p>
            <p><span className="text-gray-500">الأستاذ:</span> <strong>{cp.teacherName}</strong></p>
            <p><span className="text-gray-500">المادة:</span> <strong>{cp.subject}</strong></p>
            <p><span className="text-gray-500">السنة:</span> <strong>{cp.schoolYear}</strong></p>
            <p><span className="text-gray-500">المستوى:</span> <strong>{cp.level}</strong></p>
            <p><span className="text-gray-500">الشعبة:</span> <strong>{cp.branch}</strong></p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-6">
            <p className="text-emerald-700">المجال: {cp.domain}</p>
            <p className="text-emerald-700 mb-3">الوحدة: {cp.unit}</p>
            <h2 className="text-2xl font-black text-emerald-800">{cp.lessonTitle}</h2>
            <div className="mt-3 flex justify-center gap-4 text-sm">
              <span className="bg-white px-4 py-1.5 rounded-lg shadow-sm">المدة: {cp.duration}</span>
              <span className="bg-white px-4 py-1.5 rounded-lg shadow-sm">الحصة: {cp.sessionNumber}</span>
            </div>
          </div>
        </div>
      )}

      {/* ===== CURRICULUM ===== */}
      {tab === "curriculum" && cd && (
        <div className="bg-white rounded-2xl border p-6 space-y-4">
          <h2 className="text-lg font-black border-b pb-3 border-emerald-200">📋 بيانات المنهاج الرسمي</h2>
          <div className="grid md:grid-cols-2 gap-3">
            <Box title="الكفاءة الختامية" color="emerald">{cd.terminalCompetency}</Box>
            <Box title="الكفاءة المرحلية" color="emerald">{cd.stageCompetency}</Box>
          </div>
          <Box title="التعلمات المستهدفة" color="blue"><ul className="space-y-1">{cd.targetLearnings.map((t, i) => <li key={i} className="text-sm">● {t}</li>)}</ul></Box>
          <div className="grid md:grid-cols-2 gap-3">
            <Box title="الموارد المعرفية" color="purple"><div className="flex flex-wrap gap-1">{cd.knowledgeResources.map((r, i) => <span key={i} className="text-xs bg-white px-2 py-1 rounded-full border">{r}</span>)}</div></Box>
            <Box title="الموارد المنهجية" color="orange"><div className="flex flex-wrap gap-1">{cd.methodResources.map((r, i) => <span key={i} className="text-xs bg-white px-2 py-1 rounded-full border">{r}</span>)}</div></Box>
          </div>
          <Box title="المفاهيم الأساسية" color="cyan">
            <div className="grid md:grid-cols-2 gap-2">{cd.keyConcepts.map((c, i) => <div key={i} className="bg-white p-2 rounded-lg text-sm"><strong>{c.ar}</strong> ({c.fr}){c.definition && <p className="text-xs text-gray-500 mt-1">{c.definition}</p>}</div>)}</div>
          </Box>
          <div className="grid md:grid-cols-2 gap-3">
            <Box title="المكتسبات القبلية" color="gray"><ul className="text-sm space-y-1">{cd.prerequisites.map((p, i) => <li key={i}>• {p}</li>)}</ul></Box>
            <Box title="الوسائل البيداغوجية" color="gray"><ul className="text-sm space-y-1">{cd.pedagogicalTools.map((t, i) => <li key={i}>• {t}</li>)}</ul></Box>
          </div>
        </div>
      )}
      {tab === "curriculum" && !cd && (
        <div className="bg-yellow-50 rounded-2xl border border-yellow-200 p-8 text-center">
          <p className="text-yellow-800">⚠️ لم يتم العثور على بيانات المنهاج لهذا الدرس. تأكد من تحميل المنهاج من صفحة "إدارة المنهاج".</p>
        </div>
      )}

      {/* ===== START ===== */}
      {tab === "start" && (
        <div className="bg-white rounded-2xl border p-6 space-y-4">
          <h2 className="text-lg font-black border-b pb-3 border-emerald-200">🎬 الانطلاق والإشكالية</h2>
          <Box title="📖 وضعية الانطلاق" color="yellow"><p className="whitespace-pre-line">{lc.startingSituation}</p></Box>
          <Box title="❓ أسئلة الانطلاق" color="orange">
            <ol className="space-y-2">{(lc.startingQuestions || []).map((q, i) => <li key={i} className="flex gap-2 text-sm"><span className="bg-orange-200 text-orange-800 w-6 h-6 rounded-full flex items-center justify-center font-bold shrink-0">{i + 1}</span>{typeof q === "string" ? q : ""}</li>)}</ol>
          </Box>
          <Box title="❗ الإشكالية" color="red"><p className="text-lg font-medium">{lc.problematic}</p></Box>
          <Box title="💡 الفرضيات" color="indigo">
            <ul className="space-y-1">{(lc.hypotheses || []).map((h, i) => <li key={i} className="flex gap-2 text-sm"><span className="text-indigo-500">◆</span>{typeof h === "string" ? h : ""}</li>)}</ul>
          </Box>
        </div>
      )}

      {/* ===== ACTIVITIES ===== */}
      {tab === "activities" && (
        <div className="space-y-6">
          {(lc.activities || []).map((act: Activity, idx: number) => (
            <div key={idx} className="bg-white rounded-2xl border overflow-hidden">
              <div className="bg-emerald-100 px-6 py-3">
                <h3 className="font-bold text-emerald-800">النشاط {act.number || idx + 1}: {act.title}</h3>
                <p className="text-sm text-emerald-700">الهدف: {act.objective}</p>
              </div>
              <div className="p-5 space-y-4">
                {act.document && (
                  <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                    <h4 className="font-bold text-blue-800 text-sm">📄 الوثيقة</h4>
                    <p className="text-sm mt-1">{typeof act.document === "string" ? act.document : JSON.stringify(act.document)}</p>
                  </div>
                )}
                {act.questions && act.questions.length > 0 && (
                  <div>
                    <h4 className="font-bold text-gray-800 mb-2 text-sm">📝 الأسئلة والأجوبة</h4>
                    <div className="space-y-2">
                      {act.questions.map((q: QA, qi: number) => (
                        <div key={qi} className="bg-gray-50 rounded-xl p-3">
                          <div className="flex gap-2 mb-1"><span className="bg-emerald-500 text-white px-2 py-0.5 rounded text-xs font-bold">س{q.number || qi + 1}</span><span className="text-sm font-medium">{q.question}</span></div>
                          <div className="bg-green-50 rounded-lg p-2 flex gap-2"><span className="bg-green-500 text-white px-2 py-0.5 rounded text-xs font-bold">ج</span><span className="text-green-800 text-sm">{q.answer}</span></div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {act.rows && act.rows.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead><tr className="bg-emerald-50"><th className="border border-emerald-200 px-2 py-1.5">الزمن</th><th className="border border-emerald-200 px-2 py-1.5">نشاط الأستاذ</th><th className="border border-emerald-200 px-2 py-1.5">نشاط المتعلم</th><th className="border border-emerald-200 px-2 py-1.5">الوسائل</th><th className="border border-emerald-200 px-2 py-1.5">التقويم</th></tr></thead>
                      <tbody>{act.rows.map((r: ActivityRow, ri: number) => <tr key={ri} className="hover:bg-gray-50"><td className="border px-2 py-1.5 text-center font-medium">{r.duration}</td><td className="border px-2 py-1.5">{r.teacherActivity}</td><td className="border px-2 py-1.5">{r.studentActivity}</td><td className="border px-2 py-1.5">{r.tools}</td><td className="border px-2 py-1.5">{r.evaluation}</td></tr>)}</tbody>
                    </table>
                  </div>
                )}
                {act.conclusion && <Box title="✅ الاستنتاج" color="teal"><p className="text-sm">{act.conclusion}</p></Box>}
              </div>
            </div>
          ))}
          <Box title="📋 الحوصلة" color="emerald"><div className="whitespace-pre-line text-sm">{lc.summary}</div></Box>
        </div>
      )}

      {/* ===== BOARD ===== */}
      {tab === "board" && (
        <div className="bg-white rounded-2xl border p-6 space-y-4">
          <h2 className="text-lg font-black border-b pb-3 border-emerald-200">📝 محتوى السبورة</h2>
          <div className="bg-gray-900 rounded-2xl p-8 text-white font-mono space-y-4">
            <div className="text-center border-b-2 border-green-400 pb-3"><h3 className="text-xl font-bold text-green-400">{lc.blackboard?.title || cp.lessonTitle}</h3></div>
            {lc.blackboard?.problematic && <div><span className="text-yellow-400">❓ الإشكالية:</span><p className="mt-1">{lc.blackboard.problematic}</p></div>}
            {lc.blackboard?.concepts && lc.blackboard.concepts.length > 0 && <div><span className="text-cyan-400">📌 المفاهيم:</span><ul className="mt-1 space-y-1">{lc.blackboard.concepts.map((c, i) => <li key={i}>• {c}</li>)}</ul></div>}
            {lc.blackboard?.conclusion && <div><span className="text-pink-400">✅ الخلاصة:</span><p className="mt-1">{lc.blackboard.conclusion}</p></div>}
            {lc.blackboard?.summary && lc.blackboard.summary.length > 0 && <div className="border-t border-gray-700 pt-3"><span className="text-orange-400">📝 الحوصلة:</span><ul className="mt-1 space-y-1">{lc.blackboard.summary.map((s, i) => <li key={i}>• {s}</li>)}</ul></div>}
          </div>
        </div>
      )}

      {/* ===== EVALUATION ===== */}
      {tab === "eval" && (
        <div className="bg-white rounded-2xl border p-6 space-y-5">
          <h2 className="text-lg font-black border-b pb-3 border-emerald-200">✍️ التقويم</h2>
          <Box title="📝 التقويم التكويني" color="orange">
            <div className="space-y-2">{(lc.formativeEvaluation || []).map((q: QA, i: number) => (
              <div key={i} className="bg-white rounded-lg p-3">
                <div className="flex gap-2 mb-1"><span className="bg-orange-500 text-white px-2 py-0.5 rounded text-xs font-bold">س{q.number || i + 1}</span><span className="text-sm font-medium">{q.question}</span></div>
                <div className="bg-green-50 rounded p-2 text-sm text-green-800"><strong>ج:</strong> {q.answer}</div>
              </div>
            ))}</div>
          </Box>
          {lc.integrativeSituation && (
            <Box title="🎯 الوضعية الإدماجية" color="purple">
              <div className="space-y-3 text-sm">
                {lc.integrativeSituation.context && <div><strong>السياق:</strong><p className="bg-white p-2 rounded mt-1">{lc.integrativeSituation.context}</p></div>}
                {lc.integrativeSituation.support && <div><strong>السند:</strong><p className="bg-white p-2 rounded mt-1 whitespace-pre-line">{lc.integrativeSituation.support}</p></div>}
                {lc.integrativeSituation.task && <div><strong>التعليمة:</strong><p className="bg-white p-2 rounded mt-1 whitespace-pre-line">{lc.integrativeSituation.task}</p></div>}
                {lc.integrativeSituation.criteria && <div><strong>المعايير:</strong><ul className="bg-white p-2 rounded mt-1">{lc.integrativeSituation.criteria.map((c: string, i: number) => <li key={i}>• {c}</li>)}</ul></div>}
                {lc.integrativeSituation.solution && <div><strong>الحل:</strong><p className="bg-green-50 p-2 rounded mt-1 whitespace-pre-line">{lc.integrativeSituation.solution}</p></div>}
              </div>
            </Box>
          )}
        </div>
      )}

      {/* ===== ERRORS ===== */}
      {tab === "errors" && (
        <div className="bg-white rounded-2xl border p-6 space-y-4">
          <h2 className="text-lg font-black border-b pb-3 border-emerald-200">⚠️ الأخطاء الشائعة</h2>
          {(lc.commonErrors || []).length === 0 ? (
            <p className="text-gray-400 text-center py-8">لم يتم تحديد أخطاء شائعة لهذا الدرس</p>
          ) : (
            <div className="space-y-3">{lc.commonErrors.map((err, i) => (
              <div key={i} className="bg-red-50 rounded-xl p-4 border border-red-200">
                <div className="flex gap-2 mb-2"><span className="text-red-500 text-lg">❌</span><p className="font-bold text-red-800">{err.error}</p></div>
                <div className="bg-white rounded-lg p-2 mb-2 text-sm"><span className="text-green-600">✓</span> <strong>التصحيح:</strong> {err.correction}</div>
                <div className="bg-blue-50 rounded-lg p-2 text-sm"><span className="text-blue-500">💡</span> <strong>المعالجة:</strong> {err.strategy}</div>
              </div>
            ))}</div>
          )}
        </div>
      )}

      {/* ===== EXTRAS ===== */}
      {tab === "extras" && (
        <div className="bg-white rounded-2xl border p-6 space-y-4">
          <h2 className="text-lg font-black border-b pb-3 border-emerald-200">💊 الدعم والإثراء</h2>
          <Box title="🩹 الدعم والمعالجة" color="rose"><div className="whitespace-pre-line text-sm">{lc.remediation}</div></Box>
          <Box title="🚀 الإثراء" color="cyan"><div className="whitespace-pre-line text-sm">{lc.enrichment}</div></Box>
          <Box title="📚 الواجب المنزلي" color="blue"><div className="whitespace-pre-line text-sm">{lc.homework}</div></Box>
        </div>
      )}

      {/* ===== SOURCES ===== */}
      {tab === "sources" && (
        <div className="bg-white rounded-2xl border p-6 space-y-4">
          <h2 className="text-lg font-black border-b pb-3 border-emerald-200">📎 مصادر المعلومات (Grounded Generation)</h2>
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 text-sm text-blue-800 mb-4">
            كل عنصر في المذكرة مرتبط بمصدره الأصلي. العناصر الرسمية مستخرجة مباشرة من المنهاج والوثائق المرفوعة.
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead><tr className="bg-gray-50"><th className="border px-4 py-2 text-right">العنصر</th><th className="border px-4 py-2 text-right">المصدر</th><th className="border px-4 py-2 text-right">النوع</th></tr></thead>
              <tbody>
                {(plan.sources || []).map((s, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="border px-4 py-2">{s.element}</td>
                    <td className="border px-4 py-2">{s.source}</td>
                    <td className="border px-4 py-2">{s.type === "official" ? <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-xs">✅ رسمي</span> : <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs">🤖 ذكاء اصطناعي</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {plan.ragInfo && (
            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
              <h3 className="font-bold text-emerald-800 mb-2">📊 معلومات RAG</h3>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white rounded-lg p-3"><div className="text-2xl font-black text-gradient-bio">{plan.ragInfo.hasCurriculum ? "✅" : "❌"}</div><div className="text-xs text-gray-500">المنهاج</div></div>
                <div className="bg-white rounded-lg p-3"><div className="text-2xl font-black text-gradient-bio">{plan.ragInfo.chunksUsed}</div><div className="text-xs text-gray-500">أجزاء مسترجعة</div></div>
                <div className="bg-white rounded-lg p-3"><div className="text-2xl font-black text-gradient-bio">{plan.ragInfo.filesFound}</div><div className="text-xs text-gray-500">ملفات مرتبطة</div></div>
              </div>
            </div>
          )}
        </div>
      )}
      </div>{/* نهاية print-area */}
    </div>
  );
}

/* ====================== مكوّن صندوق ====================== */
function Box({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  const colors: Record<string, string> = {
    emerald: "bg-emerald-50 border-emerald-200", blue: "bg-blue-50 border-blue-200",
    purple: "bg-purple-50 border-purple-200", orange: "bg-orange-50 border-orange-200",
    cyan: "bg-cyan-50 border-cyan-200", gray: "bg-gray-50 border-gray-200",
    yellow: "bg-yellow-50 border-yellow-200", red: "bg-red-50 border-red-200",
    indigo: "bg-indigo-50 border-indigo-200", teal: "bg-teal-50 border-teal-200",
    rose: "bg-rose-50 border-rose-200", pink: "bg-pink-50 border-pink-200",
  };
  const titleColors: Record<string, string> = {
    emerald: "text-emerald-800", blue: "text-blue-800", purple: "text-purple-800",
    orange: "text-orange-800", cyan: "text-cyan-800", gray: "text-gray-800",
    yellow: "text-yellow-800", red: "text-red-800", indigo: "text-indigo-800",
    teal: "text-teal-800", rose: "text-rose-800", pink: "text-pink-800",
  };
  return (
    <div className={`rounded-xl p-4 border ${colors[color] || colors.gray}`}>
      <h3 className={`font-bold mb-2 ${titleColors[color] || titleColors.gray}`}>{title}</h3>
      {children}
    </div>
  );
}
