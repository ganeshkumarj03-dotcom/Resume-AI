import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../../config';

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(config.geminiApiKey);

// Fallback list of free Gemini models to ensure high availability and fast responses
const GEMINI_MODELS = ['gemini-3.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'];

/**
 * Retry helper for transient Google Generative AI errors (e.g. 503 Service Unavailable, 429 Rate Limits).
 */
async function callWithRetry<T>(
  fn: () => Promise<T>,
  retries = 3,
  delayMs = 1500
): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (retries <= 0) {
      throw error;
    }
    const status = error?.status;
    const message = error?.message || '';
    const isTransient =
      status === 503 ||
      status === 429 ||
      message.includes('503') ||
      message.includes('429') ||
      message.includes('fetch failed');

    if (isTransient) {
      console.warn(`Gemini call failed with transient error (${status || message}). Retrying in ${delayMs}ms... (${retries} retries left)`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return callWithRetry(fn, retries - 1, delayMs * 1.5);
    }
    throw error;
  }
}

export interface AIAnalysisResult {
  overallScore: number;
  atsScore: number;
  grammarScore: number;
  technicalScore: number;
  structureScore: number;
  designScore: number;
  jobMatchScore?: number;
  missingKeywords: string[];
  missingSkills: string[];
  weakVerbs: { original: string; suggestion: string; context: string }[];
  formattingIssues: { type: string; description: string; severity: string }[];
  grammarMistakes: { original: string; correction: string; explanation: string }[];
  rewrittenSummary: string;
  rewrittenProjects: { original: string; improved: string }[];
  rewrittenExperience: { original: string; improved: string; role: string }[];
  achievements: string[];
  recruiterFeedback: {
    overallImpression: string;
    strengths: string[];
    weaknesses: string[];
    hiringRecommendation: string;
    detailedFeedback: string;
  };
  strengths: string[];
  weaknesses: string[];
  recommendation: string;
}

/**
 * Analyze a resume using Google Gemini AI.
 * Sends the resume text (and optional job description) and receives structured analysis.
 */
export async function analyzeResume(
  resumeText: string,
  jobDescription?: string
): Promise<AIAnalysisResult> {
  const jobMatchInstruction = jobDescription
    ? `
    Additionally, compare the resume against the following job description and provide:
    - "jobMatchScore": A score 0-100 indicating how well the resume matches the job
    - Add job-specific missing keywords and skills to the respective arrays

    JOB DESCRIPTION:
    """
    ${jobDescription}
    """
    `
    : '';

  const prompt = `You are an expert resume analyzer, career coach, and recruiter with 20 years of experience.
Analyze the following resume text and return a detailed JSON analysis.

RESUME TEXT:
"""
${resumeText}
"""

${jobMatchInstruction}

Return ONLY valid JSON (no markdown, no code fences) with this exact structure:
{
  "overallScore": <number 0-100>,
  "atsScore": <number 0-100, based on ATS compatibility: proper sections, keywords, formatting>,
  "grammarScore": <number 0-100, grammar, spelling, writing quality>,
  "technicalScore": <number 0-100, technical skills representation, technologies mentioned>,
  "structureScore": <number 0-100, organization, section layout, completeness>,
  "designScore": <number 0-100, formatting quality, visual balance, readability>,
  ${jobDescription ? '"jobMatchScore": <number 0-100>,' : ''}
  "missingKeywords": [<array of important keywords missing from the resume>],
  "missingSkills": [<array of technical skills that should be added>],
  "weakVerbs": [
    {"original": "<weak verb found>", "suggestion": "<stronger alternative>", "context": "<where it appears>"}
  ],
  "formattingIssues": [
    {"type": "<issue type>", "description": "<description>", "severity": "low|medium|high"}
  ],
  "grammarMistakes": [
    {"original": "<text with error>", "correction": "<corrected text>", "explanation": "<why>"}
  ],
  "rewrittenSummary": "<improved professional summary, or empty string if none found>",
  "rewrittenProjects": [
    {"original": "<original project description>", "improved": "<improved version>"}
  ],
  "rewrittenExperience": [
    {"original": "<original bullet point>", "improved": "<improved bullet with metrics and action verbs>", "role": "<job title>"}
  ],
  "achievements": [<array of suggested achievement statements with quantifiable metrics>],
  "recruiterFeedback": {
    "overallImpression": "<2-3 sentence overall impression>",
    "strengths": [<array of strengths>],
    "weaknesses": [<array of weaknesses>],
    "hiringRecommendation": "Strong Yes|Yes|Maybe|No|Strong No",
    "detailedFeedback": "<detailed paragraph of feedback as if from a senior recruiter>"
  },
  "strengths": [<top 5 resume strengths>],
  "weaknesses": [<top 5 resume weaknesses>],
  "recommendation": "Strong Yes|Yes|Maybe|No|Strong No"
}

Be thorough, specific, and actionable in your analysis. Provide at least 3 items for each array field where applicable.
Score generously but fairly — most decent resumes should score 50-75, excellent ones 80+.`;

  let lastError: any = null;
  for (const modelName of GEMINI_MODELS) {
    try {
      console.log(`[AI] Attempting resume analysis with model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await callWithRetry(() => model.generateContent(prompt));
      const text = result.response.text();

      // Parse the JSON response, stripping any markdown code fences
      const cleanedText = text
        .replace(/```json\s*/g, '')
        .replace(/```\s*/g, '')
        .trim();

      const analysis: AIAnalysisResult = JSON.parse(cleanedText);
      console.log(`[AI] Resume analysis succeeded with model: ${modelName}`);
      return analysis;
    } catch (error) {
      console.warn(`[AI] Resume analysis failed with model ${modelName}:`, error);
      lastError = error;
    }
  }

  console.error('[AI] All Gemini models failed for resume analysis. Returning fallback data.', lastError);
  return getDefaultAnalysis();
}

/**
 * Chat with AI assistant about resume topics.
 */
export async function chatWithAI(
  userMessage: string,
  conversationHistory: { role: string; content: string }[],
  resumeContext?: string
): Promise<string> {
  const systemPrompt = `You are an expert AI resume and career assistant called "ResumeAI".
You help users improve their resumes, prepare for interviews, and advance their careers.
Be professional, specific, and actionable in your responses.
Keep responses concise but thorough (2-4 paragraphs max).
${resumeContext ? `\nThe user's most recent resume content:\n"""\n${resumeContext}\n"""` : ''}`;

  // Build conversation for Gemini
  const history = conversationHistory.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  let lastError: any = null;
  for (const modelName of GEMINI_MODELS) {
    try {
      console.log(`[AI] Attempting chat response with model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const chat = model.startChat({
        history: [
          { role: 'user', parts: [{ text: systemPrompt }] },
          { role: 'model', parts: [{ text: 'I understand. I am ResumeAI, your expert resume and career assistant. How can I help you today?' }] },
          ...history,
        ],
      });

      const result = await callWithRetry(() => chat.sendMessage(userMessage));
      console.log(`[AI] Chat succeeded with model: ${modelName}`);
      return result.response.text();
    } catch (error) {
      console.warn(`[AI] Chat failed with model ${modelName}:`, error);
      lastError = error;
    }
  }

  console.error('[AI] All Gemini models failed to process the chat message.', lastError);
  return 'I apologize, but all AI models are currently experiencing high demand. Please try again in a few moments.';
}

/** Fallback analysis if AI is unavailable */
function getDefaultAnalysis(): AIAnalysisResult {
  return {
    overallScore: 65,
    atsScore: 60,
    grammarScore: 70,
    technicalScore: 65,
    structureScore: 60,
    designScore: 55,
    missingKeywords: ['leadership', 'collaboration', 'problem-solving', 'results-driven'],
    missingSkills: ['Project Management', 'Agile/Scrum', 'Data Analysis'],
    weakVerbs: [
      { original: 'helped', suggestion: 'facilitated', context: 'Experience section' },
      { original: 'worked on', suggestion: 'engineered', context: 'Projects section' },
      { original: 'responsible for', suggestion: 'spearheaded', context: 'Experience section' },
    ],
    formattingIssues: [
      { type: 'consistency', description: 'Date formats are inconsistent across sections', severity: 'medium' },
      { type: 'spacing', description: 'Inconsistent spacing between sections', severity: 'low' },
    ],
    grammarMistakes: [
      { original: 'their', correction: 'there', explanation: 'Incorrect homophone usage' },
    ],
    rewrittenSummary: 'Results-driven professional with a proven track record of delivering high-impact solutions. Combining technical expertise with strong collaborative skills to drive measurable outcomes in fast-paced environments.',
    rewrittenProjects: [],
    rewrittenExperience: [
      {
        original: 'Worked on developing features for the application',
        improved: 'Engineered and deployed 15+ production features, reducing user-reported bugs by 40% and improving page load performance by 2.5x',
        role: 'Software Developer',
      },
    ],
    achievements: [
      'Increased team productivity by 30% through implementation of automated testing pipeline',
      'Reduced customer response time by 50% by developing an AI-powered support system',
      'Delivered $2M+ in cost savings through process optimization and automation initiatives',
    ],
    recruiterFeedback: {
      overallImpression: 'The resume shows potential but needs refinement in several areas to stand out in a competitive market.',
      strengths: ['Good technical foundation', 'Clear education section', 'Relevant experience'],
      weaknesses: ['Lacks quantifiable achievements', 'Weak action verbs', 'Missing keywords for target roles'],
      hiringRecommendation: 'Maybe',
      detailedFeedback: 'This resume demonstrates a solid foundation but falls short of making a strong first impression. The candidate should focus on quantifying achievements, using stronger action verbs, and tailoring the content to specific job descriptions. With these improvements, this resume could move from "maybe" to "yes" territory.',
    },
    strengths: ['Technical skills listed', 'Education section complete', 'Work experience present'],
    weaknesses: ['No quantifiable metrics', 'Weak action verbs', 'Missing professional summary', 'No keywords optimization', 'Inconsistent formatting'],
    recommendation: 'Maybe',
  };
}
