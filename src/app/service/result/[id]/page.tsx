'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { PERSONALITY_TYPES, PRICE } from '@/constants/personality';
import { SECTION_CATCHPHRASES } from '@/lib/personality/template';
import KakaoShare from '@/components/KakaoShare';
import type { AnalysisResult, InterpretSection, PersonalityType } from '@/types/personality';

export default function ResultPage() {
  const params = useParams();
  const id = params.id as string;

  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [sections, setSections] = useState<InterpretSection[]>([]);
  const [openSections, setOpenSections] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResult();
  }, [id]);

  const fetchResult = async () => {
    try {
      const res = await fetch(`/api/analyze/result?id=${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);

      if (data.sections && data.sections.length > 0) {
        setSections(data.sections);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '결과를 불러올 수 없습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!result) return;

    try {
      const { loadTossPayments } = await import('@tosspayments/tosspayments-sdk');
      const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY;
      if (!clientKey) throw new Error('결제 설정 오류');

      const toss = await loadTossPayments(clientKey);
      const payment = toss.payment({ customerKey: `guest_${id}` });

      const orderId = `jaram-${id}-${Date.now()}`;

      await payment.requestPayment({
        method: 'CARD',
        amount: { currency: 'KRW', value: PRICE },
        orderId,
        orderName: '자람 AI 맞춤 양육 가이드',
        successUrl: `${window.location.origin}/service/result/${id}?paymentKey={paymentKey}&orderId=${orderId}&amount=${PRICE}`,
        failUrl: `${window.location.origin}/service/result/${id}?error=payment_failed`,
      });
    } catch (err) {
      if (err instanceof Error && err.message.includes('cancel')) return;
      setError('결제를 시작할 수 없습니다.');
    }
  };

  // 결제 완료 후 리다이렉트 처리
  useEffect(() => {
    const url = new URL(window.location.href);
    const paymentKey = url.searchParams.get('paymentKey');
    const orderId = url.searchParams.get('orderId');
    const amount = url.searchParams.get('amount');

    if (paymentKey && orderId && amount) {
      confirmPayment(paymentKey, orderId, amount);
      // URL 정리
      window.history.replaceState({}, '', `/service/result/${id}`);
    }
  }, [id]);

  const confirmPayment = async (paymentKey: string, orderId: string, amount: string) => {
    try {
      const res = await fetch('/api/payment/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentKey, orderId, amount: Number(amount), resultId: id }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // 결제 성공 → AI 해석 요청
      await requestInterpretation();
    } catch (err) {
      setError(err instanceof Error ? err.message : '결제 확인 중 오류가 발생했습니다.');
    }
  };

  const requestInterpretation = async () => {
    setIsInterpreting(true);
    try {
      const res = await fetch('/api/analyze/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSections(data.sections);
      setResult(prev => prev ? { ...prev, is_paid: true } : prev);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI 분석 중 오류가 발생했습니다.');
    } finally {
      setIsInterpreting(false);
    }
  };

  const toggleSection = (index: number) => {
    if (!result?.is_paid && sections.length === 0) return;
    setOpenSections(prev => {
      const next = new Set(prev);
      next.has(index) ? next.delete(index) : next.add(index);
      return next;
    });
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="text-4xl animate-float">🌱</div>
          <p className="text-jaram-muted">결과를 불러오는 중...</p>
        </div>
      </>
    );
  }

  if (error && !result) {
    return (
      <>
        <Header />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-red-500">{error}</p>
        </div>
      </>
    );
  }

  if (!result) return null;

  const typeInfo = result.personality_type
    ? PERSONALITY_TYPES[result.personality_type as PersonalityType]
    : null;
  const templateSummary = result.template_summary;
  const isPaid = result.is_paid && sections.length > 0;
  const catchphrases = result.personality_type
    ? SECTION_CATCHPHRASES[result.personality_type as PersonalityType]
    : [];

  return (
    <>
      <Header />
      <div className="max-w-sm mx-auto px-4 py-8 pb-32">
        {/* 유형 카드 */}
        {typeInfo && templateSummary && (
          <Card className="p-6 text-center mb-6">
            <div className="text-5xl mb-3">{typeInfo.emoji}</div>
            <h2 className="text-xl font-bold text-jaram-text mb-1">
              {templateSummary.typeName}
            </h2>
            <p className="text-sm text-jaram-primary font-medium mb-3">
              {templateSummary.catchphrase}
            </p>
            <div className="flex justify-center gap-2 mb-4">
              {templateSummary.keywords?.map((kw: string, i: number) => (
                <Badge key={i} variant="pink">{kw}</Badge>
              ))}
            </div>
            <p className="text-sm text-jaram-muted leading-relaxed">
              {templateSummary.shortDesc}
            </p>
            <div className="flex justify-center gap-4 mt-4 text-xs text-jaram-subtle">
              <span>행운색: {templateSummary.luckyColor}</span>
              <span>행운 아이템: {templateSummary.luckyItem}</span>
            </div>
          </Card>
        )}

        {/* 특성 차트 */}
        {result.type_result?.traits && (
          <Card className="p-4 mb-6">
            <h3 className="text-sm font-semibold text-jaram-text mb-3 text-center">성격 특성</h3>
            <div className="flex flex-col gap-2">
              {[
                { key: 'curiosity', label: '호기심', emoji: '🔍' },
                { key: 'empathy', label: '공감력', emoji: '💕' },
                { key: 'activity', label: '활동성', emoji: '⚡' },
                { key: 'creativity', label: '창의성', emoji: '🎨' },
                { key: 'logic', label: '논리력', emoji: '🧩' },
                { key: 'sociability', label: '사회성', emoji: '🤝' },
              ].map(trait => {
                const value = result.type_result!.traits[trait.key as keyof typeof result.type_result.traits];
                return (
                  <div key={trait.key} className="flex items-center gap-2">
                    <span className="text-xs w-16 text-jaram-muted">{trait.emoji} {trait.label}</span>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-jaram-primary transition-all duration-500"
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* 공유 버튼 (결제 완료 후) */}
        {isPaid && templateSummary && (
          <div className="mb-6">
            <KakaoShare
              title={`우리 아이는 ${templateSummary.typeName}!`}
              description={templateSummary.catchphrase}
              url={typeof window !== 'undefined' ? window.location.href : ''}
            />
          </div>
        )}

        {/* 에러 */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* AI 해석 진행 중 */}
        {isInterpreting && (
          <Card className="p-6 text-center mb-6">
            <div className="text-3xl mb-3 animate-float">✨</div>
            <p className="text-sm text-jaram-text font-medium">AI가 맞춤 가이드를 작성하고 있어요</p>
            <p className="text-xs text-jaram-muted mt-1">약 10~20초 소요됩니다</p>
          </Card>
        )}

        {/* 아코디언 섹션 */}
        <div className="flex flex-col gap-2">
          {(isPaid ? sections : Array.from({ length: 10 })).map((section, index) => {
            const isOpen = openSections.has(index);
            const s = section as InterpretSection | undefined;

            return (
              <Card key={index} className="overflow-hidden">
                <button
                  onClick={() => isPaid && toggleSection(index)}
                  className={`w-full text-left p-4 flex items-center gap-3 ${isPaid ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <span className="text-lg flex-shrink-0">
                    {isPaid && s ? s.icon : '🔒'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-jaram-text truncate">
                      {isPaid && s ? s.title : (catchphrases[index] || '상세 분석 내용')}
                    </p>
                    {isPaid && s && (
                      <p className="text-xs text-jaram-primary truncate">{s.catchphrase}</p>
                    )}
                    {!isPaid && (
                      <p className="text-xs text-jaram-subtle">결제 후 확인할 수 있어요</p>
                    )}
                  </div>
                  {isPaid && (
                    <span className="text-jaram-subtle text-xs flex-shrink-0">
                      {isOpen ? '▲' : '▼'}
                    </span>
                  )}
                </button>

                {isPaid && isOpen && s && (
                  <div className="px-4 pb-4 border-t border-jaram-border">
                    <p className="text-sm text-jaram-text leading-relaxed pt-3 whitespace-pre-line">
                      {s.content}
                    </p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {/* 하단 고정 CTA */}
      {!isPaid && !isInterpreting && (
        <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-jaram-border p-4">
          <div className="max-w-sm mx-auto">
            <Button onClick={handlePayment} fullWidth size="lg">
              맞춤 양육 가이드 받기 — {PRICE.toLocaleString()}원
            </Button>
            <p className="text-center text-[10px] text-jaram-subtle mt-2">
              AI가 우리 아이만을 위한 상세 가이드를 작성해드려요
            </p>
          </div>
        </div>
      )}
    </>
  );
}
