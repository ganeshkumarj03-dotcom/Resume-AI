import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Shield, ShieldOff, User } from 'lucide-react';
import api from '@/lib/api';
import type { UserListItem } from '@/types';
import { formatDate, cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  const { data: users = [] } = useQuery<UserListItem[]>({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const { data } = await api.get('/admin/users');
      return data;
    },
  });

  const toggleRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      await api.patch(`/admin/users/${userId}`, { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User role updated');
    },
  });

  const filtered = users.filter(
    (u) =>
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--text)]">User Management</h1>
          <p className="text-[var(--text-secondary)] mt-1">{users.length} total users</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users..."
            className="pl-10 pr-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/50"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">User</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Role</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider hidden md:table-cell">Resumes</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider hidden md:table-cell">Analyses</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider hidden lg:table-cell">Joined</th>
                <th className="text-right px-6 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filtered.map((user) => (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-[var(--surface-hover)] transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-accent)] flex items-center justify-center text-white text-sm font-bold">
                        {(user.name || user.email).charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-[var(--text)] text-sm">{user.name || 'No name'}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      'px-2.5 py-1 rounded-full text-xs font-medium',
                      user.role === 'ADMIN' ? 'bg-amber-500/10 text-amber-500' : 'bg-blue-500/10 text-blue-500'
                    )}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-[var(--text)] hidden md:table-cell">{user.resumeCount}</td>
                  <td className="px-6 py-4 text-sm text-[var(--text)] hidden md:table-cell">{user.analysisCount}</td>
                  <td className="px-6 py-4 text-sm text-[var(--text-secondary)] hidden lg:table-cell">{formatDate(user.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() =>
                        toggleRoleMutation.mutate({
                          userId: user.id,
                          role: user.role === 'ADMIN' ? 'USER' : 'ADMIN',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
                      title={user.role === 'ADMIN' ? 'Remove admin' : 'Make admin'}
                    >
                      {user.role === 'ADMIN' ? <ShieldOff className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
                      {user.role === 'ADMIN' ? 'Remove Admin' : 'Make Admin'}
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-12 text-center text-[var(--text-secondary)]">
            <User className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p>No users found</p>
          </div>
        )}
      </div>
    </div>
  );
}
