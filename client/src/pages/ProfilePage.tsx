import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { User, Mail, Calendar, Shield } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--text)]">Profile</h1>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border)]"
      >
        {/* Avatar */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-accent)] flex items-center justify-center text-white text-3xl font-bold shadow-xl mb-4">
            {user?.name?.charAt(0) || user?.email?.charAt(0) || '?'}
          </div>
          <h2 className="text-xl font-bold text-[var(--text)]">{user?.name || 'User'}</h2>
          <p className="text-sm text-[var(--text-secondary)]">{user?.email}</p>
        </div>

        {/* Info Cards */}
        <div className="space-y-3">
          <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--bg)]">
            <User className="w-5 h-5 text-[var(--color-primary)]" />
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Full Name</p>
              <p className="font-medium text-[var(--text)]">{user?.name || 'Not set'}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--bg)]">
            <Mail className="w-5 h-5 text-[var(--color-secondary)]" />
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Email</p>
              <p className="font-medium text-[var(--text)]">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--bg)]">
            <Shield className="w-5 h-5 text-[var(--color-accent)]" />
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Role</p>
              <p className="font-medium text-[var(--text)]">{user?.role === 'ADMIN' ? 'Administrator' : 'User'}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--bg)]">
            <Calendar className="w-5 h-5 text-amber-500" />
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Member Since</p>
              <p className="font-medium text-[var(--text)]">{user?.createdAt ? formatDate(user.createdAt) : 'N/A'}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
