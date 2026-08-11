"use client";

import { useState, useEffect, useRef } from "react";
import { sanitizeHtmlContent } from "@/lib/sanitize";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
}

const suggestedQuestions = [
  "كيف أطبق المسعى العلمي في درس التركيب الضوئي؟",
  "ما هي مراحل إعداد مذكرة تعليمية؟",
  "كيف أقوّم كفاءة الاستدلال العلمي؟",
  "ما الفرق بين التقويم التكويني والتحصيلي؟",
  "كيف أصمم وضعية إدماجية؟",
  "ما هي معايير تقويم الكفاءات؟",
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadConversations() {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch("/api/conversations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.conversations) {
        setConversations(data.conversations);
      }
    } catch (err) {
      console.error("Load conversations error:", err);
    }
  }

  async function loadConversation(id: string) {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`/api/conversations/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.conversation) {
        setMessages(data.conversation.messages as Message[]);
        setConversationId(id);
        setShowHistory(false);
      }
    } catch (err) {
      console.error("Load conversation error:", err);
    }
  }

  async function sendMessage(content: string) {
    if (!content.trim() || loading) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    const userMessage: Message = { role: "user", content };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: content,
          conversationId,
          stream: true,
        }),
      });

      // البث عبر SSE
      if (res.headers.get("content-type")?.includes("text/event-stream")) {
        if (!res.body) throw new Error("No stream body");

        // إضافة رسالة مساعد فارغة تبدأ بالامتلاء تدريجيًا
        setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let assistantFull = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split("\n\n");
          buffer = events.pop() || "";

          for (const eventBlock of events) {
            const eventLine = eventBlock.split("\n").find((l) => l.startsWith("event:"));
            const dataLine = eventBlock.split("\n").find((l) => l.startsWith("data:"));
            if (!dataLine) continue;
            const eventName = eventLine?.slice(7).trim() || "";
            const data = dataLine.slice(5).trim();

            if (eventName === "chunk") {
              const delta = JSON.parse(data) as string;
              assistantFull += delta;
              setMessages((prev) => {
                const next = [...prev];
                const last = next[next.length - 1];
                if (last && last.role === "assistant") {
                  next[next.length - 1] = { ...last, content: assistantFull };
                }
                return next;
              });
            } else if (eventName === "done") {
              const info = JSON.parse(data) as { conversationId: string };
              if (info.conversationId) {
                setConversationId(info.conversationId);
                loadConversations();
              }
            }
          }
        }

        // إن لم يصل أي محتوى (لا مزود AI) — رسالة بديلة
        if (!assistantFull.trim()) {
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (last && last.role === "assistant") {
              next[next.length - 1] = { ...last, content: "عذرًا، لم يصل رد من المساعد. تأكد من إعداد مفتاح الذكاء الاصطناعي." };
            }
            return next;
          });
        }
      } else {
        // الوضع العادي (JSON)
        const data = await res.json();
        if (data.message) {
          setMessages((prev) => [...prev, { role: "assistant", content: data.message }]);
          if (data.conversationId) {
            setConversationId(data.conversationId);
            loadConversations();
          }
        }
      }
    } catch (err) {
      console.error("Send message error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "عذرًا، حدث خطأ. يرجى المحاولة مرة أخرى." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function startNewChat() {
    setMessages([]);
    setConversationId(null);
    setShowHistory(false);
  }

  async function deleteConversation(id: string) {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      await fetch(`/api/conversations/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (conversationId === id) {
        startNewChat();
      }
    } catch (err) {
      console.error("Delete conversation error:", err);
    }
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            <span>🤖</span> المساعد الذكي
          </h1>
          <p className="text-gray-500 text-sm mt-1">اسأل BioNova أي سؤال تربوي أو علمي</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="text-sm bg-white text-gray-600 px-4 py-2 rounded-xl border border-gray-200 hover:border-emerald-200 transition font-medium flex items-center gap-2"
          >
            <span>📜</span> المحادثات السابقة
          </button>
          <button
            onClick={startNewChat}
            className="text-sm gradient-bio text-white px-4 py-2 rounded-xl shadow hover:shadow-lg transition font-medium flex items-center gap-2"
          >
            <span>+</span> محادثة جديدة
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-4 min-h-0">
        {/* Conversations History */}
        {showHistory && (
          <div className="w-72 bg-white rounded-2xl border border-gray-100 p-4 overflow-y-auto shrink-0">
            <h3 className="font-bold text-gray-900 mb-3 text-sm">المحادثات السابقة</h3>
            {conversations.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-8">لا توجد محادثات</p>
            ) : (
              <div className="space-y-2">
                {conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className={`p-3 rounded-xl cursor-pointer transition group ${
                      conversationId === conv.id
                        ? "bg-emerald-50 border border-emerald-200"
                        : "hover:bg-gray-50 border border-transparent"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0" onClick={() => loadConversation(conv.id)}>
                        <p className="text-sm font-medium text-gray-900 truncate">{conv.title}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(conv.updatedAt).toLocaleDateString("ar-DZ")}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteConversation(conv.id)}
                        className="text-gray-300 hover:text-red-500 transition opacity-0 group-hover:opacity-100"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Chat Area */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 flex flex-col min-h-0 overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 gradient-bio rounded-3xl flex items-center justify-center text-white text-4xl mb-6 shadow-xl">
                  🤖
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">مرحبًا! أنا BioNova</h2>
                <p className="text-gray-500 mb-6 max-w-md">
                  مساعدك التربوي الذكي. اسألني عن أي موضوع يتعلق بتدريس علوم الطبيعة والحياة.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-2xl">
                  {suggestedQuestions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(q)}
                      className="text-sm text-right bg-emerald-50 text-emerald-700 px-4 py-3 rounded-xl hover:bg-emerald-100 transition border border-emerald-100"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === "user" ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        msg.role === "user"
                          ? "bg-emerald-600 text-white rounded-tr-sm"
                          : "bg-gray-100 text-gray-800 rounded-tl-sm"
                      }`}
                    >
                      {msg.role === "assistant" ? (
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {msg.content.split("\n").map((line, j) => {
                            if (line.startsWith("**") && line.endsWith("**")) {
                              return (
                                <p key={j} className="font-bold mt-2 mb-1">
                                  {line.replace(/\*\*/g, "")}
                                </p>
                              );
                            }
                            if (line.startsWith("- ")) {
                              return (
                                <div key={j} className="flex items-start gap-2 my-0.5">
                                  <span className="text-emerald-500 mt-1">●</span>
                                  <span
                                    dangerouslySetInnerHTML={{
                                      __html: sanitizeHtmlContent(
                                        line
                                          .replace(/^- /, "")
                                          .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                                      ),
                                    }}
                                  />
                                </div>
                              );
                            }
                            if (line.match(/^\d+\./)) {
                              return (
                                <p key={j} className="my-0.5 font-medium">
                                  {line.replace(/\*\*(.*?)\*\*/g, "")}
                                </p>
                              );
                            }
                            if (line.trim() === "") return <div key={j} className="h-2" />;
                            return (
                              <p
                                key={j}
                                className="my-0.5"
                                dangerouslySetInnerHTML={{
                                  __html: sanitizeHtmlContent(
                                    line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                                  ),
                                }}
                              />
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-sm">{msg.content}</p>
                      )}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-end">
                    <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-3">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" />
                        <div
                          className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"
                          style={{ animationDelay: "0.1s" }}
                        />
                        <div
                          className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-gray-100 p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="اكتب سؤالك هنا..."
                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition text-gray-900"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="gradient-bio text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center gap-2"
              >
                <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
