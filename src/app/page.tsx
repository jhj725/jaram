import Link from "next/link";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Header from "@/components/layout/Header";
import { SERVICE_META } from "@/constants/personality";
import type { ServiceType } from "@/types/personality";

const serviceOrder: ServiceType[] = [
  "personality",
  "parent_match",
  "sibling_match",
  "phase",
];

export default function Home() {
  return (
    <>
      <Header />

      <div className="flex flex-col items-center px-4 pb-12">
        {/* Hero Section */}
        <section className="text-center max-w-sm mx-auto pt-10 pb-10">
          <div className="relative mb-6">
            <div className="text-6xl animate-float">
              🌱
            </div>
            <p className="text-xs text-jaram-subtle mt-2 tracking-widest">AI 아이 성격 분석</p>
          </div>

          <h1 className="text-2xl font-bold mb-2 text-jaram-text">
            자람
          </h1>

          <p className="text-sm text-jaram-muted mb-1 leading-relaxed">
            우리 아이는 어떤 유형일까?
          </p>
          <p className="text-sm text-jaram-muted mb-6 leading-relaxed">
            생년월일과 간단한 질문으로 알아보세요
          </p>

          <div className="flex justify-center gap-3 mb-8">
            <Badge variant="pink">🌟 8가지 성격 유형</Badge>
            <Badge variant="accent">💕 궁합 분석</Badge>
          </div>

          <div className="flex justify-center gap-6 text-xs text-jaram-muted">
            <div className="text-center">
              <div className="text-lg font-bold text-jaram-text mb-0.5">8가지</div>
              <div>성격 유형</div>
            </div>
            <div className="w-px bg-jaram-border" />
            <div className="text-center">
              <div className="text-lg font-bold text-jaram-text mb-0.5">4종</div>
              <div>분석 서비스</div>
            </div>
            <div className="w-px bg-jaram-border" />
            <div className="text-center">
              <div className="text-lg font-bold text-jaram-text mb-0.5">1분</div>
              <div>소요시간</div>
            </div>
          </div>
        </section>

        {/* Service Cards */}
        <section className="w-full max-w-sm mx-auto">
          <h2 className="text-xs font-medium text-jaram-subtle text-center mb-4 tracking-wider">
            우리 아이 성격이 궁금하다면
          </h2>

          <div className="flex flex-col gap-3">
            {serviceOrder.map((key) => {
              const meta = SERVICE_META[key];
              return (
                <Link key={key} href={`/service/${key}`}>
                  <Card hover className="p-4 flex items-center gap-4">
                    <div className="text-3xl flex-shrink-0 w-12 h-12 flex items-center justify-center bg-jaram-highlight rounded-xl">
                      {meta.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="text-base font-semibold text-jaram-text">
                          {meta.title}
                        </h3>
                      </div>
                      <p className="text-xs text-jaram-muted leading-relaxed">
                        {meta.description}
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <div className="text-[10px] text-jaram-subtle">
                        시작하기 →
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 후기 섹션 */}
        <section className="w-full max-w-sm mx-auto mt-10">
          <h2 className="text-xs font-medium text-jaram-subtle text-center mb-4 tracking-wider">
            이용자 후기
          </h2>
          <div className="flex flex-col gap-3">
            {[
              {
                text: "우리 아이가 탐험가형이래요! 읽어보니 정말 딱 맞아서 놀랐어요",
                name: "김**",
                service: "아이 성격 유형",
              },
              {
                text: "아빠랑 아이 궁합 보고 남편이랑 같이 웃었어요. 대화법 팁이 유용해요",
                name: "이**",
                service: "부모-자녀 궁합",
              },
              {
                text: "첫째 둘째 궁합 보니까 왜 맨날 싸우는지 이해가 돼요 ㅋㅋ",
                name: "박**",
                service: "형제자매 궁합",
              },
            ].map((review, i) => (
              <Card key={i} className="p-4">
                <p className="text-sm text-jaram-text mb-2 leading-relaxed">
                  &ldquo;{review.text}&rdquo;
                </p>
                <div className="flex items-center justify-between text-xs text-jaram-subtle">
                  <span>{review.name}</span>
                  <Badge variant="muted">{review.service}</Badge>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-12 text-center text-[10px] text-jaram-subtle leading-relaxed px-4">
          <p>
            본 서비스는 AI 기반 성격 유형 분석이며, 의료적 진단이나 발달 평가를 대체하지 않습니다.
          </p>
          <p className="mt-2">© 2026 자람</p>
        </footer>
      </div>
    </>
  );
}
