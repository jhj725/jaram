// ===========================================
// 성격 유형 분류 엔진 (룰 기반, LLM 비용 0원)
// 질문 답변 + 생년월일 기반 특성 점수 → 8유형 분류
// ===========================================

import type { PersonalityType, PersonalityAnswer, ChildInfo, TypeResult, Gender } from '@/types/personality';
import { PERSONALITY_QUESTIONS } from '@/constants/personality';

/** 특성 점수 초기값 */
function initTraits() {
  return {
    curiosity: 0,
    empathy: 0,
    activity: 0,
    creativity: 0,
    logic: 0,
    sociability: 0,
  };
}

/** 생년월일 기반 기본 특성 시드 (재현 가능한 해시) */
function seedFromBirthDate(birthDate: string, gender: Gender): Record<string, number> {
  const parts = birthDate.split('-');
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);

  // 간단한 해시: 생년월일 조합으로 각 특성에 0~10 시드
  const seed = (year * 31 + month * 7 + day * 3) % 1000;

  return {
    curiosity: (seed % 11),
    empathy: ((seed * 3 + 7) % 11),
    activity: ((seed * 5 + 13) % 11),
    creativity: ((seed * 7 + 17) % 11),
    logic: ((seed * 11 + 23) % 11),
    sociability: ((seed * 13 + 29) % 11) + (gender === 'female' ? 2 : 0),
  };
}

/** 월령 계산 */
export function calculateMonthAge(birthDate: string): number {
  const birth = new Date(birthDate);
  const now = new Date();
  const months = (now.getFullYear() - birth.getFullYear()) * 12
    + (now.getMonth() - birth.getMonth());
  return Math.max(0, months);
}

/**
 * 성격 유형 분류 (메인 함수)
 * 질문 답변(가중치) + 생년월일 시드 → 특성 점수 → 1차/2차 유형 결정
 */
export function classifyPersonality(
  child: ChildInfo,
  answers: PersonalityAnswer[],
): TypeResult {
  const traits = initTraits();

  // 1. 생년월일 시드 반영 (전체의 ~30%)
  const seed = seedFromBirthDate(child.birthDate, child.gender);
  for (const key of Object.keys(traits) as (keyof typeof traits)[]) {
    traits[key] += seed[key];
  }

  // 2. 질문 답변 반영 (전체의 ~70%)
  for (const answer of answers) {
    const question = PERSONALITY_QUESTIONS.find(q => q.id === answer.questionId);
    if (!question) continue;

    const traitBonus = answer.value === 'A' ? question.traitA : question.traitB;
    for (const [key, value] of Object.entries(traitBonus)) {
      if (key in traits) {
        traits[key as keyof typeof traits] += value;
      }
    }
  }

  // 3. 0~100 정규화
  const maxPossible = 10 + 25 * 5; // seed max(10) + 질문 max(25) * 5문항
  for (const key of Object.keys(traits) as (keyof typeof traits)[]) {
    traits[key] = Math.round(Math.min(100, (traits[key] / maxPossible) * 100));
  }

  // 4. 유형 결정 (가장 높은 특성 조합 매칭)
  const typeScores = calculateTypeScores(traits);
  const sorted = Object.entries(typeScores).sort(([, a], [, b]) => b - a);

  return {
    primaryType: sorted[0][0] as PersonalityType,
    secondaryType: sorted[1][0] as PersonalityType,
    traits,
  };
}

/** 각 유형의 매칭 점수 계산 */
function calculateTypeScores(
  traits: TypeResult['traits'],
): Record<PersonalityType, number> {
  return {
    explorer: traits.curiosity * 2.0 + traits.activity * 1.0 + traits.creativity * 0.5,
    artist: traits.creativity * 2.0 + traits.empathy * 1.0 + traits.curiosity * 0.5,
    leader: traits.sociability * 1.5 + traits.activity * 1.5 + traits.logic * 0.5,
    caring: traits.empathy * 2.0 + traits.sociability * 1.0 + traits.creativity * 0.5,
    observer: traits.logic * 1.5 + traits.curiosity * 1.0 + traits.creativity * 1.0,
    energizer: traits.activity * 2.0 + traits.sociability * 1.0 + traits.curiosity * 0.5,
    storyteller: traits.sociability * 1.5 + traits.creativity * 1.5 + traits.empathy * 0.5,
    solver: traits.logic * 2.0 + traits.curiosity * 1.0 + traits.activity * 0.5,
  };
}

/**
 * 궁합 점수 계산 (부모-자녀 또는 형제자매)
 * 특성 상보성(보완하는 관계)이 높을수록 좋은 궁합
 */
export function calculateMatchScore(
  traits1: TypeResult['traits'],
  traits2: TypeResult['traits'],
): { score: number; matchType: string; highlights: string[] } {
  // 상보성 점수: 서로 다른 강점이 있을수록 높음
  const complementary = Object.keys(traits1).reduce((sum, key) => {
    const k = key as keyof typeof traits1;
    const diff = Math.abs(traits1[k] - traits2[k]);
    const avg = (traits1[k] + traits2[k]) / 2;
    return sum + (avg > 40 ? diff * 0.3 + avg * 0.7 : avg);
  }, 0);

  // 유사성 점수: 비슷한 성향이 있을수록 높음
  const similarity = Object.keys(traits1).reduce((sum, key) => {
    const k = key as keyof typeof traits1;
    return sum + (100 - Math.abs(traits1[k] - traits2[k]));
  }, 0);

  // 궁합 = 유사성 50% + 상보성 50%
  const rawScore = (similarity / 6 + complementary / 6) / 2;
  const score = Math.min(99, Math.max(60, Math.round(rawScore))); // 60~99 범위 (모두 긍정적)

  // 궁합 유형 결정
  let matchType: string;
  let highlights: string[];

  if (score >= 90) {
    matchType = '천생연분 케미';
    highlights = ['서로의 강점이 완벽하게 맞물려요', '함께하면 시너지가 폭발해요'];
  } else if (score >= 80) {
    matchType = '찰떡궁합 케미';
    highlights = ['서로를 잘 이해하고 배려할 수 있어요', '함께 성장하는 관계예요'];
  } else if (score >= 70) {
    matchType = '성장 파트너 케미';
    highlights = ['서로 다른 점이 오히려 배움이 돼요', '함께하며 새로운 면을 발견해요'];
  } else {
    matchType = '반짝반짝 케미';
    highlights = ['서로 다른 매력이 새로운 자극이 돼요', '다름을 인정하면 더 깊어지는 관계예요'];
  }

  return { score, matchType, highlights };
}
