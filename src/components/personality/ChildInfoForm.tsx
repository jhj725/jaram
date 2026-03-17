'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { PERSONALITY_QUESTIONS } from '@/constants/personality';
import type { ChildInfo, Gender, PersonalityAnswer } from '@/types/personality';

interface ChildInfoFormProps {
  onSubmit: (child: ChildInfo, answers: PersonalityAnswer[]) => void;
  isLoading?: boolean;
  showQuestions?: boolean;
}

export default function ChildInfoForm({ onSubmit, isLoading = false, showQuestions = true }: ChildInfoFormProps) {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B'>>({});
  const [step, setStep] = useState<'info' | 'questions'>('info');

  const canProceedToQuestions = name.trim() && birthDate && gender;
  const allQuestionsAnswered = PERSONALITY_QUESTIONS.every(q => answers[q.id]);

  const handleSubmit = () => {
    if (!canProceedToQuestions || !gender) return;

    const child: ChildInfo = {
      name: name.trim(),
      birthDate,
      gender,
    };

    const personalityAnswers: PersonalityAnswer[] = PERSONALITY_QUESTIONS.map(q => ({
      questionId: q.id,
      value: answers[q.id] || 'A',
    }));

    onSubmit(child, personalityAnswers);
  };

  if (step === 'info' || !showQuestions) {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium text-jaram-text mb-1.5">
            아이 이름
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="예: 서연"
            className="w-full px-4 py-3 rounded-xl border border-jaram-border bg-white text-jaram-text placeholder:text-jaram-subtle focus:outline-none focus:border-jaram-primary transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-jaram-text mb-1.5">
            생년월일
          </label>
          <input
            type="date"
            value={birthDate}
            onChange={e => setBirthDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className="w-full px-4 py-3 rounded-xl border border-jaram-border bg-white text-jaram-text focus:outline-none focus:border-jaram-primary transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-jaram-text mb-1.5">
            성별
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'male' as Gender, label: '👦 남자아이' },
              { value: 'female' as Gender, label: '👧 여자아이' },
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setGender(opt.value)}
                className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                  gender === opt.value
                    ? 'border-jaram-primary bg-jaram-highlight text-jaram-primary'
                    : 'border-jaram-border bg-white text-jaram-muted hover:border-jaram-primary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {showQuestions ? (
          <Button
            onClick={() => setStep('questions')}
            disabled={!canProceedToQuestions}
            fullWidth
            size="lg"
            className="mt-2"
          >
            다음 →
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={!canProceedToQuestions || isLoading}
            fullWidth
            size="lg"
            className="mt-2"
          >
            {isLoading ? '분석 중...' : '분석하기'}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-jaram-muted text-center">
        <span className="font-semibold text-jaram-text">{name}</span>에 대해 알려주세요
      </p>

      {PERSONALITY_QUESTIONS.map((q, index) => (
        <Card key={q.id} className="p-4">
          <p className="text-sm font-medium text-jaram-text mb-3">
            <span className="text-jaram-primary mr-1">Q{index + 1}.</span>
            {q.question}
          </p>
          <div className="flex flex-col gap-2">
            {[
              { value: 'A' as const, label: q.optionA },
              { value: 'B' as const, label: q.optionB },
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAnswers(prev => ({ ...prev, [q.id]: opt.value }))}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all ${
                  answers[q.id] === opt.value
                    ? 'border-jaram-primary bg-jaram-highlight text-jaram-text'
                    : 'border-jaram-border bg-white text-jaram-muted hover:border-jaram-primary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </Card>
      ))}

      <div className="flex gap-3 mt-2">
        <Button
          variant="outline"
          onClick={() => setStep('info')}
          className="flex-1"
        >
          ← 이전
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!allQuestionsAnswered || isLoading}
          className="flex-[2]"
          size="lg"
        >
          {isLoading ? '분석 중...' : '분석하기 🌟'}
        </Button>
      </div>
    </div>
  );
}
