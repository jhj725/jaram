// ===========================================
// POST /api/payment/confirm — 토스페이먼츠 결제 검증
// 럭키사주 결제 로직 기반 (PRICE: 777 → 1900)
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { isRateLimited, getClientIp } from '@/lib/rate-limit';

const PRICE = 1900;

function pickTossFields(tossData: Record<string, unknown>) {
  return {
    paymentKey: tossData.paymentKey,
    orderId: tossData.orderId,
    status: tossData.status,
    method: tossData.method,
    totalAmount: tossData.totalAmount,
    approvedAt: tossData.approvedAt,
    requestedAt: tossData.requestedAt,
    receipt: (tossData.receipt as Record<string, unknown> | undefined)?.url ?? null,
  };
}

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
    const { paymentKey, orderId, amount, resultId, customerName } = await request.json();

    // 1. 입력 검증
    if (!paymentKey || !orderId || !amount || !resultId) {
      return NextResponse.json(
        { error: '필수 파라미터가 누락되었습니다.' },
        { status: 400 }
      );
    }

    // 2. 금액 서버 검증
    if (Number(amount) !== PRICE) {
      return NextResponse.json(
        { error: '결제 금액이 올바르지 않습니다.' },
        { status: 400 }
      );
    }

    // 3. orderId ↔ resultId 매핑 검증
    // orderId 형식: jaram-{UUID}-{timestamp}
    const orderIdMatch = orderId.match(/^jaram-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})-(\d+)$/);
    if (!orderIdMatch || orderIdMatch[1] !== resultId) {
      return NextResponse.json(
        { error: '결제 정보가 일치하지 않습니다.' },
        { status: 400 }
      );
    }

    // 타임스탬프 유효 범위 검증 (±10분)
    const orderTs = parseInt(orderIdMatch[2], 10);
    const ageMs = Date.now() - orderTs;
    if (ageMs > 10 * 60 * 1000 || ageMs < -60 * 1000) {
      return NextResponse.json(
        { error: '만료된 결제 요청입니다. 다시 시도해주세요.' },
        { status: 400 }
      );
    }

    // 4. 결제 상태 사전 확인
    const { data: resultCheck } = await supabaseAdmin
      .from('analysis_results')
      .select('is_paid, service_type')
      .eq('id', resultId)
      .single();

    if (!resultCheck) {
      return NextResponse.json(
        { error: '결과를 찾을 수 없습니다.' },
        { status: 404 }
      );
    }

    if (resultCheck.is_paid) {
      return NextResponse.json(
        { error: '이미 결제 완료된 항목입니다.' },
        { status: 409 }
      );
    }

    // 5. payments PENDING 선삽입 (이중 과금 방지)
    const { error: lockError } = await supabaseAdmin.from('jaram_payments').insert({
      result_id: resultId,
      order_id: orderId,
      payment_key: paymentKey,
      amount: Number(amount),
      status: 'PENDING',
      ...(customerName ? { customer_name: String(customerName).slice(0, 50) } : {}),
    });

    if (lockError) {
      const errCode = (lockError as { code?: string }).code;
      if (errCode === '23505') {
        const { data: existingPayment } = await supabaseAdmin
          .from('jaram_payments')
          .select('status')
          .eq('order_id', orderId)
          .single();

        if (existingPayment?.status === 'CONFIRMED') {
          return NextResponse.json({ success: true, idempotent: true });
        }
        if (existingPayment?.status === 'FAILED') {
          return NextResponse.json(
            { error: '이전 결제가 실패했습니다. 다시 시도해주세요.' },
            { status: 400 }
          );
        }
        return NextResponse.json(
          { error: '결제가 처리 중입니다. 잠시 후 다시 시도해주세요.' },
          { status: 409 }
        );
      }
      console.error('[payment/confirm] payments PENDING 삽입 실패:', lockError);
      return NextResponse.json(
        { error: '결제 처리를 시작할 수 없습니다.' },
        { status: 500 }
      );
    }

    // 6. Toss 결제 검증 API 호출
    const secretKey = process.env.TOSS_SECRET_KEY?.trim();
    if (!secretKey) {
      console.error('[payment/confirm] TOSS_SECRET_KEY 환경 변수 없음');
      try {
        await supabaseAdmin.from('jaram_payments').update({ status: 'FAILED' }).eq('order_id', orderId).eq('status', 'PENDING');
      } catch (cleanupErr) {
        console.error('[payment/confirm] PENDING 정리 실패:', cleanupErr);
      }
      return NextResponse.json(
        { error: '서버 설정 오류입니다.' },
        { status: 500 }
      );
    }

    const auth = Buffer.from(`${secretKey}:`).toString('base64');
    const tossRes = await fetch(
      'https://api.tosspayments.com/v1/payments/confirm',
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ paymentKey, orderId, amount: Number(amount) }),
      }
    );

    if (!tossRes.ok) {
      const tossError = await tossRes.json().catch(() => ({}));
      console.error('[payment/confirm] Toss 결제 검증 실패:', tossError);
      await supabaseAdmin.from('jaram_payments')
        .update({ status: 'FAILED', toss_response: tossError })
        .eq('order_id', orderId)
        .eq('status', 'PENDING');
      return NextResponse.json(
        { error: (tossError as { message?: string }).message || '결제 검증에 실패했습니다.' },
        { status: 400 }
      );
    }

    const tossData = await tossRes.json();

    // 7. payments CONFIRMED 업데이트
    const { error: paymentUpdateError } = await supabaseAdmin.from('jaram_payments')
      .update({
        status: 'CONFIRMED',
        toss_response: pickTossFields(tossData),
        approved_at: tossData.approvedAt || new Date().toISOString(),
      })
      .eq('order_id', orderId)
      .eq('status', 'PENDING');

    if (paymentUpdateError) {
      console.error('[payment/confirm] CRITICAL: payments CONFIRMED 업데이트 실패:', {
        orderId, paymentKey, resultId, error: paymentUpdateError,
      });
    }

    // 8. is_paid=true 저장
    const { error: dbError, count } = await supabaseAdmin
      .from('analysis_results')
      .update({ is_paid: true }, { count: 'exact' })
      .eq('id', resultId)
      .eq('is_paid', false);

    if (dbError) {
      console.error('[payment/confirm] is_paid 업데이트 실패:', { dbError, resultId });
      return NextResponse.json(
        { error: '결제는 완료되었으나 내부 처리 오류가 발생했습니다. 고객센터에 문의해주세요.' },
        { status: 500 }
      );
    }

    if (count === 0) {
      return NextResponse.json({ success: true, idempotent: true });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[payment/confirm] 결제 확인 오류:', error);
    return NextResponse.json(
      { error: '결제 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
