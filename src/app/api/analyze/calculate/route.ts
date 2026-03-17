// ===========================================
// POST /api/analyze/calculate — 1단계 무료 분석
// 성격 유형 분류 + 룰 기반 템플릿 (LLM 비용 0원)
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { classifyPersonality, calculateMonthAge, calculateMatchScore } from '@/lib/personality/classifier';
import { generateTemplateSummary } from '@/lib/personality/template';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { isRateLimited, getClientIp } from '@/lib/rate-limit';
import type { AnalyzeRequest, ServiceType, CalculateResponse } from '@/types/personality';
import { v4 as uuidv4 } from 'uuid';

const VALID_SERVICE_TYPES: ServiceType[] = ['personality', 'parent_match', 'sibling_match', 'phase'];

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const { serviceType, child, parent, child2, answers } = body as AnalyzeRequest;

    // 1. 입력 검증
    if (!child?.birthDate || !child?.gender || !child?.name) {
      return NextResponse.json(
        { error: '아이 이름, 생년월일, 성별은 필수 입력 항목입니다.' },
        { status: 400 }
      );
    }

    const dateRegex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
    if (!dateRegex.test(child.birthDate)) {
      return NextResponse.json(
        { error: '생년월일 형식이 올바르지 않습니다. (YYYY-MM-DD)' },
        { status: 400 }
      );
    }

    const parsedDate = new Date(child.birthDate);
    if (isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== child.birthDate) {
      return NextResponse.json(
        { error: '존재하지 않는 날짜입니다.' },
        { status: 400 }
      );
    }

    if (!VALID_SERVICE_TYPES.includes(serviceType)) {
      return NextResponse.json(
        { error: '유효하지 않은 서비스 유형입니다.' },
        { status: 400 }
      );
    }

    // 궁합: 상대방 정보 필수 검증
    if (serviceType === 'parent_match' && (!parent?.birthDate || !parent?.name)) {
      return NextResponse.json(
        { error: '부모-자녀 궁합에는 부모 정보가 필요합니다.' },
        { status: 400 }
      );
    }

    if (serviceType === 'sibling_match' && (!child2?.birthDate || !child2?.name || !child2?.gender)) {
      return NextResponse.json(
        { error: '형제자매 궁합에는 둘째 아이 정보가 필요합니다.' },
        { status: 400 }
      );
    }

    // 성격 유형/시기별: 질문 답변 필수
    if ((serviceType === 'personality' || serviceType === 'phase') && (!answers || answers.length < 5)) {
      return NextResponse.json(
        { error: '성격 질문 5개에 모두 답변해주세요.' },
        { status: 400 }
      );
    }

    // 2. 월령 계산
    child.monthAge = calculateMonthAge(child.birthDate);

    // 3. 캐싱: 동일 입력이 24시간 내 DB에 있으면 재사용
    const cacheKey = buildCacheKey(serviceType, child, answers, parent, child2);
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const { data: cachedResults } = await supabaseAdmin
      .from('analysis_results')
      .select('id, service_type, child_info, personality_type, type_result, match_result, template_summary')
      .eq('cache_key', cacheKey)
      .eq('is_paid', false)
      .gte('created_at', twentyFourHoursAgo)
      .limit(1);

    if (cachedResults && cachedResults.length > 0) {
      const cached = cachedResults[0];
      const newId = uuidv4();

      await supabaseAdmin.from('analysis_results').insert({
        id: newId,
        service_type: cached.service_type,
        child_info: child,
        parent_info: parent ?? null,
        child2_info: child2 ?? null,
        answers: answers ?? null,
        personality_type: cached.personality_type,
        type_result: cached.type_result,
        match_result: cached.match_result,
        template_summary: cached.template_summary,
        cache_key: cacheKey,
        created_at: new Date().toISOString(),
      });

      const response: CalculateResponse = {
        id: newId,
        serviceType,
        child,
        personalityType: cached.personality_type,
        typeResult: cached.type_result as CalculateResponse['typeResult'],
        matchResult: cached.match_result as CalculateResponse['matchResult'],
        templateSummary: cached.template_summary as CalculateResponse['templateSummary'],
      };

      return NextResponse.json(response);
    }

    // 4. 성격 유형 분류 (룰 기반, 비용 0원)
    const defaultAnswers = answers ?? [
      { questionId: 'q1', value: 'A' as const },
      { questionId: 'q2', value: 'A' as const },
      { questionId: 'q3', value: 'A' as const },
      { questionId: 'q4', value: 'A' as const },
      { questionId: 'q5', value: 'A' as const },
    ];

    const typeResult = classifyPersonality(child, defaultAnswers);

    // 5. 궁합 계산 (해당 시)
    let matchResult = undefined;
    let child2TypeResult = undefined;

    if (serviceType === 'parent_match' && parent) {
      const parentAsChild = {
        name: parent.name,
        birthDate: parent.birthDate,
        gender: parent.gender,
      };
      const parentType = classifyPersonality(parentAsChild, defaultAnswers);
      matchResult = calculateMatchScore(typeResult.traits, parentType.traits);
    }

    if (serviceType === 'sibling_match' && child2) {
      child2.monthAge = calculateMonthAge(child2.birthDate);
      child2TypeResult = classifyPersonality(child2, defaultAnswers);
      matchResult = calculateMatchScore(typeResult.traits, child2TypeResult.traits);
    }

    // 6. 템플릿 요약 생성 (비용 0원)
    const templateSummary = generateTemplateSummary(serviceType, typeResult, matchResult);

    // 7. DB 저장
    const resultId = uuidv4();
    const { error: dbError } = await supabaseAdmin.from('analysis_results').insert({
      id: resultId,
      service_type: serviceType,
      child_info: child,
      parent_info: parent ?? null,
      child2_info: child2 ?? null,
      answers: answers ?? null,
      personality_type: typeResult.primaryType,
      type_result: typeResult,
      match_result: matchResult ?? null,
      template_summary: templateSummary,
      cache_key: cacheKey,
      created_at: new Date().toISOString(),
    });

    if (dbError) {
      console.error('DB 저장 오류:', dbError);
      return NextResponse.json(
        { error: '결과 저장 중 오류가 발생했습니다. 다시 시도해주세요.' },
        { status: 500 }
      );
    }

    const response: CalculateResponse = {
      id: resultId,
      serviceType,
      child,
      personalityType: typeResult.primaryType,
      typeResult,
      matchResult,
      templateSummary,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('분석 오류:', error);
    return NextResponse.json(
      { error: '분석 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

/** 캐시 키 생성 */
function buildCacheKey(
  serviceType: ServiceType,
  child: AnalyzeRequest['child'],
  answers?: AnalyzeRequest['answers'],
  parent?: AnalyzeRequest['parent'],
  child2?: AnalyzeRequest['child2'],
): string {
  const parts = [serviceType, child.birthDate, child.gender];

  if (answers) {
    parts.push(answers.map(a => `${a.questionId}:${a.value}`).join(','));
  }

  if (parent) {
    parts.push(`p:${parent.birthDate}:${parent.gender}`);
  }

  if (child2) {
    parts.push(`c2:${child2.birthDate}:${child2.gender}`);
  }

  return parts.join('|');
}
