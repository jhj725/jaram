import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://jaram.vercel.app"),
  title: "자람 | AI 아이 성격 유형 분석",
  description:
    "우리 아이는 어떤 유형일까? 생년월일과 간단한 질문으로 알아보는 아이 성격 유형, 부모-자녀 궁합, 형제자매 궁합.",
  keywords: [
    "아이 성격", "성격 유형", "육아", "부모 궁합", "형제 궁합",
    "양육 가이드", "아이 성격 테스트", "육아 팁",
  ],
  openGraph: {
    title: "자람 | AI 아이 성격 유형 분석",
    description: "우리 아이는 어떤 유형일까? 맞춤 양육 가이드를 받아보세요.",
    type: "website",
    locale: "ko_KR",
    siteName: "자람",
    url: "https://jaram.vercel.app",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased bg-jaram-bg text-jaram-text">
        <main className="min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
