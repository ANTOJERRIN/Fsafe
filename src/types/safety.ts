export type AppPage =
  | 'home'
  | 'dashboard'
  | 'sms'
  | 'internship'
  | 'email'
  | 'emergency'
  | 'quiz';

export type RiskLevel = 'Low' | 'Medium' | 'High';

export type AnalysisSource = 'ai-assisted' | 'rule-based-fallback';

export interface SmsAnalysisResult {
  riskLevel: RiskLevel;
  indicators: string[];
  explanation: string;
  recommendedActions: string[];
  uncertaintyNote: string;
  analysisSource: AnalysisSource;
  fallbackNotice?: string;
}

export interface InternshipInput {
  companyName: string;
  recruiterName: string;
  role: string;
  stipend: string;
  fee: string;
  email: string;
  websiteLink: string;
  description: string;
}

export interface InternshipAnalysisResult {
  riskLevel: RiskLevel;
  warningSigns: string[];
  verifiedInfo: string[];
  explanation: string;
  verificationChecklist: string[];
  recommendedActions: string[];
  uncertaintyNote: string;
  analysisSource: AnalysisSource;
  fallbackNotice?: string;
}

export interface EmailInput {
  senderEmail: string;
  subject: string;
  content: string;
  links: string;
}

export interface EmailAnalysisResult {
  riskLevel: RiskLevel;
  suspiciousPatterns: string[];
  explanation: string;
  recommendedActions: string[];
  uncertaintyNote: string;
  analysisSource: AnalysisSource;
  fallbackNotice?: string;
}

export type QuizCategory =
  | 'Phishing'
  | 'Password Safety'
  | 'Online Scams'
  | 'Social Media Safety'
  | 'Internship Fraud'
  | 'Cybersecurity Basics';

export type QuizDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface QuizGenerateResponse {
  category: QuizCategory;
  difficulty: QuizDifficulty;
  questions: QuizQuestion[];
  analysisSource: AnalysisSource;
  fallbackNotice?: string;
}

export interface ActivityRecord {
  id: string;
  module: 'sms' | 'internship' | 'email';
  title: string;
  summary: string;
  riskLevel: RiskLevel;
  timestamp: string;
  isDemo?: boolean;
}

export interface QuizAttempt {
  id: string;
  category: QuizCategory;
  difficulty: QuizDifficulty;
  score: number;
  total: number;
  percentage: number;
  timestamp: string;
  isDemo?: boolean;
}

export interface EmergencyContact {
  id: string;
  label: string;
  category: 'university' | 'national';
  phone: string;
  isPlaceholder: boolean;
  description: string;
  availability: string;
}
