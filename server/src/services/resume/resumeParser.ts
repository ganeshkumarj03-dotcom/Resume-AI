import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';

/**
 * Extract text from a PDF buffer.
 */
export async function parsePDF(buffer: Buffer): Promise<string> {
  try {
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    const textResult = await parser.getText();
    return textResult.text || '';
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF file');
  }
}

/**
 * Extract text from a DOCX buffer.
 */
export async function parseDOCX(buffer: Buffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
  } catch (error) {
    console.error('DOCX parsing error:', error);
    throw new Error('Failed to parse DOCX file');
  }
}

/**
 * Parse resume file based on its type.
 */
export async function parseResume(buffer: Buffer, fileType: 'PDF' | 'DOCX'): Promise<string> {
  switch (fileType) {
    case 'PDF':
      return parsePDF(buffer);
    case 'DOCX':
      return parseDOCX(buffer);
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
}

/**
 * Normalize sections from extracted text (basic section detection).
 */
export function detectSections(text: string): Record<string, string> {
  const sections: Record<string, string> = {};
  const sectionHeaders = [
    { key: 'contact', patterns: ['contact', 'personal info', 'personal details'] },
    { key: 'summary', patterns: ['summary', 'objective', 'profile', 'about me', 'professional summary'] },
    { key: 'experience', patterns: ['experience', 'work history', 'employment', 'professional experience', 'work experience'] },
    { key: 'education', patterns: ['education', 'academic', 'qualifications', 'academic background'] },
    { key: 'skills', patterns: ['skills', 'technical skills', 'competencies', 'expertise', 'technologies'] },
    { key: 'projects', patterns: ['projects', 'portfolio', 'personal projects', 'key projects'] },
    { key: 'certifications', patterns: ['certifications', 'certificates', 'licenses', 'credentials'] },
    { key: 'awards', patterns: ['awards', 'achievements', 'honors', 'recognitions'] },
    { key: 'languages', patterns: ['languages', 'language proficiency'] },
  ];

  const lines = text.split('\n');
  let currentSection = 'header';
  let currentContent: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check if this line is a section header
    const matchedSection = sectionHeaders.find((sh) =>
      sh.patterns.some((p) => trimmed.toLowerCase().includes(p) && trimmed.length < 50)
    );

    if (matchedSection) {
      // Save previous section
      if (currentContent.length > 0) {
        sections[currentSection] = currentContent.join('\n').trim();
      }
      currentSection = matchedSection.key;
      currentContent = [];
    } else {
      currentContent.push(trimmed);
    }
  }

  // Save last section
  if (currentContent.length > 0) {
    sections[currentSection] = currentContent.join('\n').trim();
  }

  return sections;
}
