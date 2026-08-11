"use client";

import { useEffect, useState } from "react";
import { sanitizeHtmlContent } from "@/lib/sanitize";

interface Document {
  id: string;
  title: string;
  type: string;
  level: string;
  unit: string | null;
  content: string;
  isFavorite: boolean;
  createdAt: string;
}

const docTypeLabels: Record<string, { label: string; icon: string; color: string }> = {
  lesson_plan: { label: "مذكرة تعليمية", icon: "📝", color: "bg-blue-50 text-blue-700 border-blue-200" },
  activity: { label: "نشاط تعليمي", icon: "🔬", color: "bg-purple-50 text-purple-700 border-purple-200" },
  exam: { label: "فرض / اختبار", icon: "📋", color: "bg-orange-50 text-orange-700 border-orange-200" },
  evaluation_grid: { label: "شبكة تقويم", icon: "📊", color: "bg-green-50 text-green-700 border-green-200" },
  scientific_text: { label: "نص علمي", icon: "📖", color: "bg-cyan-50 text-cyan-700 border-cyan-200" },
  situation: { label: "وضعية تعلمية", icon: "🎯", color: "bg-pink-50 text-pink-700 border-pink-200" },
};

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editContent, setEditContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadDocuments();
  }, []);

  async function loadDocuments() {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch("/api/documents", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setDocuments(data.documents || []);
    } catch (err) {
      console.error("Load documents error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function toggleFavorite(doc: Document, e: React.MouseEvent) {
    e.stopPropagation();
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`/api/documents/${doc.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isFavorite: !doc.isFavorite }),
      });

      if (res.ok) {
        setDocuments((prev) =>
          prev.map((d) => (d.id === doc.id ? { ...d, isFavorite: !d.isFavorite } : d))
        );
      }
    } catch (err) {
      console.error("Toggle favorite error:", err);
    }
  }

  async function deleteDocument(doc: Document, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("هل أنت متأكد من حذف هذه الوثيقة؟")) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`/api/documents/${doc.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
        if (selectedDoc?.id === doc.id) {
          setSelectedDoc(null);
        }
      }
    } catch (err) {
      console.error("Delete document error:", err);
    }
  }

  async function saveEdit() {
    if (!selectedDoc) return;
    
    const token = localStorage.getItem("token");
    if (!token) return;

    setSaving(true);

    try {
      const res = await fetch(`/api/documents/${selectedDoc.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: editContent }),
      });

      if (res.ok) {
        const data = await res.json();
        setSelectedDoc(data.document);
        setDocuments((prev) =>
          prev.map((d) => (d.id === selectedDoc.id ? data.document : d))
        );
        setEditMode(false);
      }
    } catch (err) {
      console.error("Save edit error:", err);
    } finally {
      setSaving(false);
    }
  }

  function openDocument(doc: Document) {
    setSelectedDoc(doc);
    setEditContent(doc.content);
    setEditMode(false);
  }

  const filtered = documents
    .filter((d) => {
      if (filter === "favorites") return d.isFavorite;
      if (filter !== "all") return d.type === filter;
      return true;
    })
    .filter((d) => {
      if (!searchQuery) return true;
      return (
        d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });

  const favoriteCount = documents.filter((d) => d.isFavorite).length;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            <span>📁</span> وثائقي
          </h1>
          <p className="text-gray-500 mt-1">جميع الوثائق التربوية التي أنشأتها</p>
        </div>

        {/* Search */}
        <div className="w-full md:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="🔍 بحث في الوثائق..."
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition text-gray-900 text-sm"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
            filter === "all"
              ? "gradient-bio text-white shadow"
              : "bg-white text-gray-600 border border-gray-200 hover:border-emerald-200"
          }`}
        >
          الكل ({documents.length})
        </button>
        {favoriteCount > 0 && (
          <button
            onClick={() => setFilter("favorites")}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-1 ${
              filter === "favorites"
                ? "gradient-bio text-white shadow"
                : "bg-white text-gray-600 border border-gray-200 hover:border-emerald-200"
            }`}
          >
            <span>⭐</span> المفضلة ({favoriteCount})
          </button>
        )}
        {Object.entries(docTypeLabels).map(([key, info]) => {
          const count = documents.filter((d) => d.type === key).length;
          if (count === 0) return null;
          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-1 ${
                filter === key
                  ? "gradient-bio text-white shadow"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-emerald-200"
              }`}
            >
              <span>{info.icon}</span> {info.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Documents List */}
      {loading ? (
        <div className="text-center py-20">
          <div className="w-12 h-12 gradient-bio rounded-xl flex items-center justify-center text-white text-xl mx-auto mb-3 animate-pulse">
            B
          </div>
          <p className="text-gray-400">جاري التحميل...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <div className="text-5xl mb-4">📭</div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            {searchQuery ? "لا توجد نتائج" : "لا توجد وثائق بعد"}
          </h3>
          <p className="text-gray-400 text-sm">
            {searchQuery ? "جرب كلمات بحث أخرى" : "ابدأ بإنشاء أول وثيقة تربوية ذكية"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((doc) => {
            const info = docTypeLabels[doc.type] || { label: doc.type, icon: "📄", color: "bg-gray-50 text-gray-700 border-gray-200" };
            return (
              <div
                key={doc.id}
                onClick={() => openDocument(doc)}
                className="bg-white rounded-2xl p-5 border border-gray-100 hover:border-emerald-200 hover:shadow-lg transition-all cursor-pointer group relative"
              >
                {/* Favorite & Delete buttons */}
                <div className="absolute top-4 left-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={(e) => toggleFavorite(doc, e)}
                    className={`p-1.5 rounded-lg transition ${
                      doc.isFavorite ? "text-yellow-500" : "text-gray-300 hover:text-yellow-500"
                    }`}
                  >
                    {doc.isFavorite ? "⭐" : "☆"}
                  </button>
                  <button
                    onClick={(e) => deleteDocument(doc, e)}
                    className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 transition"
                  >
                    🗑️
                  </button>
                </div>

                <div className="flex items-start gap-3">
                  <div className="text-3xl">{info.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 group-hover:text-emerald-700 transition truncate flex items-center gap-2">
                      {doc.isFavorite && <span className="text-yellow-500 text-sm">⭐</span>}
                      {doc.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className={`text-xs px-2.5 py-1 rounded-full border ${info.color}`}>
                        {info.label}
                      </span>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-gray-50 text-gray-600 border border-gray-200">
                        {doc.level}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(doc.createdAt).toLocaleDateString("ar-DZ", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Document Viewer Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="bg-emerald-50 border-b border-emerald-100 px-6 py-4 flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-emerald-800 flex items-center gap-2">
                  {selectedDoc.isFavorite && <span className="text-yellow-500">⭐</span>}
                  {selectedDoc.title}
                </h3>
                <p className="text-xs text-emerald-600 mt-1">
                  {docTypeLabels[selectedDoc.type]?.label} • {selectedDoc.level}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {editMode ? (
                  <>
                    <button
                      onClick={() => setEditMode(false)}
                      className="text-sm bg-white text-gray-600 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition font-medium"
                    >
                      إلغاء
                    </button>
                    <button
                      onClick={saveEdit}
                      disabled={saving}
                      className="text-sm gradient-bio text-white px-3 py-1.5 rounded-lg shadow hover:shadow-lg transition font-medium disabled:opacity-50"
                    >
                      {saving ? "جاري الحفظ..." : "💾 حفظ"}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => navigator.clipboard.writeText(selectedDoc.content)}
                      className="text-sm bg-white text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-200 hover:bg-emerald-50 transition font-medium"
                    >
                      📋 نسخ
                    </button>
                    <button
                      onClick={() => {
                        setEditMode(true);
                        setEditContent(selectedDoc.content);
                      }}
                      className="text-sm bg-white text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-200 hover:bg-emerald-50 transition font-medium"
                    >
                      ✏️ تعديل
                    </button>
                  </>
                )}
                <button
                  onClick={() => setSelectedDoc(null)}
                  className="text-gray-400 hover:text-gray-600 text-2xl leading-none mr-2"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-6 lg:p-8 flex-1">
              {editMode ? (
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full h-full min-h-[400px] px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition text-gray-900 resize-none text-sm leading-relaxed"
                  dir="rtl"
                />
              ) : (
                <div className="whitespace-pre-wrap leading-relaxed text-gray-800 text-sm">
                  {selectedDoc.content.split("\n").map((line, i) => {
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
                    if (line.startsWith("- ")) {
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
                    if (line.trim() === "") return <div key={i} className="h-2" />;
                    return (
                      <p key={i} className="my-1" dangerouslySetInnerHTML={{ __html: sanitizeHtmlContent(line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")) }} />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
