// ===========================================
// IP 기반 Rate Limiting (공유 유틸리티)
// Vercel serverless: 인스턴스별 독립 Map (완전한 분산 rate limiting은 Upstash Redis 검토)
// ===========================================

const WINDOW_MS = 60 * 1000; // 1분
const MAX_REQUESTS = 30; // 분당 최대 요청

const map = new Map<string, { count: number; resetAt: number }>();

export function isRateLimited(ip: string, limit: number = MAX_REQUESTS): boolean {
  const now = Date.now();
  const key = `${ip}:${limit}`;
  const entry = map.get(key);

  if (!entry || now > entry.resetAt) {
    if (entry) map.delete(key); // lazy cleanup
    map.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  entry.count++;
  return entry.count > limit;
}

export function getClientIp(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip') ||
    'unknown';
}
