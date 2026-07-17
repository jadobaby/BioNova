import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "BioNova — منصة الأستاذ الذكية لعلوم الطبيعة والحياة",
  description:
    "منصة تعليمية ذكية تعتمد على الذكاء الاصطناعي لمساعدة أساتذة علوم الطبيعة والحياة في التعليم الثانوي بالجزائر",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="antialiased"
        style={{ fontFamily: "'Noto Kufi Arabic', sans-serif" }}
      >
        {children}
      </body>
    </html>
  );
}
