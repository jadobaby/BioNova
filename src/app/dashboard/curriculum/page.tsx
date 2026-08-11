"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface Level {
  code: string;
  name: string;
}

interface Branch {
  code: string;
  name: string;
  fullName: string;
}

interface Domain {
  code: string;
  name: string;
}

interface Unit {
  code: string;
  name: string;
  duration: string | null;
  terminalCompetency: string | null;
  stageCompetency: string | null;
}

interface Lesson {
  code: string;
  title: string;
  duration: string | null;
  sessionsCount: number | null;
}

/** دالة جلب عامة مع معالجة الأخطاء */
async function fetchCurriculum<T>(params: URLSearchParams): Promise<T[]> {
  const query = params.toString();
  const res = await fetch(`/api/curriculum${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("فشل تحميل بيانات المنهاج");
  const data = await res.json();
  return data.levels || data.branches || data.domains || data.units || data.lessons || [];
}

export default function CurriculumPage() {
  const [levels, setLevels] = useState<Level[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(false);

  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [loadingDomains, setLoadingDomains] = useState(false);

  const [expandedDomain, setExpandedDomain] = useState<Domain | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loadingUnits, setLoadingUnits] = useState(false);

  const [expandedUnit, setExpandedUnit] = useState<Unit | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loadingLessons, setLoadingLessons] = useState(false);

  // تحميل المستويات عند فتح الصفحة
  useEffect(() => {
    fetchCurriculum<Level>(new URLSearchParams())
      .then(setLevels)
      .catch(() => setError("تعذر تحميل المنهاج من قاعدة البيانات"))
      .finally(() => setLoading(false));
  }, []);

  // تحميل الشعب عند اختيار المستوى
  useEffect(() => {
    if (!selectedLevel) return;
    let cancelled = false;
    fetchCurriculum<Branch>(new URLSearchParams({ level: selectedLevel.code }))
      .then((data) => {
        if (!cancelled) setBranches(data);
      })
      .catch(() => {
        if (!cancelled) setError("تعذر تحميل الشعب");
      })
      .finally(() => {
        if (!cancelled) setLoadingBranches(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedLevel]);

  // تحميل المجالات عند اختيار الشعبة
  useEffect(() => {
    if (!selectedLevel || !selectedBranch) return;
    let cancelled = false;
    fetchCurriculum<Domain>(
      new URLSearchParams({ level: selectedLevel.code, branch: selectedBranch.code })
    )
      .then((data) => {
        if (!cancelled) setDomains(data);
      })
      .catch(() => {
        if (!cancelled) setError("تعذر تحميل المجالات");
      })
      .finally(() => {
        if (!cancelled) setLoadingDomains(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedLevel, selectedBranch]);

  // تحميل الوحدات عند فتح مجال
  useEffect(() => {
    if (!selectedLevel || !selectedBranch || !expandedDomain) return;
    let cancelled = false;
    fetchCurriculum<Unit>(
      new URLSearchParams({
        level: selectedLevel.code,
        branch: selectedBranch.code,
        domain: expandedDomain.code,
      })
    )
      .then((data) => {
        if (!cancelled) setUnits(data);
      })
      .catch(() => {
        if (!cancelled) setError("تعذر تحميل الوحدات");
      })
      .finally(() => {
        if (!cancelled) setLoadingUnits(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedLevel, selectedBranch, expandedDomain]);

  // تحميل الدروس عند فتح وحدة
  const loadLessons = useCallback(
    (unit: Unit) => {
      if (!selectedLevel || !selectedBranch || !expandedDomain) return;
      setLoadingLessons(true);
      setExpandedUnit(unit); // تعيين الوحدة قبل الجلب ليتزامن العرض
      fetchCurriculum<Lesson>(
        new URLSearchParams({
          level: selectedLevel.code,
          branch: selectedBranch.code,
          domain: expandedDomain.code,
          unit: unit.code,
        })
      )
        .then(setLessons)
        .catch(() => setError("تعذر تحميل الدروس"))
        .finally(() => setLoadingLessons(false));
    },
    [selectedLevel, selectedBranch, expandedDomain]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
          <span>📚</span> متصفح المنهاج
        </h1>
        <p className="text-gray-500 mt-1">استعرض محتوى منهاج علوم الطبيعة والحياة حسب المستوى والشعبة</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Level Selection */}
      {!selectedLevel && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {loading && (
            <div className="col-span-full text-center py-12 text-gray-400">جاري تحميل المستويات...</div>
          )}
          {levels.map((level) => (
            <button
              key={level.code}
              onClick={() => {
                setSelectedBranch(null);
                setExpandedDomain(null);
                setExpandedUnit(null);
                setBranches([]);
                setLoadingBranches(true);
                setSelectedLevel(level);
              }}
              className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-emerald-300 hover:shadow-xl transition-all text-right group"
            >
              <div className="w-16 h-16 gradient-bio rounded-2xl flex items-center justify-center text-white text-2xl font-black mb-4 shadow-lg group-hover:scale-110 transition-transform">
                {level.code}
              </div>
              <h3 className="font-bold text-gray-900 group-hover:text-emerald-700 transition text-lg">
                {level.name}
              </h3>
              <p className="text-sm text-gray-400 mt-2">اضغط للاستعراض</p>
            </button>
          ))}
        </div>
      )}

      {/* Branch Selection */}
      {selectedLevel && !selectedBranch && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => setSelectedLevel(null)}
              className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
            >
              <span>→</span> الرجوع
            </button>
            <h2 className="text-xl font-bold text-gray-900">{selectedLevel.name}</h2>
          </div>

          {loadingBranches && <div className="text-center py-8 text-gray-400">جاري التحميل...</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {branches.map((branch) => (
              <button
                key={branch.code}
                onClick={() => {
                  setExpandedDomain(null);
                  setExpandedUnit(null);
                  setDomains([]);
                  setLoadingDomains(true);
                  setSelectedBranch(branch);
                }}
                className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-emerald-300 hover:shadow-xl transition-all text-right group"
              >
                <div className="text-3xl mb-3">🎓</div>
                <h3 className="font-bold text-gray-900 group-hover:text-emerald-700 transition">
                  {branch.fullName || branch.name}
                </h3>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Domains & Units */}
      {selectedLevel && selectedBranch && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => setSelectedBranch(null)}
              className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
            >
              <span>→</span> الرجوع
            </button>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{selectedBranch.fullName || selectedBranch.name}</h2>
              <p className="text-sm text-gray-400">{selectedLevel.name}</p>
            </div>
          </div>

          {loadingDomains && <div className="text-center py-8 text-gray-400">جاري التحميل...</div>}
          <div className="space-y-4">
            {domains.map((domain) => (
              <div key={domain.code} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <button
                  onClick={() => {
                    if (expandedDomain?.code === domain.code) {
                      setExpandedDomain(null);
                      setExpandedUnit(null);
                    } else {
                      setExpandedUnit(null);
                      setUnits([]);
                      setLoadingUnits(true);
                      setExpandedDomain(domain);
                    }
                  }}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-emerald-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📖</span>
                    <span className="font-bold text-gray-900">{domain.name}</span>
                  </div>
                  <span className={`text-emerald-500 transition-transform ${expandedDomain?.code === domain.code ? "rotate-180" : ""}`}>
                    ▼
                  </span>
                </button>

                {expandedDomain?.code === domain.code && (
                  <div className="px-6 pb-4 space-y-3">
                    {loadingUnits && <div className="text-center py-4 text-gray-400 text-sm">جاري التحميل...</div>}
                    {units.map((unit) => (
                      <div key={unit.code} className="bg-gray-50 rounded-xl overflow-hidden">
                        <button
                          onClick={() => loadLessons(unit)}
                          className="w-full px-4 py-3 flex items-center justify-between hover:bg-emerald-50 transition"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-lg">📝</span>
                            <span className="font-medium text-gray-800 text-sm">{unit.name}</span>
                            {unit.duration && (
                              <span className="text-xs text-gray-400 bg-white rounded-full px-2 py-0.5 border border-gray-100">
                                {unit.duration}
                              </span>
                            )}
                          </div>
                          <span className={`text-gray-400 text-sm transition-transform ${expandedUnit?.code === unit.code ? "rotate-180" : ""}`}>
                            ▼
                          </span>
                        </button>

                        {expandedUnit?.code === unit.code && (
                          <div className="px-4 pb-4">
                            {unit.terminalCompetency && (
                              <p className="text-xs text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2 mb-2">
                                <strong>الكفاءة الختامية:</strong> {unit.terminalCompetency}
                              </p>
                            )}
                            {loadingLessons && <div className="text-center py-4 text-gray-400 text-sm">جاري التحميل...</div>}
                            <div className="space-y-2">
                              {lessons.map((lesson) => (
                                <div key={lesson.code} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-gray-100">
                                  <div>
                                    <span className="text-sm text-gray-600">{lesson.title}</span>
                                    {lesson.duration && (
                                      <span className="text-xs text-gray-400 mr-2">({lesson.duration})</span>
                                    )}
                                  </div>
                                  <Link
                                    href={`/dashboard/generate?type=lesson_plan&level=${selectedLevel.code}&topic=${encodeURIComponent(lesson.title)}&unit=${encodeURIComponent(unit.name)}`}
                                    className="text-xs text-emerald-600 hover:text-emerald-700 font-medium px-2 py-1 rounded-lg hover:bg-emerald-50 transition"
                                  >
                                    إنشاء مذكرة
                                  </Link>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
