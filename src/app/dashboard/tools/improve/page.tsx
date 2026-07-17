"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";

const actions = [
  {
    id: "simplify",
    icon: "📘",
    title: "تبسيط المحتوى",
    desc: "تبسيط النص ليناسب مستوى المتعلمين مع الحفاظ على الدقة العلمية",
  },
  {
    id: "deepen",
    icon: "🔬",
    title: "تعميق المحتوى",
    desc: "إثراء النص بتفاصيل علمية إضافية ومصطلحات ومفاهيم متقدمة",
  },
  {
    id: "improve",
    icon: "✍️",
    title: "تحسين الصياغة",
    desc: "تحسين الصياغة العلمية واللغوية وتصحيح الأخطاء",
  },
  {
    id: "questions",
    icon: "❓",
    title: "إنشاء أسئلة",
    desc: "توليد أسئلة متنوعة (استخراج، تحليل، استدلال) مع الإجابات",
  },
  {
    id: "remedial",
    icon: "💊",
    title: "نشاط علاجي",
    desc: "تصميم نشاط علاجي للمتعلمين الذين يواجهون صعوبات",
  },
];

const levels = [
  { value: "1AS", label: "السنة الأولى ثانوي" },
  { value: "2AS", label: "السنة الثانية ثانوي" },
  { value: "3AS", label: "السنة الثالثة ثانوي" },
];

export default function ImprovePage() {
  const searchParams = useSearchParams();
  const [selectedAction, setSelectedAction] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    const actionFromUrl = searchParams.get("action");
    if (actionFromUrl && actions.find(a => a.id === actionFromUrl)) {
      setSelectedAction(actionFromUrl);
    }
  }, [searchParams]);
  const [level, setLevel] = useState("");
  const [context, setContext] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult("");
    setLoading(true);

    const token = localStorage.getItem("token");
    if (!token) {
      setError("يرجى تسجيل الدخول");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/improve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content,
          action: selectedAction,
          level: level || undefined,
          context: context || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "حدث خطأ");
      } else {
        setResult(data.result);
      }
    } catch {
      setError("حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
          <span>🛠️</span> تحسين وتحليل المحتوى
        </h1>
        <p className="text-gray-500 mt-1">
          استخدم الذكاء الاصطناعي لتبسيط أو تعميق أو تحسين المحتوى العلمي
        </p>
      </div>

      {/* Action Selection */}
      {!selectedAction && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {actions.map((action) => (
            <button
              key={action.id}
              onClick={() => setSelectedAction(action.id)}
              className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-emerald-300 hover:shadow-xl transition-all text-right group"
            >
              <div className="text-4xl mb-3">{action.icon}</div>
              <h3 className="font-bold text-gray-900 group-hover:text-emerald-700 transition">
                {action.title}
              </h3>
              <p className="text-xs text-gray-400 mt-2">{action.desc}</p>
            </button>
          ))}
        </div>
      )}

      {/* Form */}
      {selectedAction && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-center gap-3 bg-emerald-50 rounded-xl p-4 border border-emerald-100">
            <span className="text-3xl">
              {actions.find((a) => a.id === selectedAction)?.icon}
            </span>
            <div className="flex-1">
              <span className="font-bold text-emerald-800">
                {actions.find((a) => a.id === selectedAction)?.title}
              </span>
              <p className="text-xs text-emerald-600">
                {actions.find((a) => a.id === selectedAction)?.desc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedAction("");
                setResult("");
              }}
              className="text-emerald-500 hover:text-emerald-700 text-sm font-medium"
            >
              تغيير
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 space-y-5">
            {(selectedAction === "simplify" || selectedAction === "remedial") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  المستوى الدراسي
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition text-gray-900 bg-white"
                >
                  <option value="">اختر المستوى</option>
                  {levels.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {selectedAction === "remedial" ? "المفهوم أو الموضوع" : "النص أو المحتوى"}
                <span className="text-red-400 mr-1">*</span>
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition text-gray-900 resize-none"
                placeholder={
                  selectedAction === "remedial"
                    ? "اكتب المفهوم أو الموضوع الذي يواجه فيه المتعلمون صعوبات..."
                    : "الصق النص العلمي هنا..."
                }
              />
            </div>

            {selectedAction === "remedial" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  سياق إضافي (اختياري)
                </label>
                <textarea
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition text-gray-900 resize-none"
                  placeholder="مثال: الصعوبات الملاحظة، نتائج التقويم..."
                />
              </div>
            )}

            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm border border-red-100">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !content}
              className="w-full gradient-bio text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  جاري المعالجة...
                </>
              ) : (
                <>
                  <span>✨</span>
                  {actions.find((a) => a.id === selectedAction)?.title}
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Result */}
      {result && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden">
          <div className="bg-emerald-50 border-b border-emerald-100 px-6 py-4 flex items-center justify-between">
            <h3 className="font-bold text-emerald-800">النتيجة</h3>
            <button
              onClick={() => navigator.clipboard.writeText(result)}
              className="text-sm bg-white text-emerald-700 px-4 py-2 rounded-lg border border-emerald-200 hover:bg-emerald-50 transition font-medium"
            >
              📋 نسخ
            </button>
          </div>
          <div className="p-6 whitespace-pre-wrap text-gray-800 text-sm leading-relaxed">
            {result.split("\n").map((line, i) => {
              if (line.startsWith("## ")) {
                return (
                  <h2 key={i} className="text-xl font-bold text-emerald-800 mt-4 mb-3">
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
              if (line.startsWith("**") && line.endsWith("**")) {
                return (
                  <p key={i} className="font-bold text-gray-900 mt-3 mb-1">
                    {line.replace(/\*\*/g, "")}
                  </p>
                );
              }
              if (line.startsWith("- ") || line.startsWith("• ")) {
                return (
                  <div key={i} className="flex items-start gap-2 my-1 mr-2">
                    <span className="text-emerald-500">●</span>
                    <span>{line.replace(/^[-•] /, "")}</span>
                  </div>
                );
              }
              if (line.match(/^\d+\./)) {
                return (
                  <p key={i} className="my-1 mr-2">
                    {line}
                  </p>
                );
              }
              if (line.startsWith("---")) {
                return <hr key={i} className="my-4 border-emerald-100" />;
              }
              if (line.startsWith("✓") || line.startsWith("✗")) {
                return (
                  <p key={i} className="my-1">
                    {line}
                  </p>
                );
              }
              if (line.trim() === "") return <div key={i} className="h-2" />;
              return <p key={i} className="my-1">{line}</p>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
