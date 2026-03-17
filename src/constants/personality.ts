// ===========================================
// 자람 서비스 상수 정의
// ===========================================

import { PersonalityType, ServiceType } from '@/types/personality';

// 서비스 메타 정보
export const SERVICE_META: Record<ServiceType, {
  title: string;
  subtitle: string;
  emoji: string;
  description: string;
  inputType: 'single' | 'pair' | 'pair_children';
}> = {
  personality: {
    title: '아이 성격 유형',
    subtitle: '우리 아이는 어떤 유형일까?',
    emoji: '🌟',
    description: '생년월일과 간단한 질문으로 알아보는 우리 아이의 타고난 성격 유형',
    inputType: 'single',
  },
  parent_match: {
    title: '부모-자녀 궁합',
    subtitle: '우리 가족의 양육 케미는?',
    emoji: '💕',
    description: '부모와 아이의 생년월일로 알아보는 양육 스타일 궁합',
    inputType: 'pair',
  },
  sibling_match: {
    title: '형제자매 궁합',
    subtitle: '우리 아이들의 케미는?',
    emoji: '👫',
    description: '형제자매의 생년월일로 알아보는 관계 케미와 양육 팁',
    inputType: 'pair_children',
  },
  phase: {
    title: '시기별 성격 변화',
    subtitle: '지금 이 시기, 우리 아이는?',
    emoji: '🌱',
    description: '우리 아이의 현재 시기에 맞는 성격 특성과 양육 포인트',
    inputType: 'single',
  },
};

// 성격 유형 정의
export const PERSONALITY_TYPES: Record<PersonalityType, {
  name: string;
  emoji: string;
  catchphrase: string;
  keywords: string[];
  color: string; // Tailwind color
  shortDesc: string;
  luckyColor: string;
  luckyItem: string;
}> = {
  explorer: {
    name: '탐험가형',
    emoji: '🌟',
    catchphrase: '세상이 놀이터! 뭐든 직접 해봐야 아는 아이',
    keywords: ['호기심', '도전정신', '적극성'],
    color: 'amber',
    shortDesc: '새로운 것에 대한 호기심이 넘치고, 직접 경험하며 배우는 것을 좋아하는 아이예요. 모험심이 강하고 두려움 없이 세상을 탐색합니다.',
    luckyColor: '노란색',
    luckyItem: '돋보기',
  },
  artist: {
    name: '예술가형',
    emoji: '🎨',
    catchphrase: '색깔과 소리로 세상을 느끼는 감성 아이',
    keywords: ['감성', '창의력', '섬세함'],
    color: 'purple',
    shortDesc: '색깔, 소리, 촉감에 민감하게 반응하고, 자기만의 방식으로 감정을 표현하는 아이예요. 예술적 감각이 뛰어납니다.',
    luckyColor: '보라색',
    luckyItem: '크레파스',
  },
  leader: {
    name: '리더형',
    emoji: '👑',
    catchphrase: '작은 리더! 친구들 사이에서 빛나는 아이',
    keywords: ['주도성', '자신감', '결단력'],
    color: 'red',
    shortDesc: '자기 의견이 분명하고, 친구들 사이에서 자연스럽게 이끄는 역할을 하는 아이예요. 상황 판단이 빠르고 결단력이 있습니다.',
    luckyColor: '빨간색',
    luckyItem: '왕관',
  },
  caring: {
    name: '다정이형',
    emoji: '🤗',
    catchphrase: '마음이 따뜻한 아이, 모두의 친구',
    keywords: ['공감', '배려', '다정함'],
    color: 'pink',
    shortDesc: '다른 사람의 감정을 잘 읽고, 따뜻하게 다가가는 아이예요. 친구가 울면 같이 울고, 기쁘면 같이 웃는 공감 능력이 뛰어납니다.',
    luckyColor: '분홍색',
    luckyItem: '하트 인형',
  },
  observer: {
    name: '관찰자형',
    emoji: '🔬',
    catchphrase: '깊이 생각하는 아이, 조용한 사색가',
    keywords: ['신중함', '관찰력', '집중력'],
    color: 'blue',
    shortDesc: '새로운 상황에서 먼저 지켜보고 충분히 파악한 뒤 행동하는 아이예요. 한 가지에 깊이 몰입하는 집중력이 뛰어납니다.',
    luckyColor: '파란색',
    luckyItem: '망원경',
  },
  energizer: {
    name: '에너자이저형',
    emoji: '⚡',
    catchphrase: '에너지 만렙! 몸으로 세상을 배우는 아이',
    keywords: ['활동성', '에너지', '운동신경'],
    color: 'orange',
    shortDesc: '가만히 있는 것보다 뛰고 구르고 움직이는 걸 좋아하는 아이예요. 몸을 움직이며 배우는 속도가 빠르고 체력이 넘칩니다.',
    luckyColor: '주황색',
    luckyItem: '공',
  },
  storyteller: {
    name: '이야기꾼형',
    emoji: '📚',
    catchphrase: '말로 세상을 만드는 아이, 타고난 소통가',
    keywords: ['언어능력', '표현력', '소통'],
    color: 'green',
    shortDesc: '말이 빠르고, 이야기를 만들어내고, 대화를 좋아하는 아이예요. 자기 생각과 감정을 말로 표현하는 능력이 뛰어납니다.',
    luckyColor: '초록색',
    luckyItem: '그림책',
  },
  solver: {
    name: '문제해결사형',
    emoji: '🧩',
    catchphrase: '논리로 세상을 푸는 아이, 작은 과학자',
    keywords: ['논리력', '분석력', '문제해결'],
    color: 'teal',
    shortDesc: '퍼즐, 블록, 규칙 있는 놀이를 좋아하고, "왜?"라는 질문을 자주 하는 아이예요. 원인과 결과를 파악하는 능력이 뛰어납니다.',
    luckyColor: '청록색',
    luckyItem: '퍼즐',
  },
};

// 성격 질문 (이지선다 5개)
export const PERSONALITY_QUESTIONS = [
  {
    id: 'q1',
    question: '새로운 장소에 가면 우리 아이는?',
    optionA: '바로 뛰어들어서 이것저것 만져봐요',
    optionB: '잠시 지켜보다가 천천히 다가가요',
    traitA: { curiosity: 20, activity: 15 },
    traitB: { logic: 15, empathy: 10 },
  },
  {
    id: 'q2',
    question: '친구가 울고 있으면 우리 아이는?',
    optionA: '다가가서 토닥토닥 해줘요',
    optionB: '왜 우는지 궁금해하며 물어봐요',
    traitA: { empathy: 25, sociability: 10 },
    traitB: { curiosity: 15, logic: 10 },
  },
  {
    id: 'q3',
    question: '놀이 시간에 우리 아이가 더 좋아하는 건?',
    optionA: '뛰어놀기, 춤추기, 몸 움직이기',
    optionB: '그리기, 블록 쌓기, 조용한 놀이',
    traitA: { activity: 25, sociability: 10 },
    traitB: { creativity: 20, logic: 15 },
  },
  {
    id: 'q4',
    question: '새 장난감을 주면 우리 아이는?',
    optionA: '이리저리 눌러보고 던져보며 실험해요',
    optionB: '설명서나 그림을 보며 천천히 파악해요',
    traitA: { curiosity: 15, activity: 10 },
    traitB: { logic: 20, creativity: 10 },
  },
  {
    id: 'q5',
    question: '우리 아이가 더 자주 하는 건?',
    optionA: '옹알이나 말로 자기 생각을 표현해요',
    optionB: '표정이나 몸짓으로 감정을 보여줘요',
    traitA: { sociability: 15, creativity: 10 },
    traitB: { empathy: 15, activity: 10 },
  },
];

// 가격
export const PRICE = 1900;

// 서비스별 AI 해석 섹션 (10개)
export const INTERPRET_SECTIONS: Record<ServiceType, string[]> = {
  personality: [
    '우리 아이만의 별명',
    '타고난 성격의 핵심',
    '이런 순간에 빛나요',
    '양육 스타일 가이드',
    '추천 놀이 활동 TOP 5',
    '이 유형 아이의 학습 스타일',
    '친구 관계와 사회성',
    '주의할 양육 패턴',
    '이 시기 성장 포인트',
    '부모에게 드리는 한마디',
  ],
  parent_match: [
    '부모-자녀 케미 요약',
    '끌리는 포인트',
    '양육 스타일 궁합',
    '대화 스타일 매칭',
    '갈등이 생기는 순간',
    '효과적인 훈육법',
    '함께하면 좋은 활동',
    '피해야 할 양육 패턴',
    '관계를 깊게 만드는 팁',
    '부모에게 드리는 한마디',
  ],
  sibling_match: [
    '형제자매 케미 요약',
    '서로 끌리는 포인트',
    '놀이 궁합',
    '다투는 패턴과 원인',
    '효과적인 중재법',
    '함께 성장하는 포인트',
    '각자에게 필요한 시간',
    '형제자매 롤 분석',
    '추천 함께 놀이 TOP 5',
    '부모에게 드리는 한마디',
  ],
  phase: [
    '지금 이 시기의 핵심',
    '성격이 이렇게 변하고 있어요',
    '이 시기의 강점',
    '이 시기 주의할 점',
    '추천 놀이 활동',
    '언어·인지 발달 포인트',
    '사회성 발달 포인트',
    '수면·식사 패턴 변화',
    '다음 시기 미리보기',
    '부모에게 드리는 한마디',
  ],
};
