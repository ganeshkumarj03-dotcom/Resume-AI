import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { FileText, Clock, Trash2, Search, ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import type { Analysis } from '@/types';
import { formatDate, getScoreColor } from '@/lib/utils';
import { useState } from 'react';
import { toast } from 'sonner';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export default function HistoryPage() {
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  const { data: analyses = [], isLoading } = useQuery<Analysis[]>({
    queryKey: ['analyses'],
    queryFn: async () => {
      const { data } = await api.get('/resumes/analyses');
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/resumes/analysis/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analyses'] });
      toast.success('Analysis deleted');
    },
  });

  const filtered = analyses.filter((a) =>
    (a.resume?.fileName || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--text)]">Analysis History</h1>
          <p className="text-[var(--text-secondary)] mt-1">View and compare all your resume analyses.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by filename..."
            className="pl-10 pr-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] text-sm placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/50 w-full md:w-64"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-[var(--surface)] border border-[var(--border)] animate-pulse" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((analysis, index) => (
            <motion.div
              key={analysis.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-4 p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:shadow-lg hover:shadow-[var(--color-primary)]/5 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6 text-[var(--color-primary)]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[var(--text)] truncate">
                  {analysis.resume?.fileName || 'Resume Analysis'}
                </p>
                <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1 mt-1">
                  <Clock className="w-3 h-3" />
                  {formatDate(analysis.createdAt)}
                </p>
              </div>

              <div className="hidden md:flex items-center gap-4 text-center">
                {[
                  { label: 'Overall', value: analysis.overallScore },
                  { label: 'ATS', value: analysis.atsScore },
                  { label: 'Grammar', value: analysis.grammarScore },
                ].map((s) => (
                  <div key={s.label}>
                    <p className={`text-lg font-bold ${getScoreColor(s.value)}`} style={{ fontFamily: 'var(--font-mono)' }}>
                      {Math.round(s.value)}
                    </p>
                    <p className="text-[10px] text-[var(--text-secondary)]">{s.label}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/dashboard/analysis/${analysis.id}`}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary-hover)] transition-all opacity-0 group-hover:opacity-100"
                >
                  View <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={() => deleteMutation.mutate(analysis.id)}
                  className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="p-16 rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-center">
          <FileText className="w-12 h-12 text-[var(--text-secondary)] mx-auto mb-4 opacity-30" />
          <h3 className="font-bold text-[var(--text)] text-lg mb-2">No Analyses Found</h3>
          <p className="text-[var(--text-secondary)] mb-4">Upload a resume to start your first analysis.</p>
          <Link
            to="/dashboard/upload"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary)] text-white rounded-xl text-sm font-medium hover:bg-[var(--color-primary-hover)] transition-all"
          >
            Upload Resume
          </Link>
        </div>
      )}
    </div>
  );
}
