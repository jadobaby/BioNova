"use client";

import { useEffect, useState } from "react";

interface Stats {
  totalDocuments: number;
  totalConversations: number;
  documentsByType: { type: string; count: number }[];
  documentsByLevel: { level: string; count: number }[];
  recentDocuments: number;
}

const docTypeLabels: Record<string, { label: string; icon: string; color: string }> = {
  lesson_plan: { label: "مذكرة تعليمية", icon: "📝", color: "bg-blue-500" },
  activity: { label: "نشاط تعليمي", icon: "🔬", color: "bg-purple-500" },
  exam: { label: "فرض / اختبار", icon: "📋", color: "bg-orange-500" },
  evaluation_grid: { label: "شبكة تقويم", icon: "📊", color: "bg-green-500" },
  scientific_text: { label: "نص علمي", icon: "📖", color: "bg-cyan-500" },
  situation: { label: "وضعية تعلمية", icon: "🎯", color: "bg-pink-500" },
};

const levelLabels: Record<string, string> = {
  "1AS_JTC": "1 ث - ج.م علوم",
  "1AS_JTL": "1 ث - ج.م آداب",
  "2AS_SE": "2 ث - علوم تجريبية",
  "2AS_M": "2 ث - رياضيات",
  "2AS_TM": "2 ث - تقني رياضي",
  "2AS_GE": "2 ث - تسيير",
  "2AS_LP": "2 ث - آداب",
  "3AS_SE": "3 ث - علوم تجريبية",
  "3AS_M": "3 ث - رياضيات",
  "3AS_TM": "3 ث - تقني رياضي",
  "3AS_GE": "3 ث - تسيير",
  "3AS_LP": "3 ث - آداب",
};

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch("/api/user/stats", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.stats) {
          setStats(data.stats);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-12 h-12 gradient-bio rounded-xl flex items-center justify-center text-white text-xl animate-pulse">
          B
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400">لا توجد بيانات</p>
      </div>
    );
  }

  const maxTypeCount = Math.max(...stats.documentsByType.map((d) => d.count), 1);
  const maxLevelCount = Math.max(...stats.documentsByLevel.map((d) => d.count), 1);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
          <span>📈</span> الإحصائيات
        </h1>
        <p className="text-gray-500 mt-1">نظرة عامة على نشاطك في المنصة</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="text-4xl font-black text-gradient-bio">{stats.totalDocuments}</div>
          <div className="text-sm text-gray-500 mt-1">إجمالي الوثائق</div>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="text-4xl font-black text-gradient-bio">{stats.totalConversations}</div>
          <div className="text-sm text-gray-500 mt-1">المحادثات</div>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="text-4xl font-black text-gradient-bio">{stats.recentDocuments}</div>
          <div className="text-sm text-gray-500 mt-1">آخر 7 أيام</div>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="text-4xl font-black text-gradient-bio">{stats.documentsByType.length}</div>
          <div className="text-sm text-gray-500 mt-1">أنواع الوثائق</div>
        </div>
      </div>

      {/* Documents by Type */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
          <span>📊</span> الوثائق حسب النوع
        </h2>

        {stats.documentsByType.length === 0 ? (
          <p className="text-gray-400 text-center py-8">لم تنشئ أي وثائق بعد</p>
        ) : (
          <div className="space-y-4">
            {stats.documentsByType.map((item) => {
              const info = docTypeLabels[item.type] || { label: item.type, icon: "📄", color: "bg-gray-500" };
              const percentage = (item.count / maxTypeCount) * 100;

              return (
                <div key={item.type}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{info.icon}</span>
                      <span className="font-medium text-gray-700 text-sm">{info.label}</span>
                    </div>
                    <span className="font-bold text-gray-900">{item.count}</span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${info.color} rounded-full transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Documents by Level */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
          <span>🎓</span> الوثائق حسب المستوى
        </h2>

        {stats.documentsByLevel.length === 0 ? (
          <p className="text-gray-400 text-center py-8">لم تنشئ أي وثائق بعد</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stats.documentsByLevel.map((item) => {
              const percentage = (item.count / maxLevelCount) * 100;
              const label = levelLabels[item.level] || item.level;

              return (
                <div key={item.level} className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-700 text-sm">{label}</span>
                    <span className="font-bold text-emerald-600">{item.count}</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full gradient-bio rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-6">
        <h2 className="text-lg font-bold text-emerald-800 mb-4 flex items-center gap-2">
          <span>💡</span> نصائح لزيادة إنتاجيتك
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-4 border border-emerald-100">
            <p className="text-sm text-gray-600">
              استخدم <strong>متصفح المنهاج</strong> للوصول السريع للدروس وإنشاء المذكرات
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-emerald-100">
            <p className="text-sm text-gray-600">
              جرب <strong>المساعد الذكي</strong> للحصول على إجابات فورية لأسئلتك التربوية
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-emerald-100">
            <p className="text-sm text-gray-600">
              احفظ وثائقك في <strong>مكتبة الوثائق</strong> لتنظيم عملك والرجوع إليها لاحقًا
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
