"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  level: string | null;
}

const navItems = [
  { href: "/dashboard", label: "لوحة التحكم", icon: "🏠" },
  { href: "/dashboard/create-lesson", label: "مذكرة جديدة", icon: "📝" },
  { href: "/dashboard/library", label: "المكتبة الرقمية", icon: "📚" },
  { href: "/dashboard/generate", label: "إنشاء وثيقة", icon: "✨" },
  { href: "/dashboard/assistant", label: "المساعد الذكي", icon: "🤖" },
  { href: "/dashboard/documents", label: "وثائقي", icon: "📁" },
  { href: "/dashboard/tools", label: "الأدوات", icon: "🔧" },
  { href: "/dashboard/ai", label: "الذكاء الاصطناعي", icon: "🧠" },
  { href: "/dashboard/stats", label: "الإحصائيات", icon: "📈" },
  { href: "/dashboard/settings", label: "الإعدادات", icon: "⚙️" },
  { href: "/dashboard/admin", label: "إدارة المنهاج", icon: "🔧" },
];

const roleLabels: Record<string, string> = {
  teacher: "أستاذ",
  trainee: "أستاذ متربص",
  trainer: "أستاذ مكوّن",
  inspector: "مفتش",
};

export default function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (!token || !userData) {
      router.push("/login");
      return;
    }
    try {
      setUser(JSON.parse(userData));
    } catch {
      router.push("/login");
    }
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  }

  if (!user) {
    return (
      <div className="min-h-screen gradient-bio-light flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 gradient-bio rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 animate-pulse shadow-lg">
            B
          </div>
          <p className="text-gray-500">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 right-0 z-50 w-72 bg-white border-l border-gray-100 shadow-xl lg:shadow-none transform transition-transform duration-300 lg:transform-none ${
          sidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 gradient-bio rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                B
              </div>
              <div>
                <h1 className="text-xl font-black text-gradient-bio">BioNova</h1>
                <p className="text-xs text-gray-400">منصة الأستاذ الذكية</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${
                    isActive
                      ? "gradient-bio text-white shadow-lg"
                      : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-700"
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* User info */}
          <div className="p-4 border-t border-gray-100">
            <div className="bg-emerald-50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 gradient-bio rounded-full flex items-center justify-center text-white font-bold shadow">
                  {user.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-sm truncate">{user.name}</p>
                  <p className="text-xs text-emerald-600">{roleLabels[user.role] || user.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-center text-sm text-red-500 hover:text-red-600 hover:bg-red-50 py-2 rounded-lg transition font-medium"
              >
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 px-4 lg:px-8 py-4 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-gray-500 hover:text-gray-700 p-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400 hidden sm:block">
              مرحبًا، <span className="text-emerald-600 font-medium">{user.name}</span>
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
