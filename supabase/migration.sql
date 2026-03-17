-- ===========================================
-- 자람 (Jaram) Supabase 마이그레이션
-- Supabase SQL Editor에서 실행
-- ===========================================

-- 1. 분석 결과 테이블
create table if not exists analysis_results (
  id uuid primary key default gen_random_uuid(),
  service_type text not null,
  child_info jsonb not null,
  parent_info jsonb,
  child2_info jsonb,
  answers jsonb,
  personality_type text,
  type_result jsonb,
  match_result jsonb,
  template_summary jsonb,
  sections jsonb,
  is_paid boolean default false,
  cache_key text,
  created_at timestamptz default now()
);

create index if not exists idx_analysis_cache
  on analysis_results(cache_key, is_paid, created_at);

create index if not exists idx_analysis_paid
  on analysis_results(is_paid, created_at);

-- 2. 결제 테이블
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  order_id text unique not null,
  result_id uuid references analysis_results(id),
  payment_key text,
  amount integer not null,
  status text default 'PENDING',
  toss_response jsonb,
  customer_name text,
  approved_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists idx_payments_order
  on payments(order_id);

create index if not exists idx_payments_result
  on payments(result_id);

-- 3. RLS 비활성화 (service_role 키만 사용하므로)
alter table analysis_results enable row level security;
alter table payments enable row level security;

-- service_role은 RLS를 우회하므로 별도 정책 불필요
