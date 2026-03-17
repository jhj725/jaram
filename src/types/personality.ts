// ===========================================
// 자람 서비스 타입 정의
// ===========================================

// 서비스 유형
export type ServiceType = 'personality' | 'parent_match' | 'sibling_match' | 'phase';

// 성격 유형 (8가지)
export type PersonalityType =
  | 'explorer'    // 탐험가형
  | 'artist'      // 예술가형
  | 'leader'      // 리더형
  | 'caring'      // 다정이형
  | 'observer'    // 관찰자형
  | 'energizer'   // 에너자이저형
  | 'storyteller' // 이야기꾼형
  | 'solver';     // 문제해결사형

// 성별
export type Gender = 'male' | 'female';

// 아이 정보
export interface ChildInfo {
  name: string;
  birthDate: string; // YYYY-MM-DD
  gender: Gender;
  monthAge?: number; // 자동 계산
}

// 부모 정보 (궁합용)
export interface ParentInfo {
  name: string;
  birthDate: string;
  gender: Gender;
  relation: 'mom' | 'dad';
}

// 성격 질문 답변
export interface PersonalityAnswer {
  questionId: string;
  value: 'A' | 'B'; // 이지선다
}

// 분석 요청 (1단계)
export interface AnalyzeRequest {
  serviceType: ServiceType;
  child: ChildInfo;
  parent?: ParentInfo;       // parent_match 시
  child2?: ChildInfo;        // sibling_match 시
  answers?: PersonalityAnswer[]; // personality, phase 시
}

// 유형 분류 결과
export interface TypeResult {
  primaryType: PersonalityType;
  secondaryType?: PersonalityType;
  traits: {
    curiosity: number;    // 호기심 (0~100)
    empathy: number;      // 공감력
    activity: number;     // 활동성
    creativity: number;   // 창의성
    logic: number;        // 논리력
    sociability: number;  // 사회성
  };
}

// 궁합 결과
export interface MatchResult {
  score: number; // 1~100
  matchType: string; // "천생연분 케미" 등
  highlights: string[];
}

// 템플릿 요약 (무료)
export interface TemplateSummary {
  typeName: string;      // "탐험가형"
  typeEmoji: string;     // "🌟"
  catchphrase: string;   // "세상이 놀이터! 뭐든 직접 해봐야 아는 아이"
  keywords: string[];    // ["호기심", "도전정신", "적극성"]
  shortDesc: string;     // 2~3문장 요약
  luckyColor: string;
  luckyItem: string;
}

// AI 해석 섹션 (유료)
export interface InterpretSection {
  catchphrase: string;
  icon: string;
  title: string;
  content: string;
}

// DB 저장 결과
export interface AnalysisResult {
  id: string;
  service_type: ServiceType;
  child_info: ChildInfo;
  parent_info?: ParentInfo;
  child2_info?: ChildInfo;
  answers?: PersonalityAnswer[];
  personality_type?: PersonalityType;
  type_result?: TypeResult;
  match_result?: MatchResult;
  template_summary?: TemplateSummary;
  sections?: InterpretSection[];
  is_paid: boolean;
  cache_key?: string;
  created_at: string;
}

// API 응답
export interface CalculateResponse {
  id: string;
  serviceType: ServiceType;
  child: ChildInfo;
  personalityType?: PersonalityType;
  typeResult?: TypeResult;
  matchResult?: MatchResult;
  templateSummary: TemplateSummary;
}

export interface InterpretResponse {
  id: string;
  sections: InterpretSection[];
}
