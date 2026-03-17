'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import Header from '@/components/layout/Header';
import ChildInfoForm from '@/components/personality/ChildInfoForm';
import CompatibilityForm from '@/components/personality/CompatibilityForm';
import { SERVICE_META } from '@/constants/personality';
import type { ServiceType, ChildInfo, ParentInfo, PersonalityAnswer } from '@/types/personality';

export default function ServicePage() {
  const params = useParams();
  const router = useRouter();
  const serviceType = params.type as ServiceType;
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const meta = SERVICE_META[serviceType];

  if (!meta) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-jaram-muted">존재하지 않는 서비스입니다.</p>
      </div>
    );
  }

  const handlePersonalitySubmit = async (child: ChildInfo, answers: PersonalityAnswer[]) => {
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/analyze/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceType, child, answers }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '분석 중 오류가 발생했습니다.');

      router.push(`/service/result/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다.');
      setIsLoading(false);
    }
  };

  const handleCompatibilitySubmit = async (child: ChildInfo, second: ParentInfo | ChildInfo) => {
    setIsLoading(true);
    setError('');

    try {
      const body: Record<string, unknown> = { serviceType, child };
      if (serviceType === 'parent_match') {
        body.parent = second;
      } else {
        body.child2 = second;
      }

      const res = await fetch('/api/analyze/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '분석 중 오류가 발생했습니다.');

      router.push(`/service/result/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다.');
      setIsLoading(false);
    }
  };

  const isCompatibility = serviceType === 'parent_match' || serviceType === 'sibling_match';

  return (
    <>
      <Header />
      <div className="max-w-sm mx-auto px-4 py-8">
        {/* 서비스 헤더 */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">{meta.emoji}</div>
          <h1 className="text-xl font-bold text-jaram-text mb-1">{meta.title}</h1>
          <p className="text-sm text-jaram-muted">{meta.subtitle}</p>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* 입력 폼 */}
        {isCompatibility ? (
          <CompatibilityForm
            type={serviceType as 'parent_match' | 'sibling_match'}
            onSubmit={handleCompatibilitySubmit}
            isLoading={isLoading}
          />
        ) : (
          <ChildInfoForm
            onSubmit={handlePersonalitySubmit}
            isLoading={isLoading}
            showQuestions={serviceType === 'personality' || serviceType === 'phase'}
          />
        )}
      </div>
    </>
  );
}
