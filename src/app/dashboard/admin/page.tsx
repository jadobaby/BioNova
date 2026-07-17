"use client";

import { useState, useEffect } from "react";

interface Stats { levels: number; branches: number; domains: number; units: number; lessons: number; }
interface LessonItem { id: string; title: string; code: string; duration: string; sessionsCount: number; targetLearnings: string[] | null; knowledgeResources: string[] | null; }
interface UnitItem { id: string; name: string; code: string; duration: string | null; terminalCompetency: string | null; stageCompetency: string | null; lessons: LessonItem[]; }
interface DomainItem { id: string; name: string; code: string; units: UnitItem[]; }
interface BranchItem { id: string; name: string; code: string; fullName: string; domains: DomainItem[]; }
interface LevelItem { id: string; code: string; name: string; branches: BranchItem[]; }

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [tree, setTree] = useState<LevelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selectedLesson, setSelectedLesson] = useState<LessonItem | null>(null);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const [statsRes, treeRes] = await Promise.all([
        fetch("/api/admin/curriculum?action=stats", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/admin/curriculum", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const statsData = await statsRes.json();
      const treeData = await treeRes.json();
      setStats(statsData.stats || null);
      setTree(treeData.tree || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function handleSeed() {
    if (!confirm("سيتم حذف البيانات الحالية وإعادة تحميل المنهاج الكامل. هل أنت متأكد؟")) return;
    setSeeding(true); setSeedMsg("");
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/admin/seed", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setSeedMsg(data.message || data.error || "تم");
      loadData();
    } catch { setSeedMsg("حدث خطأ"); }
    finally { setSeeding(false); }
  }

  function toggle(key: string) { setExpanded(prev => ({ ...prev, [key]: !prev[key] })); }

  if (loading) return <div className="text-center py-20"><div className="w-12 h-12 gradient-bio rounded-xl flex items-center justify-center text-white text-xl mx-auto mb-3 animate-pulse">B</div><p className="text-gray-400">جاري التحميل...</p></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2"><span>🔧</span> إدارة قاعدة المنهاج</h1>
          <p className="text-gray-500 mt-1">إدارة وتحديث قاعدة المعرفة الشاملة للمنهاج</p>
        </div>
        <button onClick={handleSeed} disabled={seeding} className="bg-red-600 text-white px-5 py-2.5 rounded-xl font-bold shadow hover:bg-red-700 transition disabled:opacity-50 flex items-center gap-2">
          {seeding ? <><svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg> جاري التحميل...</> : <>🔄 تحميل/تحديث المنهاج الكامل</>}
        </button>
      </div>

      {seedMsg && <div className="bg-emerald-50 text-emerald-700 px-4 py-3 rounded-xl text-sm border border-emerald-200">{seedMsg}</div>}

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-5 gap-3">
          {[
            { label: "المستويات", value: stats.levels, icon: "🎓" },
            { label: "الشعب", value: stats.branches, icon: "📂" },
            { label: "المجالات", value: stats.domains, icon: "📖" },
            { label: "الوحدات", value: stats.units, icon: "📑" },
            { label: "الدروس", value: stats.lessons, icon: "📝" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl p-4 border text-center">
              <div className="text-2xl">{s.icon}</div>
              <div className="text-2xl font-black text-gradient-bio">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {stats && stats.lessons === 0 && (
        <div className="bg-yellow-50 rounded-xl p-6 border border-yellow-200 text-center">
          <div className="text-4xl mb-3">⚠️</div>
          <h3 className="font-bold text-yellow-800 mb-2">قاعدة البيانات فارغة</h3>
          <p className="text-yellow-700 text-sm mb-4">اضغط الزر أعلاه لتحميل المنهاج الكامل</p>
        </div>
      )}

      {/* Tree */}
      <div className="bg-white rounded-2xl border p-6">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><span>🌳</span> هيكل المنهاج</h2>
        <div className="space-y-2">
          {tree.map(level => (
            <div key={level.id} className="border rounded-xl overflow-hidden">
              <button onClick={() => toggle(level.id)} className="w-full px-4 py-3 flex items-center justify-between bg-emerald-50 hover:bg-emerald-100 transition">
                <span className="font-bold text-emerald-800 flex items-center gap-2">
                  <span>🎓</span> {level.name} ({level.code})
                  <span className="bg-emerald-200 text-emerald-800 text-xs px-2 py-0.5 rounded-full">{level.branches.length} شعب</span>
                </span>
                <span className={`transition ${expanded[level.id] ? "rotate-180" : ""}`}>▼</span>
              </button>
              {expanded[level.id] && (
                <div className="p-3 space-y-2">
                  {level.branches.map(branch => (
                    <div key={branch.id} className="border rounded-lg overflow-hidden">
                      <button onClick={() => toggle(branch.id)} className="w-full px-3 py-2 flex items-center justify-between bg-blue-50 hover:bg-blue-100 transition text-sm">
                        <span className="font-medium text-blue-800 flex items-center gap-2">
                          <span>📂</span> {branch.fullName}
                          <span className="bg-blue-200 text-blue-800 text-xs px-2 py-0.5 rounded-full">{branch.domains.reduce((s, d) => s + d.units.reduce((su, u) => su + u.lessons.length, 0), 0)} درس</span>
                        </span>
                        <span className={`text-xs transition ${expanded[branch.id] ? "rotate-180" : ""}`}>▼</span>
                      </button>
                      {expanded[branch.id] && (
                        <div className="p-2 space-y-2">
                          {branch.domains.map(domain => (
                            <div key={domain.id} className="border rounded-lg overflow-hidden">
                              <button onClick={() => toggle(domain.id)} className="w-full px-3 py-2 flex items-center justify-between bg-purple-50 hover:bg-purple-100 transition text-sm">
                                <span className="text-purple-800 flex items-center gap-1"><span>📖</span> {domain.name}</span>
                                <span className={`text-xs transition ${expanded[domain.id] ? "rotate-180" : ""}`}>▼</span>
                              </button>
                              {expanded[domain.id] && (
                                <div className="p-2 space-y-1">
                                  {domain.units.map(unit => (
                                    <div key={unit.id} className="border rounded-lg overflow-hidden">
                                      <button onClick={() => toggle(unit.id)} className="w-full px-3 py-2 flex items-center justify-between bg-orange-50 hover:bg-orange-100 transition text-xs">
                                        <span className="text-orange-800 flex items-center gap-1"><span>📑</span> {unit.name} <span className="text-gray-400">({unit.duration})</span></span>
                                        <span className={`transition ${expanded[unit.id] ? "rotate-180" : ""}`}>▼</span>
                                      </button>
                                      {expanded[unit.id] && (
                                        <div className="p-2 space-y-1">
                                          {unit.lessons.map(lesson => (
                                            <button key={lesson.id} onClick={() => setSelectedLesson(lesson)} className="w-full text-right px-3 py-2 bg-white hover:bg-emerald-50 rounded-lg border transition text-sm flex items-center justify-between">
                                              <span className="flex items-center gap-2"><span>📝</span> {lesson.title}</span>
                                              <span className="text-xs text-gray-400">{lesson.duration}</span>
                                            </button>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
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

      {/* Lesson Detail Modal */}
      {selectedLesson && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setSelectedLesson(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="bg-emerald-50 px-6 py-4 flex items-center justify-between border-b border-emerald-100 sticky top-0">
              <h3 className="font-bold text-emerald-800">📝 {selectedLesson.title}</h3>
              <button onClick={() => setSelectedLesson(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 rounded-lg p-3"><strong>المدة:</strong> {selectedLesson.duration}</div>
                <div className="bg-gray-50 rounded-lg p-3"><strong>الحصص:</strong> {selectedLesson.sessionsCount}</div>
              </div>
              {selectedLesson.targetLearnings && (
                <div className="bg-blue-50 rounded-xl p-4">
                  <h4 className="font-bold text-blue-800 mb-2">التعلمات المستهدفة</h4>
                  <ul className="text-sm space-y-1">{(selectedLesson.targetLearnings as string[]).map((t, i) => <li key={i}>● {t}</li>)}</ul>
                </div>
              )}
              {selectedLesson.knowledgeResources && (
                <div className="bg-purple-50 rounded-xl p-4">
                  <h4 className="font-bold text-purple-800 mb-2">الموارد المعرفية</h4>
                  <div className="flex flex-wrap gap-1">{(selectedLesson.knowledgeResources as string[]).map((r, i) => <span key={i} className="text-xs bg-white px-2 py-1 rounded-full border">{r}</span>)}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
