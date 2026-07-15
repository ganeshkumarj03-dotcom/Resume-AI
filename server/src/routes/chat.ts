import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { chatWithAI } from '../services/ai/geminiService';

const router = Router();

// POST /api/chat/message — Send a chat message and get AI response
router.post('/message', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { content, resumeId } = req.body;
    const userId = req.userId!;

    if (!content || !content.trim()) {
      res.status(400).json({ message: 'Message content is required' });
      return;
    }

    // Save user message
    const userMessage = await prisma.chatMessage.create({
      data: {
        userId,
        role: 'user',
        content: content.trim(),
        resumeId: resumeId || null,
      },
    });

    // Get conversation history (last 20 messages for context)
    const history = await prisma.chatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      take: 20,
      select: { role: true, content: true },
    });

    // Get resume context if available
    let resumeContext: string | undefined;
    if (resumeId) {
      const resume = await prisma.resume.findFirst({
        where: { id: resumeId, userId },
        select: { rawText: true },
      });
      resumeContext = resume?.rawText || undefined;
    } else {
      // Use most recent resume
      const latestResume = await prisma.resume.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        select: { rawText: true },
      });
      resumeContext = latestResume?.rawText || undefined;
    }

    // Get AI response
    const aiResponse = await chatWithAI(content.trim(), history, resumeContext);

    // Save AI response
    const assistantMessage = await prisma.chatMessage.create({
      data: {
        userId,
        role: 'assistant',
        content: aiResponse,
        resumeId: resumeId || null,
      },
    });

    res.json({ userMessage, assistantMessage });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ message: 'Failed to process chat message' });
  }
});

// GET /api/chat/history — Get chat history
router.get('/history', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const messages = await prisma.chatMessage.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
    res.json(messages);
  } catch (error) {
    console.error('Chat history error:', error);
    res.status(500).json({ message: 'Failed to fetch chat history' });
  }
});

// DELETE /api/chat/history — Clear chat history
router.delete('/history', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.chatMessage.deleteMany({
      where: { userId: req.userId },
    });
    res.json({ message: 'Chat history cleared' });
  } catch (error) {
    console.error('Clear chat error:', error);
    res.status(500).json({ message: 'Failed to clear chat history' });
  }
});

export default router;
