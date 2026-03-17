'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import type { ChildInfo, ParentInfo, Gender } from '@/types/personality';

interface CompatibilityFormProps {
  type: 'parent_match' | 'sibling_match';
  onSubmit: (child: ChildInfo, second: ParentInfo | ChildInfo) => void;
  isLoading?: boolean;
}

export default function CompatibilityForm({ type, onSubmit, isLoading = false }: CompatibilityFormProps) {
  // 첫째 아이
  const [childName, setChildName] = useState('');
  const [childBirthDate, setChildBirthDate] = useState('');
  const [childGender, setChildGender] = useState<Gender | ''>('');

  // 부모 또는 둘째
  const [secondName, setSecondName] = useState('');
  const [secondBirthDate, setSecondBirthDate] = useState('');
  const [secondGender, setSecondGender] = useState<Gender | ''>('');
  const [parentRelation, setParentRelation] = useState<'mom' | 'dad'>('mom');

  const isParent = type === 'parent_match';
  const maxDate = new Date().toISOString().split('T')[0];

  const canSubmit = childName.trim() && childBirthDate && childGender
    && secondName.trim() && secondBirthDate && secondGender;

  const handleSubmit = () => {
    if (!canSubmit || !childGender || !secondGender) return;

    const child: ChildInfo = {
      name: childName.trim(),
      birthDate: childBirthDate,
      gender: childGender,
    };

    if (isParent) {
      const parent: ParentInfo = {
        name: secondName.trim(),
        birthDate: secondBirthDate,
        gender: secondGender,
        relation: parentRelation,
      };
      onSubmit(child, parent);
    } else {
      const child2: ChildInfo = {
        name: secondName.trim(),
        birthDate: secondBirthDate,
        gender: secondGender,
      };
      onSubmit(child, child2);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 아이 정보 */}
      <div>
        <h3 className="text-sm font-semibold text-jaram-primary mb-3">
          {isParent ? '👶 아이 정보' : '👶 첫째 아이'}
        </h3>
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={childName}
            onChange={e => setChildName(e.target.value)}
            placeholder="이름"
            className="w-full px-4 py-3 rounded-xl border border-jaram-border bg-white text-jaram-text placeholder:text-jaram-subtle focus:outline-none focus:border-jaram-primary"
          />
          <input
            type="date"
            value={childBirthDate}
            onChange={e => setChildBirthDate(e.target.value)}
            max={maxDate}
            className="w-full px-4 py-3 rounded-xl border border-jaram-border bg-white text-jaram-text focus:outline-none focus:border-jaram-primary"
          />
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'male' as Gender, label: '👦 남자아이' },
              { value: 'female' as Gender, label: '👧 여자아이' },
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setChildGender(opt.value)}
                className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                  childGender === opt.value
                    ? 'border-jaram-primary bg-jaram-highlight text-jaram-primary'
                    : 'border-jaram-border bg-white text-jaram-muted'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 구분선 */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-jaram-border" />
        <span className="text-lg">{isParent ? '💕' : '👫'}</span>
        <div className="flex-1 h-px bg-jaram-border" />
      </div>

      {/* 부모 또는 둘째 정보 */}
      <div>
        <h3 className="text-sm font-semibold text-jaram-primary mb-3">
          {isParent ? '👨‍👩‍👧 부모 정보' : '👶 둘째 아이'}
        </h3>

        {isParent && (
          <div className="grid grid-cols-2 gap-3 mb-3">
            {[
              { value: 'mom' as const, label: '👩 엄마' },
              { value: 'dad' as const, label: '👨 아빠' },
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setParentRelation(opt.value);
                  setSecondGender(opt.value === 'mom' ? 'female' : 'male');
                }}
                className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                  parentRelation === opt.value
                    ? 'border-jaram-primary bg-jaram-highlight text-jaram-primary'
                    : 'border-jaram-border bg-white text-jaram-muted'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={secondName}
            onChange={e => setSecondName(e.target.value)}
            placeholder="이름"
            className="w-full px-4 py-3 rounded-xl border border-jaram-border bg-white text-jaram-text placeholder:text-jaram-subtle focus:outline-none focus:border-jaram-primary"
          />
          <input
            type="date"
            value={secondBirthDate}
            onChange={e => setSecondBirthDate(e.target.value)}
            max={maxDate}
            className="w-full px-4 py-3 rounded-xl border border-jaram-border bg-white text-jaram-text focus:outline-none focus:border-jaram-primary"
          />

          {!isParent && (
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'male' as Gender, label: '👦 남자아이' },
                { value: 'female' as Gender, label: '👧 여자아이' },
              ].map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSecondGender(opt.value)}
                  className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                    secondGender === opt.value
                      ? 'border-jaram-primary bg-jaram-highlight text-jaram-primary'
                      : 'border-jaram-border bg-white text-jaram-muted'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!canSubmit || isLoading}
        fullWidth
        size="lg"
      >
        {isLoading ? '분석 중...' : `${isParent ? '부모-자녀' : '형제자매'} 궁합 보기 💕`}
      </Button>
    </div>
  );
}
