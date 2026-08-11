"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { sanitizeHtmlContent } from "@/lib/sanitize";

const docTypes = [
  { value: "lesson_plan", label: "مذكرة تعليمية", icon: "📝", desc: "مذكرة درس كاملة وفق المقاربة بالكفاءات" },
  { value: "activity", label: "نشاط تعليمي", icon: "🔬", desc: "نشاط بالمسعى العلمي" },
  { value: "exam", label: "فرض / اختبار", icon: "📋", desc: "فرض أو اختبار مع سلم التنقيط" },
  { value: "evaluation_grid", label: "شبكة تقويم", icon: "📊", desc: "شبكة تقويم بالمعايير والمؤشرات" },
  { value: "scientific_text", label: "نص علمي", icon: "📖", desc: "نص علمي مع أسئلة استدلال" },
  { value: "situation", label: "وضعية تعلمية", icon: "🎯", desc: "وضعية إدماجية مع السندات" },
];

const levels = [
  { value: "1AS_JTC", label: "1 ثانوي - جذع مشترك علوم وتكنولوجيا" },
  { value: "1AS_JTL", label: "1 ثانوي - جذع مشترك آداب" },
  { value: "2AS_SE", label: "2 ثانوي - علوم تجريبية" },
  { value: "2AS_M", label: "2 ثانوي - رياضيات" },
  { value: "2AS_TM", label: "2 ثانوي - تقني رياضي" },
  { value: "2AS_GE", label: "2 ثانوي - تسيير واقتصاد" },
  { value: "2AS_LP", label: "2 ثانوي - آداب وفلسفة" },
  { value: "3AS_SE", label: "3 ثانوي - علوم تجريبية" },
  { value: "3AS_M", label: "3 ثانوي - رياضيات" },
  { value: "3AS_TM", label: "3 ثانوي - تقني رياضي" },
  { value: "3AS_GE", label: "3 ثانوي - تسيير واقتصاد" },
  { value: "3AS_LP", label: "3 ثانوي - آداب وفلسفة" },
];

export default function GeneratePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const resultRef = useRef<HTMLDivElement>(null);

  const [selectedType, setSelectedType] = useState(searchParams.get("type") || "");
  const [level, setLevel] = useState("");
  const [topic, setTopic] = useState("");
  const [unit, setUnit] = useState("");
  const [instructions, setInstructions] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  // Load token on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      router.push("/login");
      return;
    }
    setToken(storedToken);
  }, [router]);

  useEffect(() => {
    const typeFromUrl = searchParams.get("type");
    const levelFromUrl = searchParams.get("level");
    const topicFromUrl = searchParams.get("topic");
    const unitFromUrl = searchParams.get("unit");
    
    if (typeFromUrl) setSelectedType(typeFromUrl);
    if (levelFromUrl) setLevel(levelFromUrl);
    if (topicFromUrl) setTopic(decodeURIComponent(topicFromUrl));
    if (unitFromUrl) setUnit(decodeURIComponent(unitFromUrl));
  }, [searchParams]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult("");
    setSaved(false);
    setLoading(true);

    const currentToken = token || localStorage.getItem("token");
    if (!currentToken) {
      setError("يرجى تسجيل الدخول أولاً");
      router.push("/login");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${currentToken}`,
        },
        body: JSON.stringify({
          type: selectedType,
          level,
          topic,
          unit: unit || undefined,
          instructions: instructions || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401) {
          setError("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setTimeout(() => router.push("/login"), 1500);
        } else {
          setError(data.error || "حدث خطأ أثناء التوليد");
        }
        setLoading(false);
        return;
      }

      setResult(data.content);
      setLoading(false);

      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch {
      setError("حدث خطأ في الاتصال");
      setLoading(false);
    }
  }

  async function handleSave() {
    const currentToken = token || localStorage.getItem("token");
    if (!currentToken || !result) return;

    try {
      const typeInfo = docTypes.find((d) => d.value === selectedType);
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${currentToken}`,
        },
        body: JSON.stringify({
          title: `${typeInfo?.label || selectedType} - ${topic}`,
          type: selectedType,
          level,
          unit: unit || null,
          content: result,
          metadata: { topic, instructions },
        }),
      });

      if (res.ok) {
        setSaved(true);
      }
    } catch (err) {
      console.error("Save error:", err);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(result);
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
          <span>✨</span> إنشاء وثيقة تربوية
        </h1>
        <p className="text-gray-500 mt-1">اختر نوع الوثيقة وحدد التفاصيل لتوليد محتوى تربوي ذكي</p>
      </div>

      {/* Document Type Selection */}
      {!selectedType && (
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4">اختر نوع الوثيقة</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {docTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => setSelectedType(type.value)}
                className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-emerald-300 hover:shadow-lg transition-all text-right group"
              >
                <div className="text-4xl mb-3">{type.icon}</div>
                <h3 className="font-bold text-gray-900 group-hover:text-emerald-700 transition">
                  {type.label}
                </h3>
                <p className="text-xs text-gray-400 mt-1">{type.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Generation Form */}
      {selectedType && (
        <form onSubmit={handleGenerate} className="space-y-6">
          {/* Selected type badge */}
          <div className="flex items-center gap-3 bg-emerald-50 rounded-xl p-4 border border-emerald-100">
            <span className="text-3xl">
              {docTypes.find((d) => d.value === selectedType)?.icon}
            </span>
            <div className="flex-1">
              <span className="font-bold text-emerald-800">
                {docTypes.find((d) => d.value === selectedType)?.label}
              </span>
              <p className="text-xs text-emerald-600">
                {docTypes.find((d) => d.value === selectedType)?.desc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedType("")}
              className="text-emerald-500 hover:text-emerald-700 text-sm font-medium"
            >
              تغيير
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  المستوى والشعبة <span className="text-red-400">*</span>
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition text-gray-900 bg-white"
                >
                  <option value="">اختر المستوى</option>
                  {levels.map((l) => (
                    <option key={l.value} value={l.value}>{l.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الوحدة التعليمية
                </label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition text-gray-900"
                  placeholder="مثال: التنسيق الوظيفي في العضوية"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الموضوع <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition text-gray-900"
                placeholder="مثال: الاتصال العصبي، التركيب الضوئي، الانقسام الخلوي..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                تعليمات إضافية <span className="text-gray-400">(اختياري)</span>
              </label>
              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition text-gray-900 resize-none"
                placeholder="أي تعليمات أو متطلبات خاصة تريد إضافتها..."
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm border border-red-100">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full gradient-bio text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all hover:scale-[1.01] disabled:opacity-60 disabled:hover:scale-100 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  جاري الإنشاء... يرجى الانتظار
                </>
              ) : (
                <>
                  <span>✨</span>
                  إنشاء الوثيقة
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Result */}
      {result && (
        <div ref={resultRef} className="animate-fade-in">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden">
            <div className="bg-emerald-50 border-b border-emerald-100 px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-emerald-800 flex items-center gap-2">
                <span>📄</span> الوثيقة المُنشأة
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="text-sm bg-white text-emerald-700 px-4 py-2 rounded-lg border border-emerald-200 hover:bg-emerald-50 transition font-medium"
                >
                  📋 نسخ
                </button>
                <button
                  onClick={handleSave}
                  disabled={saved}
                  className={`text-sm px-4 py-2 rounded-lg font-medium transition ${
                    saved
                      ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                      : "gradient-bio text-white shadow hover:shadow-lg"
                  }`}
                >
                  {saved ? "✓ تم الحفظ" : "💾 حفظ"}
                </button>
              </div>
            </div>
            <div className="p-6 lg:p-8">
              <div className="prose prose-emerald max-w-none whitespace-pre-wrap leading-relaxed text-gray-800 text-sm">
                {result.split("\n").map((line, i) => {
                  if (line.startsWith("# ")) {
                    return (
                      <h1 key={i} className="text-2xl font-black text-gray-900 mt-6 mb-4 pb-2 border-b border-emerald-200">
                        {line.replace("# ", "")}
                      </h1>
                    );
                  }
                  if (line.startsWith("## ")) {
                    return (
                      <h2 key={i} className="text-xl font-bold text-emerald-800 mt-6 mb-3">
                        {line.replace("## ", "")}
                      </h2>
                    );
                  }
                  if (line.startsWith("### ")) {
                    return (
                      <h3 key={i} className="text-lg font-bold text-gray-800 mt-4 mb-2">
                        {line.replace("### ", "")}
                      </h3>
                    );
                  }
                  if (line.startsWith("---")) {
                    return <hr key={i} className="my-6 border-emerald-100" />;
                  }
                  if (line.startsWith("- **") || line.startsWith("- ")) {
                    return (
                      <div key={i} className="flex items-start gap-2 my-1">
                        <span className="text-emerald-500 mt-1">●</span>
                        <span dangerouslySetInnerHTML={{ __html: sanitizeHtmlContent(line.replace(/^- /, "").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")) }} />
                      </div>
                    );
                  }
                  if (line.startsWith("|")) {
                    return (
                      <div key={i} className="font-mono text-xs bg-gray-50 px-3 py-1 border-b border-gray-200">
                        {line}
                      </div>
                    );
                  }
                  if (line.trim() === "") {
                    return <div key={i} className="h-2" />;
                  }
                  return (
                    <p key={i} className="my-1" dangerouslySetInnerHTML={{ __html: sanitizeHtmlContent(line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")) }} />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
