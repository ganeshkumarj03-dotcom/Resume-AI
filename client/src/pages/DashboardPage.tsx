import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  TrendingUp,
  FileText,
  Award,
  Upload,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { DashboardData } from '@/types';
import { formatDate, getScoreColor, formatScore } from '@/lib/utils';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4 },
  }),
};

/* ===== KPI Card Component ===== */
function KPICard({
  icon: Icon,
  label,
  value,
  trend,
  gradient,
  index,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  trend?: string;
  gradient: string;
  index: number;
}) {
  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      initial="hidden"
      animate="visible"
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:shadow-xl hover:shadow-[var(--color-primary)]/5 transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {trend && (
          <span className="flex items-center gap-1 text-xs font-medium text-green-500 bg-green-500/10 px-2 py-1 rounded-full">
            <TrendingUp className="w-3 h-3" />
            {trend}
          </span>
        )}
      </div>
      <p className="text-3xl font-extrabold text-[var(--text)] mb-1" style={{ fontFamily: 'var(--font-mono)' }}>
        {value}
      </p>
      <p className="text-sm text-[var(--text-secondary)]">{label}</p>
    </motion.div>
  );
}

/* ===== Circular Score ===== */
function CircularScore({ score, size = 140 }: { score: number; size?: number }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth="8"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#scoreGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-primary)" />
            <stop offset="50%" stopColor="var(--color-secondary)" />
            <stop offset="100%" stopColor="var(--color-accent)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-extrabold text-[var(--text)]" style={{ fontFamily: 'var(--font-mono)' }}>
          {score}
        </span>
        <span className="text-xs text-[var(--text-secondary)] font-medium">Average</span>
      </div>
    </div>
  );
}

/* ===== Skeleton Loader ===== */
function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-36 rounded-2xl bg-[var(--surface)] border border-[var(--border)]" />
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-80 rounded-2xl bg-[var(--surface)] border border-[var(--border)]" />
        <div className="h-80 rounded-2xl bg-[var(--surface)] border border-[var(--border)]" />
      </div>
    </div>
  );
}

/* ===== Main Dashboard ===== */
export default function DashboardPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard');
      return data;
    },
  });

  // Fallback data for empty state
  const dashboardData: DashboardData = data || {
    totalAnalyses: 0,
    averageScore: 0,
    resumesImproved: 0,
    successRate: 0,
    recentAnalyses: [],
    scoreTrend: [],
  };

  const radarData = dashboardData.recentAnalyses.length > 0
    ? [
        { subject: 'Overall', value: dashboardData.recentAnalyses[0].overallScore },
        { subject: 'ATS', value: dashboardData.recentAnalyses[0].atsScore },
        { subject: 'Grammar', value: dashboardData.recentAnalyses[0].grammarScore },
        { subject: 'Technical', value: dashboardData.recentAnalyses[0].technicalScore },
        { subject: 'Structure', value: dashboardData.recentAnalyses[0].structureScore },
        { subject: 'Design', value: dashboardData.recentAnalyses[0].designScore },
      ]
    : [];

  if (isLoading) return <DashboardSkeleton />;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--text)]">
            Welcome back, {user?.name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Here's an overview of your resume analysis journey.
          </p>
        </div>
        <Link
          to="/dashboard/upload"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:shadow-[var(--color-primary-glow)] transition-all group"
        >
          <Upload className="w-5 h-5" />
          Upload Resume
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          icon={BarChart3}
          label="Total Analyses"
          value={dashboardData.totalAnalyses}
          trend="+12%"
          gradient="from-[var(--color-primary)] to-violet-400"
          index={0}
        />
        <KPICard
          icon={Award}
          label="Average Score"
          value={formatScore(dashboardData.averageScore)}
          trend="+5pts"
          gradient="from-[var(--color-secondary)] to-blue-400"
          index={1}
        />
        <KPICard
          icon={FileText}
          label="Resumes Improved"
          value={dashboardData.resumesImproved}
          gradient="from-[var(--color-accent)] to-emerald-400"
          index={2}
        />
        <KPICard
          icon={Sparkles}
          label="Success Rate"
          value={formatScore(dashboardData.successRate)}
          gradient="from-amber-500 to-orange-400"
          index={3}
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Score Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]"
        >
          <h3 className="font-bold text-lg text-[var(--text)] mb-6">Score Trend</h3>
          {dashboardData.scoreTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={dashboardData.scoreTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '12px',
                    color: 'var(--text)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="var(--color-primary)"
                  strokeWidth={3}
                  dot={{ fill: 'var(--color-primary)', r: 4 }}
                  activeDot={{ r: 6, fill: 'var(--color-primary)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-[var(--text-secondary)]">
              <BarChart3 className="w-12 h-12 mb-3 opacity-30" />
              <p className="font-medium">No data yet</p>
              <p className="text-sm">Upload your first resume to see score trends</p>
            </div>
          )}
        </motion.div>

        {/* Radar Chart or Score Circle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]"
        >
          <h3 className="font-bold text-lg text-[var(--text)] mb-6">Score Breakdown</h3>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="subject" stroke="var(--text-secondary)" fontSize={11} />
                <Radar
                  dataKey="value"
                  stroke="var(--color-primary)"
                  fill="var(--color-primary)"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-64">
              <CircularScore score={0} />
              <p className="text-sm text-[var(--text-secondary)] mt-4">Upload a resume to see your scores</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Analyses */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
          <h3 className="font-bold text-lg text-[var(--text)]">Recent Analyses</h3>
          <Link
            to="/dashboard/history"
            className="text-sm text-[var(--color-primary)] hover:underline font-medium flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {dashboardData.recentAnalyses.length > 0 ? (
          <div className="divide-y divide-[var(--border)]">
            {dashboardData.recentAnalyses.slice(0, 5).map((analysis) => (
              <Link
                key={analysis.id}
                to={`/dashboard/analysis/${analysis.id}`}
                className="flex items-center gap-4 p-4 hover:bg-[var(--surface-hover)] transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-[var(--color-primary)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[var(--text)] truncate">
                    {analysis.resume?.fileName || 'Resume Analysis'}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(analysis.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`text-lg font-bold ${getScoreColor(analysis.overallScore)}`} style={{ fontFamily: 'var(--font-mono)' }}>
                    {Math.round(analysis.overallScore)}%
                  </span>
                  <p className="text-xs text-[var(--text-secondary)]">Overall</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-[var(--text-secondary)]">
            <FileText className="w-12 h-12 mb-3 opacity-30" />
            <p className="font-medium">No analyses yet</p>
            <p className="text-sm mb-4">Upload your first resume to get started</p>
            <Link
              to="/dashboard/upload"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary)] text-white rounded-xl text-sm font-medium hover:bg-[var(--color-primary-hover)] transition-all"
            >
              <Upload className="w-4 h-4" />
              Upload Resume
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}
