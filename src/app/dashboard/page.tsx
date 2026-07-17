"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Document {
  id: string;
  title: string;
  type: string;
  level: string;
  createdAt: string;
  isFavorite?: boolean;
}

interface Stats {
  totalDocuments: number;
  totalConversations: number;
  recentDocuments: number;
}

const docTypeLabels: Record<string, { label: string; icon: string; color: string }> = {
  lesson_plan: { label: "مذكرة تعليمية", icon: "📝", color: "bg-blue-50 text-blue-700 border-blue-200" },
  activity: { label: "نشاط تعليمي", icon: "🔬", color: "bg-purple-50 text-purple-700 border-purple-200" },
  exam: { label: "فرض / اختبار", icon: "📋", color: "bg-orange-50 text-orange-700 border-orange-200" },
  evaluation_grid: { label: "شبكة تقويم", icon: "📊", color: "bg-green-50 text-green-700 border-green-200" },
  scientific_text: { label: "نص علمي", icon: "📖", color: "bg-cyan-50 text-cyan-700 border-cyan-200" },
  situation: { label: "وضعية تعلمية", icon: "🎯", color: "bg-pink-50 text-pink-700 border-pink-200" },
};

const quickActions = [
  { type: "lesson_plan", label: "مذكرة تعليمية", icon: "📝", desc: "إنشاء مذكرة درس كاملة" },
  { type: "activity", label: "نشاط تعليمي", icon: "🔬", desc: "تصميم نشاط بالمسعى العلمي" },
  { type: "exam", label: "فرض / اختبار", icon: "📋", desc: "إعداد فرض أو اختبار" },
  { type: "evaluation_grid", label: "شبكة تقويم", icon: "📊", desc: "إنشاء شبكة تقويم" },
  { type: "scientific_text", label: "نص علمي", icon: "📖", desc: "إعداد نص علمي مع أسئلة" },
  { type: "situation", label: "وضعية تعلمية", icon: "🎯", desc: "تصميم وضعية إدماجية" },
];

export default function DashboardPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const u = JSON.parse(userData);
      setUserName(u.name);
    }

    const token = localStorage.getItem("token");
    if (token) {
      // Load documents
      fetch("/api/documents", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.documents) {
            setDocuments(data.documents.slice(0, 5));
          }
        })
        .catch(console.error);

      // Load stats
      fetch("/api/user/stats", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.stats) {
            setStats(data.stats);
          }
        })
        .catch(console.error);
    }
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="gradient-bio rounded-2xl p-6 lg:p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3" />
        <div className="relative">
          <h1 className="text-2xl lg:text-3xl font-black mb-2">
            مرحبًا، {userName} 👋
          </h1>
          <p className="text-emerald-100 text-lg">
            ماذا تريد أن تُحضّر اليوم؟ BioNova جاهزة لمساعدتك
          </p>
          <div className="flex flex-wrap gap-3 mt-4">
            <Link
              href="/dashboard/create-lesson"
              className="inline-flex items-center gap-2 bg-white text-emerald-700 px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all hover:scale-105"
            >
              <span>📝</span>
              إنشاء مذكرة تعليمية
            </Link>
            <Link
              href="/dashboard/generate"
              className="inline-flex items-center gap-2 bg-white/20 text-white px-6 py-3 rounded-xl font-bold border border-white/30 hover:bg-white/30 transition-all"
            >
              <span>✨</span>
              إنشاء وثيقة أخرى
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-3xl font-black text-gradient-bio">{stats?.totalDocuments || 0}</div>
          <div className="text-sm text-gray-500 mt-1">إجمالي الوثائق</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-3xl font-black text-gradient-bio">{stats?.recentDocuments || 0}</div>
          <div className="text-sm text-gray-500 mt-1">هذا الأسبوع</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-3xl font-black text-gradient-bio">{stats?.totalConversations || 0}</div>
          <div className="text-sm text-gray-500 mt-1">المحادثات</div>
        </div>
        <Link href="/dashboard/stats" className="bg-emerald-50 rounded-2xl p-5 border border-emerald-100 hover:shadow-lg transition group">
          <div className="text-2xl mb-1">📈</div>
          <div className="text-sm text-emerald-700 font-bold group-hover:text-emerald-800">
            عرض الإحصائيات
          </div>
        </Link>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">إنشاء سريع</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.type}
              href={`/dashboard/generate?type=${action.type}`}
              className="bg-white rounded-2xl p-5 border border-gray-100 hover:border-emerald-200 hover:shadow-lg transition-all group cursor-pointer"
            >
              <div className="text-3xl mb-3">{action.icon}</div>
              <h3 className="font-bold text-gray-900 group-hover:text-emerald-700 transition text-sm">
                {action.label}
              </h3>
              <p className="text-xs text-gray-400 mt-1">{action.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/dashboard/curriculum"
          className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-5 border border-blue-200 hover:shadow-lg transition group"
        >
          <div className="text-2xl mb-2">📚</div>
          <h3 className="font-bold text-blue-800 group-hover:text-blue-900">متصفح المنهاج</h3>
          <p className="text-xs text-blue-600 mt-1">استعرض الوحدات والدروس حسب المستوى</p>
        </Link>
        <Link
          href="/dashboard/assistant"
          className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-5 border border-purple-200 hover:shadow-lg transition group"
        >
          <div className="text-2xl mb-2">🤖</div>
          <h3 className="font-bold text-purple-800 group-hover:text-purple-900">المساعد الذكي</h3>
          <p className="text-xs text-purple-600 mt-1">اسأل أي سؤال تربوي أو علمي</p>
        </Link>
        <Link
          href="/dashboard/tools"
          className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-5 border border-orange-200 hover:shadow-lg transition group"
        >
          <div className="text-2xl mb-2">🔧</div>
          <h3 className="font-bold text-orange-800 group-hover:text-orange-900">الأدوات</h3>
          <p className="text-xs text-orange-600 mt-1">جميع أدوات إنشاء الوثائق</p>
        </Link>
      </div>

      {/* Recent Documents */}
      {documents.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">آخر الوثائق</h2>
            <Link
              href="/dashboard/documents"
              className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
            >
              عرض الكل ←
            </Link>
          </div>
          <div className="space-y-3">
            {documents.map((doc) => {
              const info = docTypeLabels[doc.type] || { label: doc.type, icon: "📄", color: "bg-gray-50 text-gray-700 border-gray-200" };
              return (
                <Link
                  key={doc.id}
                  href="/dashboard/documents"
                  className="bg-white rounded-xl p-4 border border-gray-100 hover:border-emerald-200 transition flex items-center gap-4 group"
                >
                  <div className="text-2xl">{info.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate text-sm group-hover:text-emerald-700 transition flex items-center gap-2">
                      {doc.isFavorite && <span className="text-yellow-500 text-xs">⭐</span>}
                      {doc.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${info.color}`}>
                        {info.label}
                      </span>
                      <span className="text-xs text-gray-400">{doc.level}</span>
                      <span className="text-xs text-gray-300">
                        {new Date(doc.createdAt).toLocaleDateString("ar-DZ")}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
        <h3 className="font-bold text-emerald-800 mb-3 flex items-center gap-2">
          <span>💡</span> نصيحة اليوم
        </h3>
        <p className="text-emerald-700 text-sm leading-relaxed">
          استخدم <strong>متصفح المنهاج</strong> للوصول السريع لدروس كل وحدة تعليمية. يمكنك إنشاء مذكرة مباشرة من أي درس بنقرة واحدة!
        </p>
      </div>
    </div>
  );
}
