// ===========================================
// POST /api/analyze/interpret — 2단계 유료 해석
// 결제 검증 후 Claude Haiku 호출 (~10원/건)
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { interpretPersonality } from '@/lib/ai/interpreter';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { isRateLimited, getClientIp } from '@/lib/rate-limit';
import type { ServiceType, ChildInfo, ParentInfo, TypeResult, MatchResult } from '@/types/personality';

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  if (isRateLimited(ip, 5)) {
    return NextResponse.json(
      { error: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const { id } = body as { id: string };

    if (!id) {
      return NextResponse.json(
        { error: '필수 파라미터가 누락되었습니다.' },
        { status: 400 }
      );
    }

    // 1. 결제 검증 + 서버 데이터 조회
    const { data: resultData } = await supabaseAdmin
      .from('analysis_results')
      .select('is_paid, service_type, child_info, parent_info, child2_info, type_result, match_result, sections, cache_key')
      .eq('id', id)
      .single();

    if (!resultData?.is_paid) {
      return NextResponse.json(
        { error: '결제 확인이 필요합니다.' },
        { status: 402 }
      );
    }

    const serviceType = resultData.service_type as ServiceType;
    const child = resultData.child_info as ChildInfo;
    const parent = resultData.parent_info as ParentInfo | undefined;
    const child2 = resultData.child2_info as ChildInfo | undefined;
    const typeResult = resultData.type_result as TypeResult;
    const matchResult = resultData.match_result as MatchResult | undefined;

    // 2. 이미 풀이 결과가 있으면 즉시 반환
    if (resultData.sections && Array.isArray(resultData.sections) && resultData.sections.length > 0) {
      return NextResponse.json({ id, sections: resultData.sections });
    }

    // 3. 캐시 조회 — 동일 분석 기존 풀이 재사용
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: cached } = await supabaseAdmin
      .from('analysis_results')
      .select('sections')
      .eq('cache_key', resultData.cache_key)
      .eq('is_paid', true)
      .gte('created_at', twentyFourHoursAgo)
      .not('sections', 'is', null)
      .neq('id', id)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (cached?.sections) {
      await supabaseAdmin
        .from('analysis_results')
        .update({ sections: cached.sections })
        .eq('id', id);

      return NextResponse.json({ id, sections: cached.sections });
    }

    // 4. 캐시 미스 — Claude Haiku 호출 (~10원)
    // child2TypeResult 복원 (형제궁합 시)
    let child2TypeResult: TypeResult | undefined;
    if (serviceType === 'sibling_match' && child2) {
      // child2의 type_result는 별도 저장하지 않으므로 재분류
      const { classifyPersonality } = await import('@/lib/personality/classifier');
      child2TypeResult = classifyPersonality(child2, [
        { questionId: 'q1', value: 'A' },
        { questionId: 'q2', value: 'A' },
        { questionId: 'q3', value: 'A' },
        { questionId: 'q4', value: 'A' },
        { questionId: 'q5', value: 'A' },
      ]);
    }

    const { sections } = await interpretPersonality(
      serviceType,
      child,
      typeResult,
      matchResult,
      parent,
      child2,
      child2TypeResult,
    );

    // 5. DB 저장 (1회 재시도)
    let dbSaveSuccess = false;
    for (let attempt = 0; attempt < 2; attempt++) {
      const { error: dbError } = await supabaseAdmin
        .from('analysis_results')
        .update({ sections })
        .eq('id', id);

      if (!dbError) {
        dbSaveSuccess = true;
        break;
      }
      console.error(`DB 업데이트 오류 (시도 ${attempt + 1}/2):`, dbError);
    }

    return NextResponse.json({
      id,
      sections,
      ...(dbSaveSuccess ? {} : { warning: '결과가 저장되지 않았습니다.' }),
    });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error('해석 오류:', errMsg);
    return NextResponse.json(
      { error: `해석 중 오류가 발생했습니다. (${errMsg})` },
      { status: 500 }
    );
  }
}
