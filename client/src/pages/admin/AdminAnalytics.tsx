import { motion } from 'framer-motion';
import { BarChart3, FileText, Brain } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

const weeklyData = [
  { day: 'Mon', uploads: 45, analyses: 38 },
  { day: 'Tue', uploads: 52, analyses: 47 },
  { day: 'Wed', uploads: 38, analyses: 35 },
  { day: 'Thu', uploads: 65, analyses: 58 },
  { day: 'Fri', uploads: 72, analyses: 64 },
  { day: 'Sat', uploads: 33, analyses: 29 },
  { day: 'Sun', uploads: 28, analyses: 22 },
];

const fileTypeData = [
  { name: 'PDF', value: 68, color: '#6C5CE7' },
  { name: 'DOCX', value: 32, color: '#00D2FF' },
];

const scoreDistribution = [
  { range: '0-20', count: 5 },
  { range: '21-40', count: 12 },
  { range: '41-60', count: 28 },
  { range: '61-80', count: 45 },
  { range: '81-100', count: 30 },
];

export default function AdminAnalytics() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--text)]">Analytics</h1>
        <p className="text-[var(--text-secondary)] mt-1">Platform usage and performance metrics</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]"
        >
          <h3 className="font-bold text-lg text-[var(--text)] mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[var(--color-primary)]" />
            Weekly Activity
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text)' }} />
              <Bar dataKey="uploads" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="analyses" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* File Type Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]"
        >
          <h3 className="font-bold text-lg text-[var(--text)] mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[var(--color-secondary)]" />
            File Type Distribution
          </h3>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={fileTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {fileTypeData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-6 mt-2">
            {fileTypeData.map((d) => (
              <div key={d.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-sm text-[var(--text-secondary)]">{d.name} ({d.value}%)</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Score Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] lg:col-span-2"
        >
          <h3 className="font-bold text-lg text-[var(--text)] mb-6 flex items-center gap-2">
            <Brain className="w-5 h-5 text-amber-500" />
            Score Distribution
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={scoreDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="range" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text)' }} />
              <Bar dataKey="count" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
}
