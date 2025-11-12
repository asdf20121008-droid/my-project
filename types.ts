
export interface ReportData {
  school: string;
  incidentDate: string;
  location: string;
  victimName?: string; // Added victim name
  bullyingTypes: string[];
  description: string;
  perpetrator: string;
  evidence: { mimeType: string; data: string }[];
  otherBullyingTypeDetail?: string;
}

export interface AnalysisResult {
  actionLevel: '1단계(상담)' | '2단계(학교 연계)' | '3단계(경찰 즉시 연계)'; 
  categories: string[];
  recommendations: string[];
  credibility: '낮음' | '중간' | '높음';
  credibilityReasoning: string;
}

export enum BullyingType {
  PHYSICAL = '신체적 폭력',
  VERBAL = '언어적 폭력',
  CYBER = '사이버 불링',
  OSTRACISM = '따돌림/관계적 괴롭힘',
  PROPERTY = '금품 갈취/재산 피해',
  OTHER = '기타',
}

export interface DiaryEntry {
    id: string;
    date: string; // ISO string
    text: string;
    image?: string; // base64 data URL
}

export interface SubmittedReport {
  id: string;
  status: 'submitted' | 'cancelled';
  submittedAt: string; // ISO string
  reportData: ReportData;
  analysisResult: AnalysisResult;
}
