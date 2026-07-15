import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../config/database';

const router = Router();

// GET /api/dashboard — Get user dashboard data
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    // Get user's analyses
    const analyses = await prisma.analysis.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { resume: { select: { id: true, fileName: true, fileType: true } } },
    });

    const totalAnalyses = analyses.length;
    const averageScore = totalAnalyses > 0
      ? analyses.reduce((sum, a) => sum + a.overallScore, 0) / totalAnalyses
      : 0;

    // Count resumes that improved (have multiple analyses with increasing scores)
    const resumesImproved = analyses.filter((a) => a.overallScore >= 70).length;

    // Success rate = percentage of analyses with score >= 70
    const successRate = totalAnalyses > 0
      ? (resumesImproved / totalAnalyses) * 100
      : 0;

    // Score trend — last 10 analyses
    const scoreTrend = analyses
      .slice(0, 10)
      .reverse()
      .map((a) => ({
        date: new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        score: Math.round(a.overallScore),
      }));

    // Map for frontend compatibility
    const recentAnalyses = analyses.slice(0, 5).map((a) => ({
      ...a,
      rewrittenExperience: a.rewrittenExp,
    }));

    res.json({
      totalAnalyses,
      averageScore: Math.round(averageScore),
      resumesImproved,
      successRate: Math.round(successRate),
      recentAnalyses,
      scoreTrend,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard data' });
  }
});

export default router;
