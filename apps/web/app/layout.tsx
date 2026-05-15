import "../src/index.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "SmartStudy AI — AI-Powered Learning Platform",
    template: "%s | SmartStudy AI",
  },
  description: "Master any subject with AI-generated quizzes, smart flashcards, personalized study plans, and an intelligent tutor. Upload your notes and let AI supercharge your learning.",
  keywords: ["AI learning", "study planner", "quiz generator", "flashcards", "AI tutor", "smart study"],
  authors: [{ name: "SmartStudy AI" }],
  openGraph: {
    title: "SmartStudy AI — AI-Powered Learning Platform",
    description: "Master any subject with AI-generated quizzes, smart flashcards, and personalized study plans.",
    type: "website",
    locale: "en_US",
    siteName: "SmartStudy AI",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
