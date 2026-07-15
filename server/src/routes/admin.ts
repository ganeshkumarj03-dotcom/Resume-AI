import { Router, Response } from 'express';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';
import prisma from '../config/database';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// GET /api/admin/stats — Platform statistics
router.get('/stats', async (_req: AuthRequest, res: Response) => {
  try {
    const [totalUsers, totalResumes, totalAnalyses] = await Promise.all([
      prisma.user.count(),
      prisma.resume.count(),
      prisma.analysis.count(),
    ]);

    // Active users = users who have logged in / created content in last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const activeUsers = await prisma.user.count({
      where: { updatedAt: { gte: thirtyDaysAgo } },
    });

    // Average score
    const avgScore = await prisma.analysis.aggregate({
      _avg: { overallScore: true },
    });

    // AI calls today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const aiCallsToday = await prisma.analysis.count({
      where: { createdAt: { gte: todayStart } },
    });

    res.json({
      totalUsers,
      activeUsers,
      totalResumes,
      totalAnalyses,
      averageScore: Math.round(avgScore._avg.overallScore || 0),
      aiCallsToday,
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

// GET /api/admin/users — List all users
router.get('/users', async (_req: AuthRequest, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        _count: {
          select: { resumes: true, analyses: true },
        },
      },
    });

    const mapped = users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      resumeCount: u._count.resumes,
      analysisCount: u._count.analyses,
      createdAt: u.createdAt,
    }));

    res.json(mapped);
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// PATCH /api/admin/users/:id — Update user role
router.patch('/users/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { role } = req.body;

    if (!['USER', 'ADMIN'].includes(role)) {
      res.status(400).json({ message: 'Invalid role' });
      return;
    }

    const user = await prisma.user.update({
      where: { id: req.params.id as string },
      data: { role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    res.json(user);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Failed to update user' });
  }
});

// GET /api/admin/analytics — Analytics data
router.get('/analytics', async (_req: AuthRequest, res: Response) => {
  try {
    // Daily signups for the last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const recentUsers = await prisma.user.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true },
    });

    const recentAnalyses = await prisma.analysis.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true, overallScore: true },
    });

    res.json({
      recentSignups: recentUsers.length,
      recentAnalyses: recentAnalyses.length,
      averageRecentScore: recentAnalyses.length > 0
        ? Math.round(recentAnalyses.reduce((sum, a) => sum + a.overallScore, 0) / recentAnalyses.length)
        : 0,
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    res.status(500).json({ message: 'Failed to fetch analytics' });
  }
});

export default router;
