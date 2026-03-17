// ===========================================
// 룰 기반 템플릿 엔진 (LLM 비용 0원)
// 유형별 무료 요약 생성
// ===========================================

import type { PersonalityType, TemplateSummary, TypeResult, MatchResult, ServiceType } from '@/types/personality';
import { PERSONALITY_TYPES } from '@/constants/personality';

/**
 * 성격 유형 무료 요약 생성 (메인 함수)
 */
export function generateTemplateSummary(
  serviceType: ServiceType,
  typeResult: TypeResult,
  matchResult?: MatchResult,
): TemplateSummary {
  const typeInfo = PERSONALITY_TYPES[typeResult.primaryType];

  if (serviceType === 'parent_match' || serviceType === 'sibling_match') {
    return generateMatchSummary(serviceType, typeResult, matchResult!);
  }

  return {
    typeName: typeInfo.name,
    typeEmoji: typeInfo.emoji,
    catchphrase: typeInfo.catchphrase,
    keywords: typeInfo.keywords,
    shortDesc: typeInfo.shortDesc,
    luckyColor: typeInfo.luckyColor,
    luckyItem: typeInfo.luckyItem,
  };
}

/** 궁합 서비스용 요약 */
function generateMatchSummary(
  serviceType: ServiceType,
  typeResult: TypeResult,
  matchResult: MatchResult,
): TemplateSummary {
  const typeInfo = PERSONALITY_TYPES[typeResult.primaryType];
  const label = serviceType === 'parent_match' ? '부모-자녀' : '형제자매';

  return {
    typeName: matchResult.matchType,
    typeEmoji: serviceType === 'parent_match' ? '💕' : '👫',
    catchphrase: `${label} 궁합 ${matchResult.score}점! ${matchResult.matchType}`,
    keywords: matchResult.highlights,
    shortDesc: `${typeInfo.name} 아이와의 ${label} 궁합을 분석했어요. ${matchResult.highlights[0]}.`,
    luckyColor: typeInfo.luckyColor,
    luckyItem: typeInfo.luckyItem,
  };
}

/** 유형별 섹션 캐치프레이즈 (무료 영역에서 블러 위에 표시) */
export const SECTION_CATCHPHRASES: Record<PersonalityType, string[]> = {
  explorer: [
    '이 아이만의 탐험 코드가 있어요',
    '호기심의 방향이 특별해요',
    '이런 순간에 눈이 반짝여요',
    '탐험가 아이에게 딱 맞는 양육법',
    '이 놀이가 호기심을 폭발시켜요',
    '배움의 속도가 남달라요',
    '친구 관계에서 빛나는 순간',
    '이것만은 조심해주세요',
    '지금 이 시기가 중요한 이유',
    '부모님께 꼭 전하고 싶은 말',
  ],
  artist: [
    '이 아이만의 색깔이 있어요',
    '감성의 깊이가 특별해요',
    '아름다움을 느끼는 순간',
    '예술가 아이에게 딱 맞는 양육법',
    '창의력을 꽃피우는 놀이',
    '이 아이만의 배움 방식',
    '친구 관계에서의 특별한 역할',
    '섬세한 마음을 지켜주세요',
    '감성이 폭발하는 시기',
    '부모님께 꼭 전하고 싶은 말',
  ],
  leader: [
    '타고난 리더의 기질이 보여요',
    '자신감의 원천이 특별해요',
    '주도하는 순간 빛나는 아이',
    '리더형 아이에게 딱 맞는 양육법',
    '리더십을 키우는 놀이',
    '배움에서도 앞장서요',
    '친구들의 중심이 되는 비결',
    '고집과 주도성의 경계',
    '리더십이 무르익는 시기',
    '부모님께 꼭 전하고 싶은 말',
  ],
  caring: [
    '따뜻한 마음이 느껴져요',
    '공감 능력이 남달라요',
    '사랑을 표현하는 특별한 방식',
    '다정이 아이에게 딱 맞는 양육법',
    '마음을 키우는 놀이',
    '배려하며 배우는 아이',
    '모두의 친구가 되는 비결',
    '마음이 지치지 않게 해주세요',
    '공감 능력이 자라는 시기',
    '부모님께 꼭 전하고 싶은 말',
  ],
  observer: [
    '깊은 생각이 느껴져요',
    '관찰의 눈이 특별해요',
    '집중하는 순간의 힘',
    '관찰자 아이에게 딱 맞는 양육법',
    '사고력을 키우는 놀이',
    '깊이 있게 배우는 아이',
    '조용하지만 단단한 우정',
    '내면의 시간을 존중해주세요',
    '사색이 깊어지는 시기',
    '부모님께 꼭 전하고 싶은 말',
  ],
  energizer: [
    '에너지가 넘쳐흘러요',
    '움직임 속에 배움이 있어요',
    '몸으로 세상을 느끼는 순간',
    '에너자이저 아이에게 딱 맞는 양육법',
    '에너지를 쏟을 수 있는 놀이',
    '움직이며 배우는 아이',
    '활발한 친구 관계',
    '에너지 조절을 도와주세요',
    '체력이 폭발하는 시기',
    '부모님께 꼭 전하고 싶은 말',
  ],
  storyteller: [
    '이야기의 세계가 풍부해요',
    '말에 담긴 세상이 특별해요',
    '표현하는 순간 빛나는 아이',
    '이야기꾼 아이에게 딱 맞는 양육법',
    '언어 감각을 키우는 놀이',
    '대화하며 배우는 아이',
    '말로 친구를 사귀는 재능',
    '경청의 시간도 필요해요',
    '언어가 폭발하는 시기',
    '부모님께 꼭 전하고 싶은 말',
  ],
  solver: [
    '논리의 싹이 보여요',
    '문제를 풀 때 집중력이 대단해요',
    '규칙을 발견하는 순간',
    '문제해결사 아이에게 딱 맞는 양육법',
    '두뇌를 자극하는 놀이',
    '체계적으로 배우는 아이',
    '또래 중 브레인 역할',
    '정답만이 답은 아니에요',
    '논리력이 자라는 시기',
    '부모님께 꼭 전하고 싶은 말',
  ],
};
