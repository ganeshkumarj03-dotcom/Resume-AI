import { Router, Response } from 'express';
import multer from 'multer';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { parseResume, detectSections } from '../services/resume/resumeParser';
import { uploadToCloudinary } from '../services/storage/cloudinaryService';
import { analyzeResume } from '../services/ai/geminiService';

const router = Router();

// Multer config — store in memory for processing
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and DOCX files are allowed'));
    }
  },
});

// POST /api/resumes/upload — Upload and analyze resume
router.post('/upload', authenticate, upload.single('resume'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }

    const userId = req.userId!;
    const file = req.file;
    const jobDescription = req.body.jobDescription || null;

    // Determine file type
    const fileType = file.mimetype === 'application/pdf' ? 'PDF' : 'DOCX';

    // Upload to Cloudinary
    let fileUrl = '';
    try {
      fileUrl = await uploadToCloudinary(file.buffer, file.originalname);
    } catch {
      // If Cloudinary fails, use a placeholder URL (dev mode)
      fileUrl = `local://${file.originalname}`;
    }

    // Parse resume text
    const rawText = await parseResume(file.buffer, fileType as 'PDF' | 'DOCX');

    if (!rawText || rawText.trim().length < 50) {
      res.status(400).json({ message: 'Could not extract sufficient text from the file. Please ensure your resume has readable text content.' });
      return;
    }

    // Detect sections
    const sections = detectSections(rawText);

    // Save resume to database
    const resume = await prisma.resume.create({
      data: {
        userId,
        fileName: file.originalname,
        fileUrl,
        fileType: fileType as any,
        fileSize: file.size,
        rawText,
        sections,
      },
    });

    // Run AI analysis
    const aiResult = await analyzeResume(rawText, jobDescription || undefined);

    // Save analysis
    const analysis = await prisma.analysis.create({
      data: {
        resumeId: resume.id,
        userId,
        jobDescription,
        overallScore: aiResult.overallScore,
        atsScore: aiResult.atsScore,
        grammarScore: aiResult.grammarScore,
        technicalScore: aiResult.technicalScore,
        structureScore: aiResult.structureScore,
        designScore: aiResult.designScore,
        jobMatchScore: aiResult.jobMatchScore || null,
        missingKeywords: aiResult.missingKeywords,
        missingSkills: aiResult.missingSkills,
        weakVerbs: aiResult.weakVerbs,
        formattingIssues: aiResult.formattingIssues,
        grammarMistakes: aiResult.grammarMistakes,
        rewrittenSummary: aiResult.rewrittenSummary,
        rewrittenProjects: aiResult.rewrittenProjects,
        rewrittenExp: aiResult.rewrittenExperience,
        achievements: aiResult.achievements,
        recruiterFeedback: aiResult.recruiterFeedback,
        strengths: aiResult.strengths,
        weaknesses: aiResult.weaknesses,
        recommendation: aiResult.recommendation,
      },
    });

    res.status(201).json({
      message: 'Resume uploaded and analyzed successfully',
      resumeId: resume.id,
      analysisId: analysis.id,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Failed to upload and analyze resume' });
  }
});

// GET /api/resumes — List user's resumes
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const resumes = await prisma.resume.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
      include: { analyses: { select: { id: true, overallScore: true, createdAt: true } } },
    });
    res.json(resumes);
  } catch (error) {
    console.error('List resumes error:', error);
    res.status(500).json({ message: 'Failed to fetch resumes' });
  }
});

// GET /api/resumes/analyses — List user's analyses
router.get('/analyses', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const analyses = await prisma.analysis.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
      include: { resume: { select: { id: true, fileName: true, fileType: true } } },
    });

    // Map rewrittenExp to rewrittenExperience for frontend compatibility
    const mapped = analyses.map((a) => ({
      ...a,
      rewrittenExperience: a.rewrittenExp,
    }));

    res.json(mapped);
  } catch (error) {
    console.error('List analyses error:', error);
    res.status(500).json({ message: 'Failed to fetch analyses' });
  }
});

// GET /api/resumes/analysis/:id — Get single analysis
router.get('/analysis/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const analysis = await prisma.analysis.findFirst({
      where: { id: req.params.id as string, userId: req.userId },
      include: { resume: { select: { id: true, fileName: true, fileType: true, fileUrl: true } } },
    });

    if (!analysis) {
      res.status(404).json({ message: 'Analysis not found' });
      return;
    }

    // Map field name for frontend
    res.json({
      ...analysis,
      rewrittenExperience: analysis.rewrittenExp,
    });
  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(500).json({ message: 'Failed to fetch analysis' });
  }
});

// DELETE /api/resumes/analysis/:id — Delete analysis
router.delete('/analysis/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const analysis = await prisma.analysis.findFirst({
      where: { id: req.params.id as string, userId: req.userId },
    });

    if (!analysis) {
      res.status(404).json({ message: 'Analysis not found' });
      return;
    }

    await prisma.analysis.delete({ where: { id: req.params.id as string } });
    res.json({ message: 'Analysis deleted' });
  } catch (error) {
    console.error('Delete analysis error:', error);
    res.status(500).json({ message: 'Failed to delete analysis' });
  }
});

// GET /api/resumes/:id — Get single resume
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const resume = await prisma.resume.findFirst({
      where: { id: req.params.id as string, userId: req.userId },
      include: { analyses: true },
    });

    if (!resume) {
      res.status(404).json({ message: 'Resume not found' });
      return;
    }

    res.json(resume);
  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({ message: 'Failed to fetch resume' });
  }
});

// DELETE /api/resumes/:id — Delete resume
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const resume = await prisma.resume.findFirst({
      where: { id: req.params.id as string, userId: req.userId },
    });

    if (!resume) {
      res.status(404).json({ message: 'Resume not found' });
      return;
    }

    await prisma.resume.delete({ where: { id: req.params.id as string } });
    res.json({ message: 'Resume deleted' });
  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({ message: 'Failed to delete resume' });
  }
});

// GET /api/resumes/:id/download — Download improved resume
router.get('/:id/download', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const resume = await prisma.resume.findFirst({
      where: { id: req.params.id as string, userId: req.userId },
      include: { analyses: { orderBy: { createdAt: 'desc' }, take: 1 } },
    });

    if (!resume) {
      res.status(404).json({ message: 'Resume not found' });
      return;
    }

    const format = (req.query.format as string) || 'pdf';
    const analysis = resume.analyses[0];

    // Build the improved resume text content
    let content = '';
    
    // Header
    content += `==================================================\n`;
    content += `IMPROVED RESUME: ${resume.fileName.replace(/\.[^/.]+$/, "")}\n`;
    content += `==================================================\n\n`;

    if (analysis) {
      // Summary
      if (analysis.rewrittenSummary) {
        content += `PROFESSIONAL SUMMARY\n`;
        content += `---------------------\n`;
        content += `${analysis.rewrittenSummary}\n\n`;
      }

      // Experience
      const rewrittenExp = analysis.rewrittenExp as any;
      if (rewrittenExp && Array.isArray(rewrittenExp) && rewrittenExp.length > 0) {
        content += `PROFESSIONAL EXPERIENCE (IMPROVED BULLETS)\n`;
        content += `-----------------------------------------\n`;
        rewrittenExp.forEach((exp: any) => {
          content += `* Role: ${exp.role || 'Position'}\n`;
          content += `  Original: ${exp.original}\n`;
          content += `  Improved: ${exp.improved}\n\n`;
        });
      }

      // Achievements
      const achievements = analysis.achievements as any;
      if (achievements && Array.isArray(achievements) && achievements.length > 0) {
        content += `SUGGESTED ACHIEVEMENTS & METRICS\n`;
        content += `---------------------------------\n`;
        achievements.forEach((a: string) => {
          content += `* ${a}\n`;
        });
        content += `\n`;
      }

      // Skills
      const missingSkills = analysis.missingSkills as any;
      if (missingSkills && Array.isArray(missingSkills) && missingSkills.length > 0) {
        content += `RECOMMENDED SKILLS TO ADD\n`;
        content += `--------------------------\n`;
        content += `${missingSkills.join(', ')}\n\n`;
      }
    }

    // Append original parsed text for reference
    if (resume.rawText) {
      content += `==================================================\n`;
      content += `ORIGINAL RESUME CONTENT REFERENCE\n`;
      content += `==================================================\n\n`;
      content += resume.rawText;
    }

    // Set headers for download
    const safeFileName = resume.fileName.replace(/\.[^/.]+$/, "");
    const downloadFileName = `Improved_${safeFileName}.${format}`;

    res.setHeader('Content-Disposition', `attachment; filename="${downloadFileName}"`);
    
    if (format === 'docx') {
      // Word can read HTML files with .docx extension and display them beautifully
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; color: #333; }
            h1 { color: #2B6CB0; border-bottom: 2px solid #2B6CB0; padding-bottom: 5px; }
            h2 { color: #4A5568; margin-top: 20px; }
            .section { margin-bottom: 25px; }
            .bullet { margin-left: 20px; margin-bottom: 8px; }
            .original { color: #E53E3E; text-decoration: line-through; font-size: 0.9em; }
            .improved { color: #38A169; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>Improved Resume: ${safeFileName}</h1>
          
          \${analysis?.rewrittenSummary ? \`
            <div class="section">
              <h2>Professional Summary</h2>
              <p>\${analysis.rewrittenSummary}</p>
            </div>
          \` : ''}

          \${(analysis?.rewrittenExp as any)?.length > 0 ? \`
            <div class="section">
              <h2>Professional Experience (AI Enhanced)</h2>
              \${(analysis.rewrittenExp as any).map((exp: any) => \`
                <div style="margin-bottom: 15px;">
                  <strong>\${exp.role || 'Role'}</strong>
                  <div class="bullet"><span class="original">\${exp.original}</span></div>
                  <div class="bullet"><span class="improved">\${exp.improved}</span></div>
                </div>
              \`).join('')}
            </div>
          \` : ''}

          \${(analysis?.achievements as any)?.length > 0 ? \`
            <div class="section">
              <h2>Suggested Achievements (Metric-Driven)</h2>
              <ul>
                \${(analysis.achievements as any).map((a: string) => \`<li>\${a}</li>\`).join('')}
              </ul>
            </div>
          \` : ''}

          \${(analysis?.missingSkills as any)?.length > 0 ? \`
            <div class="section">
              <h2>Recommended Skills to Include</h2>
              <p>\${(analysis.missingSkills as any).join(', ')}</p>
            </div>
          \` : ''}
        </body>
        </html>
      `;
      res.setHeader('Content-Type', 'application/vnd.ms-word');
      res.send(htmlContent);
    } else {
      // For PDF/text, send as a text file for clean reading, or fetch original PDF if it's external
      if (format === 'pdf' && resume.fileUrl && resume.fileUrl.startsWith('http')) {
        try {
          const fileResponse = await fetch(resume.fileUrl);
          const fileBuffer = await fileResponse.arrayBuffer();
          res.setHeader('Content-Type', 'application/pdf');
          res.send(Buffer.from(fileBuffer));
          return;
        } catch (err) {
          console.error('Failed to fetch original PDF from Cloudinary:', err);
        }
      }
      
      // Fallback: send text representation
      res.setHeader('Content-Type', 'text/plain');
      res.send(content);
    }
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: 'Failed to download resume' });
  }
});

export default router;
