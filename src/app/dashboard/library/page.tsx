"use client";

import { useState, useEffect, useRef } from "react";

interface LibFile {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  category: string;
  levelCode: string | null;
  branchCode: string | null;
  domainName: string | null;
  unitName: string | null;
  lessonTitle: string | null;
  fileType: string;
  fileName: string;
  fileSize: number | null;
  tags: string[] | null;
  isPublic: boolean | null;
  createdAt: string;
}

interface BuiltInDoc {
  id: string;
  number: number;
  title: string;
  type: string;
  category: string;
  description: string;
  detailedDescription: string;
  source: string;
  page?: string;
  labels?: string[];
  relatedConcepts: string[];
  suggestedQuestions: { q: string; a: string; type: string }[];
}

interface Resources {
  officialCurriculum: { competencies: string[]; learnings: string[]; resources: string[]; duration: string; methodology: string };
  teacherGuide: { pedagogicalApproach: string; sessionPlan: string[]; tips: string[] };
  companionDocument: { objectives: string[]; concepts: string[]; methodology: string[] };
  yearlyProgression: { trimester: number; week: string; hours: string };
  monthlyProgression: { month: string; sessions: { number: number; title: string; duration: string }[] };
}

const categories = [
  { value: "curriculum", label: "المنهاج الرسمي", icon: "📋", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "textbook", label: "الكتاب المدرسي", icon: "📖", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "companion", label: "الوثيقة المرافقة", icon: "📄", color: "bg-purple-50 text-purple-700 border-purple-200" },
  { value: "progression", label: "التدرجات", icon: "📅", color: "bg-orange-50 text-orange-700 border-orange-200" },
  { value: "image", label: "صور ورسومات", icon: "🖼️", color: "bg-pink-50 text-pink-700 border-pink-200" },
  { value: "document", label: "وثائق تعليمية", icon: "📝", color: "bg-cyan-50 text-cyan-700 border-cyan-200" },
  { value: "custom", label: "ملفات شخصية", icon: "📁", color: "bg-gray-50 text-gray-700 border-gray-200" },
];

const typeIcons: Record<string, string> = {
  pdf: "📕", image: "🖼️", doc: "📘", pptx: "📊", photo: "📸",
  diagram: "📐", graph: "📊", table: "📋", text: "📄", microscope: "🔬",
  experiment: "🧪", xray: "🩻", xlsx: "📗",
};

function formatSize(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

export default function LibraryPage() {
  const [activeTab, setActiveTab] = useState<"files" | "builtin" | "curriculum">("files");
  const [files, setFiles] = useState<LibFile[]>([]);
  const [builtinDocs, setBuiltinDocs] = useState<BuiltInDoc[]>([]);
  const [resources, setResources] = useState<Resources | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<BuiltInDoc | null>(null);
  const [viewFile, setViewFile] = useState<LibFile | null>(null);
  const [viewFileData, setViewFileData] = useState<string | null>(null);

  useEffect(() => {
    loadFiles();
    loadBuiltinDocs();
  }, []);

  async function loadFiles() {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await fetch("/api/library/files", { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setFiles(data.files || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function loadBuiltinDocs() {
    try {
      const res = await fetch("/api/library?level=2AS&branch=SE&domain=D1&unit=U1&lesson=L1");
      const data = await res.json();
      setBuiltinDocs(data.documents || []);
      setResources(data.resources || null);
    } catch (e) { console.error(e); }
  }

  async function deleteFile(id: string) {
    if (!confirm("هل أنت متأكد من حذف هذا الملف؟")) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      await fetch(`/api/library/files/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      setFiles(prev => prev.filter(f => f.id !== id));
      if (viewFile?.id === id) { setViewFile(null); setViewFileData(null); }
    } catch (e) { console.error(e); }
  }

  async function openFile(file: LibFile) {
    setViewFile(file);
    setViewFileData(null);
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await fetch(`/api/library/files/${file.id}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.file?.fileData) setViewFileData(data.file.fileData);
    } catch (e) { console.error(e); }
  }

  const filtered = files.filter(f => {
    if (filter !== "all" && f.category !== filter) return false;
    if (search && !f.title.includes(search) && !f.fileName.includes(search)) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2"><span>📚</span> المكتبة الرقمية</h1>
          <p className="text-gray-500 mt-1">ارفع ملفاتك ونظّمها — المنهاج، الكتب، الوثائق، الصور</p>
        </div>
        <button onClick={() => setShowUpload(true)} className="gradient-bio text-white px-5 py-2.5 rounded-xl font-bold shadow-lg hover:shadow-xl transition flex items-center gap-2">
          <span className="text-lg">+</span> رفع ملف جديد
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: "files" as const, label: "ملفاتي", icon: "📁", count: files.length },
          { id: "builtin" as const, label: "وثائق الكتاب المدرسي", icon: "📖", count: builtinDocs.length },
          { id: "curriculum" as const, label: "المنهاج الرسمي", icon: "📋" },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 whitespace-nowrap transition ${activeTab === tab.id ? "gradient-bio text-white shadow" : "bg-white text-gray-600 border hover:bg-gray-50"}`}>
            {tab.icon} {tab.label} {tab.count !== undefined && <span className="bg-white/20 px-1.5 rounded text-xs">{tab.count}</span>}
          </button>
        ))}
      </div>

      {/* =========== TAB: ملفاتي =========== */}
      {activeTab === "files" && (
        <div className="space-y-4">
          {/* Search & Filter */}
          <div className="flex gap-3 flex-wrap">
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 بحث في الملفات..." className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl border focus:border-emerald-500 outline-none text-sm" />
            <select value={filter} onChange={e => setFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border bg-white text-sm">
              <option value="all">جميع الأنواع</option>
              {categories.map(c => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
            </select>
          </div>

          {/* Category Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
            {categories.map(cat => {
              const count = files.filter(f => f.category === cat.value).length;
              return (
                <button key={cat.value} onClick={() => setFilter(filter === cat.value ? "all" : cat.value)} className={`p-3 rounded-xl border text-center transition ${filter === cat.value ? "ring-2 ring-emerald-500 border-emerald-300" : "hover:shadow"} ${cat.color}`}>
                  <div className="text-2xl">{cat.icon}</div>
                  <div className="text-xs font-bold mt-1">{cat.label}</div>
                  <div className="text-lg font-black">{count}</div>
                </button>
              );
            })}
          </div>

          {/* File List */}
          {loading ? (
            <div className="text-center py-16"><div className="w-12 h-12 gradient-bio rounded-xl flex items-center justify-center text-white text-xl mx-auto mb-3 animate-pulse">B</div><p className="text-gray-400">جاري التحميل...</p></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border">
              <div className="text-5xl mb-4">📭</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{files.length === 0 ? "المكتبة فارغة" : "لا توجد نتائج"}</h3>
              <p className="text-gray-400 text-sm mb-4">{files.length === 0 ? "ابدأ برفع ملفاتك — المنهاج، الكتب، الوثائق، الصور..." : "جرب كلمات بحث أخرى"}</p>
              {files.length === 0 && <button onClick={() => setShowUpload(true)} className="gradient-bio text-white px-6 py-2.5 rounded-xl font-bold shadow">+ رفع أول ملف</button>}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(file => {
                const cat = categories.find(c => c.value === file.category);
                return (
                  <div key={file.id} className="bg-white rounded-2xl p-4 border hover:border-emerald-200 hover:shadow-lg transition group relative">
                    <button onClick={() => deleteFile(file.id)} className="absolute top-3 left-3 text-gray-300 hover:text-red-500 transition opacity-0 group-hover:opacity-100 text-lg" title="حذف">🗑️</button>
                    <div className="flex items-start gap-3 cursor-pointer" onClick={() => openFile(file)}>
                      <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-2xl shrink-0">
                        {typeIcons[file.fileType] || "📄"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-gray-900 truncate group-hover:text-emerald-700 transition text-sm">{file.title}</h3>
                        {file.description && <p className="text-xs text-gray-500 truncate mt-0.5">{file.description}</p>}
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${cat?.color || "bg-gray-50"}`}>{cat?.icon} {cat?.label}</span>
                          {file.levelCode && <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100">{file.levelCode}</span>}
                        </div>
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                          <span>{file.fileName}</span>
                          <span>{formatSize(file.fileSize)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =========== TAB: وثائق الكتاب =========== */}
      {activeTab === "builtin" && (
        <div className="space-y-4">
          <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
            <h3 className="font-bold text-emerald-800">📖 وثائق الكتاب المدرسي — المنعكس العضلي</h3>
            <p className="text-sm text-emerald-600">السنة الثانية ثانوي - علوم تجريبية</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {builtinDocs.map(doc => (
              <div key={doc.id} onClick={() => setSelectedDoc(doc)} className="bg-white rounded-2xl p-5 border hover:border-emerald-200 hover:shadow-lg transition cursor-pointer group">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition">
                    {typeIcons[doc.type] || "📄"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full font-bold">وثيقة {doc.number}</span>
                    <h3 className="font-bold text-gray-900 mt-1 group-hover:text-emerald-700">{doc.title}</h3>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{doc.description}</p>
                    <div className="flex gap-2 mt-2 text-xs text-gray-400">
                      <span>{doc.source} {doc.page}</span>
                      <span className="text-emerald-500 font-medium">{doc.suggestedQuestions.length} أسئلة مقترحة</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========== TAB: المنهاج =========== */}
      {activeTab === "curriculum" && resources && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><span>🎯</span> الكفاءات الرسمية</h3>
            <ul className="space-y-2">{resources.officialCurriculum.competencies.map((c, i) => <li key={i} className="bg-emerald-50 p-3 rounded-xl text-sm flex items-start gap-2"><span className="text-emerald-500">●</span>{c}</li>)}</ul>
          </div>
          <div className="bg-white rounded-2xl border p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><span>📝</span> التعلمات المستهدفة</h3>
            <ul className="space-y-1">{resources.officialCurriculum.learnings.map((l, i) => <li key={i} className="text-sm flex gap-2"><span className="text-blue-500">→</span>{l}</li>)}</ul>
          </div>
          <div className="bg-white rounded-2xl border p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><span>📦</span> الموارد</h3>
            <div className="flex flex-wrap gap-2">{resources.officialCurriculum.resources.map((r, i) => <span key={i} className="text-sm bg-purple-50 text-purple-700 px-3 py-1.5 rounded-full border border-purple-200">{r}</span>)}</div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border p-6">
              <h3 className="font-bold mb-3 flex items-center gap-2"><span>📅</span> التدرج السنوي</h3>
              <p className="text-sm">الفصل: {resources.yearlyProgression.trimester} | الأسبوع: {resources.yearlyProgression.week} | {resources.yearlyProgression.hours}</p>
            </div>
            <div className="bg-white rounded-2xl border p-6">
              <h3 className="font-bold mb-3 flex items-center gap-2"><span>📘</span> دليل الأستاذ</h3>
              <p className="text-sm text-gray-600">{resources.teacherGuide.pedagogicalApproach.slice(0, 120)}...</p>
            </div>
          </div>
        </div>
      )}

      {/* =========== UPLOAD MODAL =========== */}
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onUploaded={() => { loadFiles(); setShowUpload(false); }} />}

      {/* =========== BUILTIN DOC MODAL =========== */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setSelectedDoc(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="bg-emerald-50 px-6 py-4 flex items-center justify-between shrink-0 border-b border-emerald-100">
              <div><h3 className="font-bold text-emerald-800">الوثيقة {selectedDoc.number}: {selectedDoc.title}</h3><p className="text-xs text-emerald-600">{selectedDoc.source} {selectedDoc.page}</p></div>
              <button onClick={() => setSelectedDoc(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            <div className="overflow-y-auto p-6 space-y-5">
              <div className="bg-blue-50 rounded-xl p-4"><h4 className="font-bold text-blue-800 mb-2">📄 الوصف التفصيلي</h4><p className="text-sm whitespace-pre-line">{selectedDoc.detailedDescription}</p></div>
              {selectedDoc.labels && <div><h4 className="font-bold mb-2">🏷️ البيانات</h4><div className="flex flex-wrap gap-2">{selectedDoc.labels.map((l, i) => <span key={i} className="text-xs bg-gray-100 px-3 py-1.5 rounded-full">{l}</span>)}</div></div>}
              <div><h4 className="font-bold mb-3">📝 الأسئلة والأجوبة</h4><div className="space-y-3">{selectedDoc.suggestedQuestions.map((qa, i) => (
                <div key={i} className="bg-gray-50 rounded-xl p-4">
                  <div className="flex gap-2 mb-2"><span className="bg-emerald-500 text-white px-2 py-0.5 rounded text-sm font-bold">س{i + 1}</span><span className="font-medium text-sm">{qa.q}</span></div>
                  <div className="bg-green-50 rounded-lg p-3 flex gap-2"><span className="bg-green-500 text-white px-2 py-0.5 rounded text-sm font-bold">ج</span><span className="text-green-800 text-sm">{qa.a}</span></div>
                </div>
              ))}</div></div>
            </div>
          </div>
        </div>
      )}

      {/* =========== FILE VIEWER MODAL =========== */}
      {viewFile && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => { setViewFile(null); setViewFileData(null); }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="bg-emerald-50 px-6 py-4 flex items-center justify-between shrink-0 border-b border-emerald-100">
              <div><h3 className="font-bold text-emerald-800">{viewFile.title}</h3><p className="text-xs text-emerald-600">{viewFile.fileName} - {formatSize(viewFile.fileSize)}</p></div>
              <div className="flex items-center gap-2">
                {viewFileData && (
                  <a href={viewFileData} download={viewFile.fileName} className="text-sm bg-white text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-200 hover:bg-emerald-50 transition font-medium">⬇️ تحميل</a>
                )}
                <button onClick={() => { setViewFile(null); setViewFileData(null); }} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
              </div>
            </div>
            <div className="overflow-y-auto p-6 flex-1">
              {!viewFileData ? (
                <div className="text-center py-12"><div className="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto" /><p className="text-gray-400 mt-3">جاري تحميل الملف...</p></div>
              ) : viewFile.fileType === "image" ? (
                <div className="text-center"><img src={viewFileData} alt={viewFile.title} className="max-w-full max-h-[60vh] mx-auto rounded-xl shadow-lg" /></div>
              ) : viewFile.fileType === "pdf" ? (
                <iframe src={viewFileData} className="w-full h-[70vh] rounded-xl border" title={viewFile.title} />
              ) : (
                <div className="bg-gray-50 rounded-xl p-6 text-center">
                  <div className="text-6xl mb-4">{typeIcons[viewFile.fileType] || "📄"}</div>
                  <h3 className="text-lg font-bold mb-2">{viewFile.title}</h3>
                  {viewFile.description && <p className="text-gray-500 mb-4">{viewFile.description}</p>}
                  <a href={viewFileData} download={viewFile.fileName} className="gradient-bio text-white px-6 py-3 rounded-xl font-bold shadow inline-block">⬇️ تحميل الملف</a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =========== مكوّن الرفع ===========
function UploadModal({ onClose, onUploaded }: { onClose: () => void; onUploaded: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    title: "", description: "", category: "custom",
    levelCode: "", branchCode: "", lessonTitle: "",
    isPublic: false
  });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  function handleFile(f: File) {
    if (f.size > 10 * 1024 * 1024) { setError("الحد الأقصى 10 ميغابايت"); return; }
    setFile(f);
    if (!form.title) setForm(prev => ({ ...prev, title: f.name.replace(/\.[^.]+$/, "") }));
    setError("");
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  }

  async function handleUpload() {
    if (!file || !form.title || !form.category) { setError("اختر ملفًا وأدخل العنوان"); return; }
    setUploading(true); setError("");

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        const ext = file.name.split(".").pop()?.toLowerCase() || "";
        const fileType = ["jpg", "jpeg", "png", "gif", "svg", "webp"].includes(ext) ? "image" : ext === "pdf" ? "pdf" : ["doc", "docx"].includes(ext) ? "doc" : ["ppt", "pptx"].includes(ext) ? "pptx" : ["xls", "xlsx"].includes(ext) ? "xlsx" : "doc";

        const token = localStorage.getItem("token");
        const res = await fetch("/api/library/files", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            ...form,
            fileType,
            fileName: file.name,
            fileSize: file.size,
            fileData: base64,
            levelCode: form.levelCode || null,
            branchCode: form.branchCode || null,
            lessonTitle: form.lessonTitle || null,
          }),
        });

        if (res.ok) {
          onUploaded();
        } else {
          const data = await res.json();
          setError(data.error || "حدث خطأ");
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setError("حدث خطأ أثناء الرفع");
      setUploading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="bg-emerald-50 px-6 py-4 flex items-center justify-between border-b border-emerald-100">
          <h3 className="font-bold text-emerald-800 text-lg flex items-center gap-2"><span>📤</span> رفع ملف جديد</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
        </div>

        <div className="p-6 space-y-4">
          {/* Drop Zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition ${dragOver ? "border-emerald-500 bg-emerald-50" : file ? "border-emerald-300 bg-emerald-50/50" : "border-gray-300 hover:border-emerald-400"}`}
          >
            <input ref={fileRef} type="file" className="hidden" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.svg,.webp" onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
            {file ? (
              <div>
                <div className="text-4xl mb-2">✅</div>
                <p className="font-bold text-emerald-700">{file.name}</p>
                <p className="text-sm text-gray-400">{formatSize(file.size)}</p>
                <p className="text-xs text-emerald-500 mt-2">اضغط لتغيير الملف</p>
              </div>
            ) : (
              <div>
                <div className="text-4xl mb-2">📤</div>
                <p className="font-bold text-gray-700">اسحب الملف هنا أو اضغط للاختيار</p>
                <p className="text-xs text-gray-400 mt-1">PDF, Word, PowerPoint, Excel, صور — حتى 10 ميغابايت</p>
              </div>
            )}
          </div>

          {/* Form */}
          <div>
            <label className="block text-sm font-medium mb-1">عنوان الملف <span className="text-red-400">*</span></label>
            <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border text-sm" placeholder="مثال: المنهاج الرسمي للسنة الثانية" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">وصف (اختياري)</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} className="w-full px-4 py-2.5 rounded-xl border text-sm resize-none" placeholder="وصف مختصر للملف..." />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">التصنيف <span className="text-red-400">*</span></label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm">
                {categories.map(c => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">المستوى</label>
              <select value={form.levelCode} onChange={e => setForm(f => ({ ...f, levelCode: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm">
                <option value="">اختياري</option>
                <option value="1AS">السنة الأولى</option>
                <option value="2AS">السنة الثانية</option>
                <option value="3AS">السنة الثالثة</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">الدرس المرتبط (اختياري)</label>
            <input type="text" value={form.lessonTitle} onChange={e => setForm(f => ({ ...f, lessonTitle: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border text-sm" placeholder="مثال: المنعكس العضلي" />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isPublic} onChange={e => setForm(f => ({ ...f, isPublic: e.target.checked }))} className="w-4 h-4 text-emerald-500 rounded" />
            <span className="text-sm">مشاركة مع باقي الأساتذة</span>
          </label>

          {error && <div className="bg-red-50 text-red-600 px-4 py-2.5 rounded-xl text-sm border border-red-100">{error}</div>}

          <button onClick={handleUpload} disabled={uploading || !file} className="w-full gradient-bio text-white py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition disabled:opacity-50 flex items-center justify-center gap-2">
            {uploading ? <><svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg> جاري الرفع...</> : <>📤 رفع الملف</>}
          </button>
        </div>
      </div>
    </div>
  );
}
