// ===========================================
// AI 해석 엔진 (Claude Haiku 연동)
// 결제 완료 후에만 호출 (2단계)
// ===========================================

import type {
  ServiceType,
  ChildInfo,
  ParentInfo,
  PersonalityType,
  TypeResult,
  MatchResult,
  InterpretSection,
} from '@/types/personality';
import { PERSONALITY_TYPES, INTERPRET_SECTIONS } from '@/constants/personality';
import { calculateMonthAge } from '@/lib/personality/classifier';

/**
 * 서비스 타입에 따른 프롬프트 생성
 */
function buildPrompt(
  serviceType: ServiceType,
  child: ChildInfo,
  typeResult: TypeResult,
  matchResult?: MatchResult,
  parent?: ParentInfo,
  child2?: ChildInfo,
  child2TypeResult?: TypeResult,
): string {
  const typeInfo = PERSONALITY_TYPES[typeResult.primaryType];
  const secondaryInfo = typeResult.secondaryType
    ? PERSONALITY_TYPES[typeResult.secondaryType]
    : null;
  const monthAge = child.monthAge ?? calculateMonthAge(child.birthDate);
  const ageLabel = monthAge < 12
    ? `${monthAge}개월`
    : `${Math.floor(monthAge / 12)}세 ${monthAge % 12}개월`;

  let context = `
## 아이 정보
- 이름: ${child.name}
- 나이: ${ageLabel} (만 ${monthAge}개월)
- 성별: ${child.gender === 'male' ? '남자아이' : '여자아이'}
- 생년월일: ${child.birthDate}

## 성격 유형 분석 결과
- 주 유형: ${typeInfo.name} (${typeInfo.emoji}) — ${typeInfo.catchphrase}
${secondaryInfo ? `- 보조 유형: ${secondaryInfo.name} (${secondaryInfo.emoji})` : ''}

## 특성 점수 (0~100)
- 호기심: ${typeResult.traits.curiosity}
- 공감력: ${typeResult.traits.empathy}
- 활동성: ${typeResult.traits.activity}
- 창의성: ${typeResult.traits.creativity}
- 논리력: ${typeResult.traits.logic}
- 사회성: ${typeResult.traits.sociability}
`;

  if (serviceType === 'parent_match' && parent && matchResult) {
    context += `
## 부모 정보
- 관계: ${parent.relation === 'mom' ? '엄마' : '아빠'}
- 이름: ${parent.name}
- 생년월일: ${parent.birthDate}

## 궁합 결과
- 궁합 점수: ${matchResult.score}점
- 궁합 유형: ${matchResult.matchType}
- 핵심 포인트: ${matchResult.highlights.join(', ')}
`;
  }

  if (serviceType === 'sibling_match' && child2 && child2TypeResult && matchResult) {
    const child2TypeInfo = PERSONALITY_TYPES[child2TypeResult.primaryType];
    const child2MonthAge = child2.monthAge ?? calculateMonthAge(child2.birthDate);
    const child2AgeLabel = child2MonthAge < 12
      ? `${child2MonthAge}개월`
      : `${Math.floor(child2MonthAge / 12)}세 ${child2MonthAge % 12}개월`;

    context += `
## 둘째 아이 정보
- 이름: ${child2.name}
- 나이: ${child2AgeLabel}
- 성별: ${child2.gender === 'male' ? '남자아이' : '여자아이'}
- 주 유형: ${child2TypeInfo.name} (${child2TypeInfo.emoji})

## 형제자매 궁합 결과
- 궁합 점수: ${matchResult.score}점
- 궁합 유형: ${matchResult.matchType}
- 핵심 포인트: ${matchResult.highlights.join(', ')}
`;
  }

  if (serviceType === 'phase') {
    const phaseLabel = monthAge < 6 ? '신생아기 (0~6개월)'
      : monthAge < 12 ? '영아기 (6~12개월)'
      : monthAge < 18 ? '걸음마기 (12~18개월)'
      : monthAge < 24 ? '탐색기 (18~24개월)'
      : monthAge < 30 ? '자아 형성기 (24~30개월)'
      : monthAge < 36 ? '사회화 시작기 (30~36개월)'
      : '유아기 (36개월 이상)';

    context += `
## 현재 발달 시기
- 시기: ${phaseLabel}
- 이 시기의 ${typeInfo.name} 아이에게 특화된 양육 가이드를 제공해주세요.
`;
  }

  const sections = INTERPRET_SECTIONS[serviceType];
  const sectionSpec = sections
    .map((s, i) => `${i + 1}. ${s}`)
    .join('\n');

  return `아래 아이 정보와 성격 유형 분석 결과를 바탕으로, 맞춤 양육 가이드를 작성해주세요.

${context}

다음 10개 섹션으로 작성하세요:
${sectionSpec}

**중요: 반드시 아래 JSON 형식으로만 응답하세요. 다른 텍스트 없이 순수 JSON만 출력하세요.**

\`\`\`json
[
  {
    "catchphrase": "이 섹션의 핵심을 담은 한마디 (20자 이내)",
    "icon": "관련 이모지 1개",
    "title": "섹션 제목",
    "content": "상세 내용 (300~500자)"
  }
]
\`\`\`

작성 핵심 규칙 (반드시 적용):

1. ${child.name}만을 위한 맞춤 내용:
- "모든 아이가 그렇다"는 일반론 금지
- 반드시 이 아이의 유형(${typeInfo.name})과 특성 점수를 근거로 구체적으로 설명
- 예시) "${child.name}이는 호기심 점수가 ${typeResult.traits.curiosity}으로 높은 ${typeInfo.name}이라, 새로운 장소에 가면 바로 탐색을 시작하는 편이에요"

2. 구체적 놀이 활동 제안:
- "충분히 놀아주세요" 같은 추상적 조언 금지
- 구체적 놀이 이름과 방법을 설명 (예: "쿠션 산 넘기 — 소파 쿠션을 바닥에 놓고 넘어가게 해주세요")
- 각 놀이가 이 유형 아이에게 왜 좋은지 이유 포함

3. ${child.name}님을 자연스럽게 호명:
- 풀이 중간중간 아이 이름을 불러주세요 (섹션당 1~2회)

4. 따뜻하되 단정적인 톤:
- "~할 수 있어요" 대신 "~해요", "~입니다"
- 30년 경력 아동심리 전문가답게 확신을 가지고 설명

5. 절대 금지:
- 마크다운 서식 (**별표**, ##, \`백틱\`) 절대 금지. 순수 텍스트만.
- 점수(%), 수치 비율, 순위, 퍼센타일 사용 금지
- "발달 지연", "발달 진단", "검사 결과" 등 의료 용어 사용 금지
- "사랑으로 키우세요" 같은 뻔한 위로 금지`;
}

/**
 * Claude API를 호출하여 맞춤 리포트 생성
 * 결제 완료 후에만 호출
 */
export async function interpretPersonality(
  serviceType: ServiceType,
  child: ChildInfo,
  typeResult: TypeResult,
  matchResult?: MatchResult,
  parent?: ParentInfo,
  child2?: ChildInfo,
  child2TypeResult?: TypeResult,
): Promise<{ sections: InterpretSection[] }> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY 환경 변수가 설정되지 않았습니다.');
  }

  const prompt = buildPrompt(
    serviceType, child, typeResult, matchResult, parent, child2, child2TypeResult,
  );

  const maxAttempts = 2;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 90_000);

    let response: Response;
    try {
      response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 12000,
          temperature: 0.6,
          system: `당신은 30년 경력의 아동심리 전문 상담사입니다. 아이의 성격 유형과 특성을 기반으로, 부모가 실제로 적용할 수 있는 구체적인 양육 가이드를 제공합니다. 따뜻하면서도 전문적인 톤으로, 이 아이만의 고유한 특성에 맞춘 조언을 합니다. 절대로 의료적 진단이나 발달 평가를 하지 않습니다. "성격 유형"과 "양육 가이드"만 제공합니다.`,
          messages: [{ role: 'user', content: prompt }],
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    if (response.ok) {
      const data = await response.json();
      const rawText: string = data.content[0].text;
      const stopReason: string = data.stop_reason ?? '';

      // JSON 배열 추출
      let jsonMatch = rawText.match(/\[[\s\S]*\]/);

      // 잘린 JSON 복구
      if (!jsonMatch) {
        const arrayStart = rawText.indexOf('[');
        if (arrayStart !== -1) {
          const partial = rawText.slice(arrayStart);
          const lastCloseBrace = partial.lastIndexOf('}');
          if (lastCloseBrace > 0) {
            const repaired = partial.slice(0, lastCloseBrace + 1) + ']';
            try {
              const testParse = JSON.parse(repaired);
              if (Array.isArray(testParse) && testParse.length >= 3) {
                jsonMatch = [repaired];
                console.warn(`JSON 복구 성공: ${testParse.length}개 섹션 (stop_reason=${stopReason})`);
              }
            } catch {
              // 복구 실패
            }
          }
        }
      }

      if (!jsonMatch) {
        if (attempt < maxAttempts) {
          console.warn(`JSON 파싱 실패 (시도 ${attempt}/${maxAttempts}), 재시도...`);
          await new Promise(r => setTimeout(r, 1000));
          continue;
        }
        throw new Error('AI 응답에서 JSON을 파싱할 수 없습니다.');
      }

      let sections: InterpretSection[];
      try {
        sections = JSON.parse(jsonMatch[0]);
      } catch {
        if (attempt < maxAttempts) {
          console.warn(`JSON.parse 실패 (시도 ${attempt}/${maxAttempts}), 재시도...`);
          await new Promise(r => setTimeout(r, 1000));
          continue;
        }
        throw new Error('AI 응답 JSON 형식이 올바르지 않습니다.');
      }

      if (!Array.isArray(sections) || sections.length === 0) {
        throw new Error('AI 응답이 빈 배열입니다.');
      }

      // 유효 섹션만 필터링
      sections = sections.filter(s => s.title && s.content && s.icon);
      if (sections.length === 0) {
        throw new Error('AI 응답에 유효한 섹션이 없습니다.');
      }

      return { sections };
    }

    const errBody = await response.text().catch(() => '');
    lastError = new Error(`Claude API error: ${response.status} ${errBody.slice(0, 200)}`);

    if (attempt < maxAttempts && (response.status === 429 || response.status === 503 || response.status === 529)) {
      await new Promise(r => setTimeout(r, 1000 * attempt));
      continue;
    }

    throw lastError;
  }

  throw lastError ?? new Error('Claude API 호출 실패');
}
