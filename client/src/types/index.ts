// ===== User Types =====
export interface User {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

// ===== Resume Types =====
export interface Resume {
  id: string;
  userId: string;
  fileName: string;
  fileUrl: string;
  fileType: 'PDF' | 'DOCX';
  fileSize: number;
  rawText: string | null;
  sections: ResumeSections | null;
  createdAt: string;
  analyses?: Analysis[];
}

export interface ResumeSections {
  contact?: ContactInfo;
  summary?: string;
  experience?: ExperienceItem[];
  education?: EducationItem[];
  skills?: string[];
  projects?: ProjectItem[];
  certifications?: string[];
  languages?: string[];
  awards?: string[];
}

export interface ContactInfo {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  website?: string;
}

export interface ExperienceItem {
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  bullets: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  location?: string;
  graduationDate?: string;
  gpa?: string;
}

export interface ProjectItem {
  name: string;
  description: string;
  technologies?: string[];
  link?: string;
}

// ===== Analysis Types =====
export interface Analysis {
  id: string;
  resumeId: string;
  userId: string;
  jobDescription: string | null;
  overallScore: number;
  atsScore: number;
  grammarScore: number;
  technicalScore: number;
  structureScore: number;
  designScore: number;
  jobMatchScore: number | null;
  missingKeywords: string[];
  missingSkills: string[];
  weakVerbs: WeakVerb[];
  formattingIssues: FormattingIssue[];
  grammarMistakes: GrammarMistake[];
  rewrittenSummary: string | null;
  rewrittenProjects: RewrittenProject[];
  rewrittenExperience: RewrittenExperience[];
  achievements: string[];
  recruiterFeedback: RecruiterFeedback | null;
  strengths: string[];
  weaknesses: string[];
  recommendation: string | null;
  createdAt: string;
  resume?: Resume;
}

export interface WeakVerb {
  original: string;
  suggestion: string;
  context: string;
}

export interface FormattingIssue {
  type: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
}

export interface GrammarMistake {
  original: string;
  correction: string;
  explanation: string;
}

export interface RewrittenProject {
  original: string;
  improved: string;
}

export interface RewrittenExperience {
  original: string;
  improved: string;
  role: string;
}

export interface RecruiterFeedback {
  overallImpression: string;
  strengths: string[];
  weaknesses: string[];
  hiringRecommendation: 'Strong Yes' | 'Yes' | 'Maybe' | 'No' | 'Strong No';
  detailedFeedback: string;
}

// ===== Score Dimension =====
export interface ScoreDimension {
  name: string;
  score: number;
  description: string;
  key: string;
}

// ===== Chat Types =====
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  resumeId?: string;
  createdAt: string;
}

// ===== Admin Types =====
export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalResumes: number;
  totalAnalyses: number;
  averageScore: number;
  aiCallsToday: number;
}

export interface UserListItem {
  id: string;
  email: string;
  name: string | null;
  role: 'USER' | 'ADMIN';
  resumeCount: number;
  analysisCount: number;
  createdAt: string;
}

// ===== API Response Types =====
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ===== Dashboard Types =====
export interface DashboardData {
  totalAnalyses: number;
  averageScore: number;
  resumesImproved: number;
  successRate: number;
  recentAnalyses: Analysis[];
  scoreTrend: ScoreTrendPoint[];
}

export interface ScoreTrendPoint {
  date: string;
  score: number;
}
