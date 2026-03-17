# 자람 (Jaram) — 프로젝트 정책서

## 현재 상태

- **상태**: MVP 코드 완성, 배포 준비 단계
- **마지막 커밋**: `5f9e522` Add: Supabase 마이그레이션 + 카카오 공유
- **미커밋 변경**: 없음
- **토스 테스트키**: `.env.local`에 설정 완료
- **빌드 상태**: 통과 (8개 라우트 정상)

### 완료 내역
- Phase 1: 프로젝트 초기화, 의존성, 인프라 코드, 타입/상수, CLAUDE.md
- Phase 2: 성격 유형 엔진 (classifier 8유형, template, interpreter)
- Phase 3: API 4개 (calculate, interpret, result, payment/confirm) + 24시간 캐싱
- Phase 4: 프론트엔드 (랜딩, 입력폼2종, 결과페이지, 결제연동, 카카오 공유)
- Phase 5: Supabase 마이그레이션 SQL 작성 완료

### 배포 전 필요한 작업 (솔트님 액션)

1. **Supabase 프로젝트 생성** → SQL Editor에서 `supabase/migration.sql` 실행
2. **`.env.local` 환경변수 채우기**:
   - `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (Supabase 대시보드에서)
   - `ANTHROPIC_API_KEY` (럭키사주와 동일 키 사용 가능)
   - `NEXT_PUBLIC_KAKAO_JS_KEY` (럭키사주와 동일 키 사용 가능)
3. **`npm run dev`로 로컬 테스트** → 전체 플로우 확인
4. **Vercel 배포** (GitHub 레포 연결 후 환경변수 설정)
5. **토스 라이브키 전환** (배포 후)

### 선택 작업 (디자인/마케팅)
- [ ] 8가지 유형 캐릭터 일러스트 (AI 생성 또는 외주)
- [ ] OG 이미지 (서비스별 공유 카드)
- [ ] 파비콘, 로고
- [ ] GA4 + GTM 설정
- [ ] 이용약관, 개인정보처리방침 페이지

## 프로젝트 개요

AI 아이 성격 유형 분석 + 육아 궁합 서비스. 럭키사주(사주풀이, 777원)의 코드 85%를 재사용하여 육아맘 타겟으로 확장.

- **서비스 URL**: jaram.vercel.app (예정)
- **GitHub**: 미정
- **가격**: 1,900원/건
- **원본 프로젝트**: ~/Desktop/lucky-saju (코드 참조용)

### 서비스 유형 (4종)

| 서비스 | type 값 | 입력 | 가격 |
|--------|---------|------|------|
| 아이 성격 유형 | `personality` | 생년월일+성별+성격질문5개 | 1,900원 |
| 부모-자녀 궁합 | `parent_match` | 부모+아이 생년월일 | 1,900원 |
| 형제자매 궁합 | `sibling_match` | 아이1+아이2 생년월일 | 1,900원 |
| 시기별 성격 변화 | `phase` | 기존 유형+현재 월령 | 1,900원 |

### 성격 유형 체계 (8가지, 모두 긍정적)

| 유형 | rawValue | 설명 |
|------|----------|------|
| 탐험가형 | explorer | 호기심 폭발, 뭐든 만져보고 싶은 아이 |
| 예술가형 | artist | 감성 풍부, 색깔과 소리에 민감한 아이 |
| 리더형 | leader | 주도적, 친구들 사이에서 이끄는 아이 |
| 다정이형 | caring | 공감 능력 높은, 따뜻한 아이 |
| 관찰자형 | observer | 신중하고 깊이 생각하는 아이 |
| 에너자이저형 | energizer | 활동량 최고, 몸으로 세상을 배우는 아이 |
| 이야기꾼형 | storyteller | 언어 발달 빠른, 대화를 좋아하는 아이 |
| 문제해결사형 | solver | 논리적, 퍼즐과 구조를 좋아하는 아이 |

## 핵심 정책

### 의료 행위 절대 금지
- "발달 진단", "발달 평가", "발달 지연", "검사 결과" 등 의료 용어 사용 금지
- "성격 유형"과 "양육 가이드"만 제공
- 부정적 결과/점수/순위/퍼센타일 없음 — 모든 유형은 장점 중심 프레이밍

### 승인 필수 규칙
IMPORTANT: 결제 로직, 가격(1,900원), 결제 플로우, 무료/유료 구분, 비즈니스 로직 변경은 반드시 솔트님 승인 후 진행할 것.

### 배포 안전 규칙
IMPORTANT: 라이브 서비스 전환 후 모든 코드 변경은 feature 브랜치에서 작업 후, 빌드+테스트 통과 확인 뒤 main에 머지할 것.

### QA 필수 규칙
IMPORTANT: 코드 개선/수정 후 반드시 Playwright MCP로 실제 동작 검증을 수행할 것. 코드 읽기만으로 "PASS"라고 보고하지 말 것.

## 아키텍처

### 2단계 페이월 구조

```
[입력] 생년월일+성별+성격질문5개 (1분)
  ↓
[1단계: 무료] 룰 기반 유형 분류 + 캐릭터 카드 + 요약
  → LLM 비용 0원
  → 캐치프레이즈만 보이고 상세는 블러
  ↓
[결제] 1,900원 (토스페이먼츠)
  ↓
[2단계: 유료] Claude Haiku 맞춤 리포트 10섹션
  → LLM 비용 ~10원
```

### 기술 스택

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS
- **AI Engine**: Claude Haiku 4.5 (Anthropic API) — 2단계 유료 해석 전용
- **DB**: Supabase (PostgreSQL)
- **Payment**: 토스페이먼츠 v2 SDK (결제위젯 결제창형)
- **Share**: 카카오 JS SDK
- **Deploy**: Vercel

### 주요 디렉토리

```
src/
├── app/                          # Next.js App Router
│   ├── api/analyze/calculate/    # 1단계: 무료 유형 분류 (룰 기반)
│   ├── api/analyze/interpret/    # 2단계: 유료 AI 리포트 (Claude)
│   ├── api/analyze/result/       # 결과 조회
│   ├── api/payment/confirm/      # 토스 결제 확인
│   └── service/                  # 서비스 페이지 (입력, 결과)
├── lib/
│   ├── personality/              # 성격 유형 분류 엔진 + 템플릿
│   ├── ai/                       # Claude Haiku 프롬프트
│   ├── supabase-admin.ts         # Supabase 클라이언트
│   └── rate-limit.ts             # IP 기반 요청 제한
├── components/
│   ├── layout/                   # Header, BottomCTA
│   ├── personality/              # ChildInfoForm, TypeCard, TypeChart
│   └── ui/                       # Button, Card, Badge
├── constants/personality.ts      # 유형 정의, 서비스 메타
└── types/personality.ts          # TypeScript 타입
```

### Supabase 테이블

```
analysis_results                    → 분석 결과 (유형, 요약, AI 리포트)
payments                            → 결제 내역 (토스페이먼츠)
```

## AI 프롬프트 톤 가이드

- 30년 경력 아동심리 전문 상담사 페르소나
- 단정적이되 따뜻한 톤 ("~합니다" + "~해주세요")
- 아이 이름을 중간중간 호명
- 구체적 놀이 활동 제안 (추상적 조언 금지)
- 마크다운 서식 절대 금지 (순수 텍스트만)
- 점수(%), 수치 비율, 순위 금지
- 뻔한 위로말 금지 ("사랑으로 키우세요" 등)

## 개발 규칙

### 빌드 & 테스트

```bash
# 빌드
npm run build

# 린트
npm run lint

# 개발 서버
npm run dev
```

### 커밋 컨벤션

- `Fix:` 버그 수정
- `Feature:` 새 기능
- `Add:` 새 파일/기능 추가
- `Update:` 기존 기능 개선
- 한국어 커밋 메시지 사용
- Co-Authored-By 태그 포함

### 코드 스타일

- SwiftUI → React/TypeScript 전환이지만 동일 원칙 적용
- 한국어 UI 텍스트, 영어 코드/변수명
- 컴포넌트: 한 파일에 관련 뷰 그룹핑

### 코드 확인 원칙
- 읽어보지 않은 코드에 대해 절대 추측하지 말 것
- 확신이 없으면 조사 먼저, 그 다음 답변

### 과도한 엔지니어링 금지
- 요청된 것 이상으로 기능 추가/리팩토링 금지
- 변경하지 않은 코드에 독스트링/주석 추가 금지
- 일회성 작업을 위해 유틸리티/추상화 만들지 않기

## 럭키사주 참조 파일

| 용도 | 경로 |
|------|------|
| 결제 확인 로직 | `~/Desktop/lucky-saju/src/app/api/payment/confirm/route.ts` |
| AI 프롬프트 구조 | `~/Desktop/lucky-saju/src/lib/ai/interpreter.ts` |
| 1단계 API | `~/Desktop/lucky-saju/src/app/api/saju/calculate/route.ts` |
| 2단계 API | `~/Desktop/lucky-saju/src/app/api/saju/interpret/route.ts` |
| 결과 페이지 | `~/Desktop/lucky-saju/src/app/service/result/[id]/ResultClient.tsx` |
| 입력 폼 | `~/Desktop/lucky-saju/src/components/saju/BirthDateForm.tsx` |
| 궁합 폼 | `~/Desktop/lucky-saju/src/components/saju/CompatibilityForm.tsx` |
| 서비스 메타 | `~/Desktop/lucky-saju/src/constants/saju.ts` |

## 멀티 클로드 계정 운영

이 프로젝트는 **2개의 Claude 계정**으로 관리됩니다. 럭키사주와 동일한 프로토콜 적용.

### 세션 시작
```bash
git pull
```
- CLAUDE.md 상단 "현재 상태" 확인
- `git status` / `git diff` → 미커밋 변경사항 확인

### 작업 중
- 의미 있는 변경마다 즉시 커밋
- 커밋 전 반드시 빌드 검증
- 큰 작업은 "현재 상태"에 진행률 기록

### 세션 종료
- "현재 상태" 업데이트 → 커밋 + 푸시
