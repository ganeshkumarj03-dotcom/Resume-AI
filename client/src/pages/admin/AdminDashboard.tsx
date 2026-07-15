import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Users, FileText, BarChart3, Brain } from 'lucide-react';
import api from '@/lib/api';
import type { AdminStats } from '@/types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } }),
};

export default function AdminDashboard() {
  const { data: stats } = useQuery<AdminStats>({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const { data } = await api.get('/admin/stats');
      return data;
    },
  });

  const adminStats = stats || {
    totalUsers: 0,
    activeUsers: 0,
    totalResumes: 0,
    totalAnalyses: 0,
    averageScore: 0,
    aiCallsToday: 0,
  };

  // Mock chart data for admin overview
  const chartData = [
    { day: 'Mon', users: 12, analyses: 24 },
    { day: 'Tue', users: 19, analyses: 35 },
    { day: 'Wed', users: 15, analyses: 28 },
    { day: 'Thu', users: 22, analyses: 42 },
    { day: 'Fri', users: 28, analyses: 55 },
    { day: 'Sat', users: 18, analyses: 33 },
    { day: 'Sun', users: 14, analyses: 21 },
  ];

  const kpis = [
    { icon: Users, label: 'Total Users', value: adminStats.totalUsers, gradient: 'from-[var(--color-primary)] to-violet-400' },
    { icon: FileText, label: 'Total Resumes', value: adminStats.totalResumes, gradient: 'from-[var(--color-secondary)] to-blue-400' },
    { icon: BarChart3, label: 'Total Analyses', value: adminStats.totalAnalyses, gradient: 'from-[var(--color-accent)] to-emerald-400' },
    { icon: Brain, label: 'AI Calls Today', value: adminStats.aiCallsToday, gradient: 'from-amber-500 to-orange-400' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--text)]">Admin Dashboard</h1>
        <p className="text-[var(--text-secondary)] mt-1">Platform overview and management</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, index) => (
          <motion.div
            key={kpi.label}
            variants={fadeUp}
            custom={index}
            initial="hidden"
            animate="visible"
            whileHover={{ y: -4 }}
            className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:shadow-lg transition-all"
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${kpi.gradient} flex items-center justify-center shadow-lg mb-4`}>
              <kpi.icon className="w-6 h-6 text-white" />
            </div>
            <p className="text-3xl font-extrabold text-[var(--text)]" style={{ fontFamily: 'var(--font-mono)' }}>
              {kpi.value.toLocaleString()}
            </p>
            <p className="text-sm text-[var(--text-secondary)]">{kpi.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]"
        >
          <h3 className="font-bold text-lg text-[var(--text)] mb-6 flex items-center gap-2">
            <Users className="w-5 h-5 text-[var(--color-primary)]" />
            User Signups
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text)' }} />
              <Area type="monotone" dataKey="users" stroke="var(--color-primary)" fill="var(--color-primary)" fillOpacity={0.1} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]"
        >
          <h3 className="font-bold text-lg text-[var(--text)] mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[var(--color-accent)]" />
            Resume Analyses
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text)' }} />
              <Area type="monotone" dataKey="analyses" stroke="var(--color-accent)" fill="var(--color-accent)" fillOpacity={0.1} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
}
