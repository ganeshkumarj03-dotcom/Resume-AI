import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Target,
  BookOpen,
  Code,
  Layout,
  Palette,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Download,
  ThumbsUp,
  ThumbsDown,
  Minus,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
} from 'recharts';
import api from '@/lib/api';
import type { Analysis } from '@/types';
import { cn, getScoreColor, getScoreLabel } from '@/lib/utils';

/* ===== Tab Definition ===== */
const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'scores', label: 'Scores' },
  { id: 'issues', label: 'Issues' },
  { id: 'improvements', label: 'Improvements' },
  { id: 'jobmatch', label: 'Job Match' },
  { id: 'download', label: 'Download' },
];

/* ===== Score Ring ===== */
function ScoreRing({ score, size = 120, label }: { score: number; size?: number; label: string }) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--border)" strokeWidth="6" />
          <motion.circle
            cx={size / 2} cy={size / 2} r={radius} fill="none"
            stroke={score >= 80 ? '#00D68F' : score >= 60 ? '#FECA57' : score >= 40 ? '#FF9F43' : '#FF6B6B'}
            strokeWidth="6" strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold text-[var(--text)]" style={{ fontFamily: 'var(--font-mono)' }}>{Math.round(score)}</span>
          <span className="text-[10px] text-[var(--text-secondary)] font-medium">{getScoreLabel(score)}</span>
        </div>
      </div>
      <span className="text-sm font-medium text-[var(--text-secondary)]">{label}</span>
    </div>
  );
}

/* ===== Recommendation Badge ===== */
function RecommendationBadge({ recommendation }: { recommendation: string }) {
  const config: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
    'Strong Yes': { icon: ThumbsUp, color: 'text-green-500', bg: 'bg-green-500/10' },
    'Yes': { icon: ThumbsUp, color: 'text-green-400', bg: 'bg-green-400/10' },
    'Maybe': { icon: Minus, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    'No': { icon: ThumbsDown, color: 'text-red-400', bg: 'bg-red-400/10' },
    'Strong No': { icon: ThumbsDown, color: 'text-red-500', bg: 'bg-red-500/10' },
  };
  const c = config[recommendation] || config['Maybe'];
  const Icon = c.icon;

  return (
    <div className={cn('inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm', c.color, c.bg)}>
      <Icon className="w-4 h-4" />
      {recommendation}
    </div>
  );
}

/* ===== Analysis Page ===== */
export default function AnalysisPage() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: analysis, isLoading } = useQuery<Analysis>({
    queryKey: ['analysis', id],
    queryFn: async () => {
      const { data } = await api.get(`/resumes/analysis/${id}`);
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-[var(--surface)] rounded-lg" />
        <div className="h-64 bg-[var(--surface)] rounded-2xl" />
        <div className="h-96 bg-[var(--surface)] rounded-2xl" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
        <h2 className="text-xl font-bold text-[var(--text)] mb-2">Analysis Not Found</h2>
        <p className="text-[var(--text-secondary)] mb-4">This analysis may have been deleted.</p>
        <Link to="/dashboard" className="text-[var(--color-primary)] hover:underline">Back to Dashboard</Link>
      </div>
    );
  }

  const radarData = [
    { subject: 'Overall', value: analysis.overallScore },
    { subject: 'ATS', value: analysis.atsScore },
    { subject: 'Grammar', value: analysis.grammarScore },
    { subject: 'Technical', value: analysis.technicalScore },
    { subject: 'Structure', value: analysis.structureScore },
    { subject: 'Design', value: analysis.designScore },
  ];

  const scoreCards = [
    { key: 'overall', label: 'Overall Score', score: analysis.overallScore, icon: Target, desc: 'Comprehensive resume quality assessment' },
    { key: 'ats', label: 'ATS Score', score: analysis.atsScore, icon: Target, desc: 'Applicant Tracking System compatibility' },
    { key: 'grammar', label: 'Grammar', score: analysis.grammarScore, icon: BookOpen, desc: 'Spelling, grammar, and writing quality' },
    { key: 'technical', label: 'Technical', score: analysis.technicalScore, icon: Code, desc: 'Technical content and skill representation' },
    { key: 'structure', label: 'Structure', score: analysis.structureScore, icon: Layout, desc: 'Resume organization and section layout' },
    { key: 'design', label: 'Design', score: analysis.designScore, icon: Palette, desc: 'Visual presentation and formatting quality' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/dashboard" className="p-2 rounded-xl hover:bg-[var(--surface-hover)] transition-colors">
          <ArrowLeft className="w-5 h-5 text-[var(--text)]" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text)]">Analysis Results</h1>
          <p className="text-sm text-[var(--text-secondary)]">{analysis.resume?.fileName || 'Resume Analysis'}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] overflow-x-auto">
        {tabs.map((tab) => {
          if (tab.id === 'jobmatch' && !analysis.jobMatchScore) return null;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all',
                activeTab === tab.id
                  ? 'bg-[var(--color-primary)] text-white shadow-md'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Left — Score Rings */}
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <h3 className="font-bold text-lg text-[var(--text)] mb-6">Score Breakdown</h3>
                <div className="grid grid-cols-3 gap-6">
                  {scoreCards.map((s) => (
                    <ScoreRing key={s.key} score={s.score} label={s.label} size={100} />
                  ))}
                </div>
              </div>

              {/* Right — Radar Chart */}
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <h3 className="font-bold text-lg text-[var(--text)] mb-4">Radar Overview</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="var(--border)" />
                    <PolarAngleAxis dataKey="subject" stroke="var(--text-secondary)" fontSize={11} />
                    <Radar dataKey="value" stroke="var(--color-primary)" fill="var(--color-primary)" fillOpacity={0.15} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recruiter Feedback */}
            {analysis.recruiterFeedback && (
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg text-[var(--text)]">Recruiter Feedback</h3>
                  {analysis.recommendation && <RecommendationBadge recommendation={analysis.recommendation} />}
                </div>
                <p className="text-[var(--text-secondary)] leading-relaxed mb-6">
                  {analysis.recruiterFeedback.detailedFeedback}
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-semibold text-green-500 text-sm flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" /> Strengths
                    </h4>
                    <ul className="space-y-1.5">
                      {analysis.strengths?.map((s, i) => (
                        <li key={i} className="text-sm text-[var(--text-secondary)] flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span> {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold text-red-400 text-sm flex items-center gap-2">
                      <XCircle className="w-4 h-4" /> Weaknesses
                    </h4>
                    <ul className="space-y-1.5">
                      {analysis.weaknesses?.map((w, i) => (
                        <li key={i} className="text-sm text-[var(--text-secondary)] flex items-start gap-2">
                          <span className="text-red-400 mt-0.5">•</span> {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Scores Tab */}
        {activeTab === 'scores' && (
          <div className="grid md:grid-cols-2 gap-4">
            {scoreCards.map((s) => (
              <div key={s.key} className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <div className="flex items-center gap-4">
                  <ScoreRing score={s.score} label="" size={80} />
                  <div>
                    <h4 className="font-bold text-[var(--text)]">{s.label}</h4>
                    <p className="text-sm text-[var(--text-secondary)]">{s.desc}</p>
                    <span className={cn('text-sm font-semibold mt-1 inline-block', getScoreColor(s.score))}>
                      {getScoreLabel(s.score)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Issues Tab */}
        {activeTab === 'issues' && (
          <div className="space-y-6">
            {/* Missing Keywords */}
            {analysis.missingKeywords && analysis.missingKeywords.length > 0 && (
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <h3 className="font-bold text-[var(--text)] mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-500" /> Missing Keywords
                </h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.missingKeywords.map((kw, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-full bg-blue-500/10 text-blue-500 text-sm font-medium border border-blue-500/20">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Missing Skills */}
            {analysis.missingSkills && analysis.missingSkills.length > 0 && (
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <h3 className="font-bold text-[var(--text)] mb-4 flex items-center gap-2">
                  <Code className="w-5 h-5 text-purple-500" /> Missing Technical Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.missingSkills.map((skill, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-full bg-purple-500/10 text-purple-500 text-sm font-medium border border-purple-500/20">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Weak Verbs */}
            {analysis.weakVerbs && analysis.weakVerbs.length > 0 && (
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <h3 className="font-bold text-[var(--text)] mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" /> Weak Action Verbs
                </h3>
                <div className="space-y-3">
                  {analysis.weakVerbs.map((v, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-[var(--bg)]">
                      <span className="text-sm text-red-400 line-through font-medium">{v.original}</span>
                      <span className="text-[var(--text-secondary)]">→</span>
                      <span className="text-sm text-green-500 font-medium">{v.suggestion}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Grammar Mistakes */}
            {analysis.grammarMistakes && analysis.grammarMistakes.length > 0 && (
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <h3 className="font-bold text-[var(--text)] mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-rose-500" /> Grammar Issues
                </h3>
                <div className="space-y-3">
                  {analysis.grammarMistakes.map((m, i) => (
                    <div key={i} className="p-3 rounded-xl bg-[var(--bg)]">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-sm text-red-400 line-through">{m.original}</span>
                        <span className="text-[var(--text-secondary)]">→</span>
                        <span className="text-sm text-green-500 font-medium">{m.correction}</span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">{m.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Formatting Issues */}
            {analysis.formattingIssues && analysis.formattingIssues.length > 0 && (
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <h3 className="font-bold text-[var(--text)] mb-4 flex items-center gap-2">
                  <Layout className="w-5 h-5 text-orange-500" /> Formatting Issues
                </h3>
                <div className="space-y-3">
                  {analysis.formattingIssues.map((issue, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg)]">
                      <span className={cn(
                        'px-2 py-0.5 rounded-full text-xs font-medium mt-0.5',
                        issue.severity === 'high' ? 'bg-red-500/10 text-red-500' :
                        issue.severity === 'medium' ? 'bg-amber-500/10 text-amber-500' :
                        'bg-blue-500/10 text-blue-500'
                      )}>
                        {issue.severity}
                      </span>
                      <p className="text-sm text-[var(--text)]">{issue.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No issues */}
            {(!analysis.missingKeywords?.length && !analysis.missingSkills?.length &&
              !analysis.weakVerbs?.length && !analysis.grammarMistakes?.length &&
              !analysis.formattingIssues?.length) && (
              <div className="p-12 rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-center">
                <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h3 className="font-bold text-[var(--text)] text-lg mb-2">Looking Great!</h3>
                <p className="text-[var(--text-secondary)]">No major issues detected in your resume.</p>
              </div>
            )}
          </div>
        )}

        {/* Improvements Tab */}
        {activeTab === 'improvements' && (
          <div className="space-y-6">
            {analysis.rewrittenSummary && (
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <h3 className="font-bold text-[var(--text)] mb-4 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-amber-500" /> Improved Professional Summary
                </h3>
                <p className="text-[var(--text)] leading-relaxed p-4 rounded-xl bg-[var(--color-accent)]/5 border border-[var(--color-accent)]/10">
                  {analysis.rewrittenSummary}
                </p>
              </div>
            )}

            {analysis.rewrittenExperience && analysis.rewrittenExperience.length > 0 && (
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <h3 className="font-bold text-[var(--text)] mb-4 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-purple-500" /> Improved Experience Bullets
                </h3>
                <div className="space-y-4">
                  {analysis.rewrittenExperience.map((exp, i) => (
                    <div key={i} className="p-4 rounded-xl bg-[var(--bg)]">
                      <p className="text-xs text-[var(--text-secondary)] font-medium mb-2">{exp.role}</p>
                      <div className="flex flex-col gap-2">
                        <p className="text-sm text-red-400/80 line-through">{exp.original}</p>
                        <p className="text-sm text-green-500 font-medium">{exp.improved}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {analysis.achievements && analysis.achievements.length > 0 && (
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <h3 className="font-bold text-[var(--text)] mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" /> Suggested Achievement Statements
                </h3>
                <ul className="space-y-2">
                  {analysis.achievements.map((a, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[var(--text)] p-3 rounded-xl bg-green-500/5 border border-green-500/10">
                      <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Job Match Tab */}
        {activeTab === 'jobmatch' && analysis.jobMatchScore != null && (
          <div className="space-y-6">
            <div className="p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-center">
              <h3 className="font-bold text-lg text-[var(--text)] mb-4">Job Match Score</h3>
              <ScoreRing score={analysis.jobMatchScore} size={160} label="" />
              <p className="text-[var(--text-secondary)] mt-4 max-w-md mx-auto">
                Your resume matches <strong className={getScoreColor(analysis.jobMatchScore)}>{Math.round(analysis.jobMatchScore)}%</strong> of the job requirements.
              </p>
            </div>
          </div>
        )}

        {/* Download Tab */}
        {activeTab === 'download' && (
          <div className="p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-center">
            <Download className="w-12 h-12 text-[var(--color-primary)] mx-auto mb-4" />
            <h3 className="font-bold text-xl text-[var(--text)] mb-2">Download Improved Resume</h3>
            <p className="text-[var(--text-secondary)] mb-6 max-w-md mx-auto">
              Download your enhanced resume with AI-powered improvements applied.
            </p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => {
                  const token = localStorage.getItem('accessToken');
                  window.open(`/api/resumes/${analysis.resumeId}/download?format=pdf&token=${token}`, '_blank');
                }}
                className="flex items-center gap-2 px-6 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold rounded-xl transition-all"
              >
                <Download className="w-5 h-5" />
                Download PDF
              </button>
              <button
                onClick={() => {
                  const token = localStorage.getItem('accessToken');
                  window.open(`/api/resumes/${analysis.resumeId}/download?format=docx&token=${token}`, '_blank');
                }}
                className="flex items-center gap-2 px-6 py-3 bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--text)] font-semibold rounded-xl border border-[var(--border)] transition-all"
              >
                <Download className="w-5 h-5" />
                Download DOCX
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
