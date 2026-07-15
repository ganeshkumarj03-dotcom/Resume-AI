import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { useMutation } from '@tanstack/react-query';
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  Loader2,
  Sparkles,
  Briefcase,
} from 'lucide-react';
import api from '@/lib/api';
import { formatFileSize, isValidResumeFile, MAX_FILE_SIZE } from '@/lib/utils';
import { toast } from 'sonner';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [showJD, setShowJD] = useState(false);
  const navigate = useNavigate();

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: (data) => {
      toast.success('Resume uploaded and analyzed successfully!');
      navigate(`/dashboard/analysis/${data.analysisId}`);
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Upload failed. Please try again.';
      toast.error(message);
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const uploadedFile = acceptedFiles[0];
    if (!uploadedFile) return;

    if (!isValidResumeFile(uploadedFile)) {
      toast.error('Please upload a PDF or DOCX file');
      return;
    }

    if (uploadedFile.size > MAX_FILE_SIZE) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setFile(uploadedFile);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: MAX_FILE_SIZE,
  });

  const handleUpload = () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    if (jobDescription.trim()) {
      formData.append('jobDescription', jobDescription);
    }
    uploadMutation.mutate(formData);
  };

  const isUploading = uploadMutation.isPending;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--text)]">
          Upload Your Resume
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Upload a PDF or DOCX file and our AI will analyze it across 6 dimensions.
        </p>
      </div>

      {/* Drop Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div
          {...getRootProps()}
          className={`relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ${
            isDragActive
              ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/5'
              : file
              ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/5'
              : 'border-[var(--border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--surface)]'
          }`}
        >
          <input {...getInputProps()} />

          <AnimatePresence mode="wait">
            {file ? (
              <motion.div
                key="file"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent)]/10 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8 text-[var(--color-accent)]" />
                </div>
                <p className="font-semibold text-[var(--text)] text-lg mb-1">{file.name}</p>
                <p className="text-sm text-[var(--text-secondary)] mb-4">{formatFileSize(file.size)}</p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm text-[var(--color-danger)] hover:bg-red-500/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Remove
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary)]/10 flex items-center justify-center mb-4">
                  <Upload className="w-8 h-8 text-[var(--color-primary)]" />
                </div>
                <p className="font-semibold text-[var(--text)] text-lg mb-1">
                  {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
                </p>
                <p className="text-sm text-[var(--text-secondary)] mb-4">
                  or click to browse • PDF, DOCX up to 10MB
                </p>
                <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                  <span className="flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" /> PDF
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" /> DOCX
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Optional Job Description */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <button
          onClick={() => setShowJD(!showJD)}
          className="flex items-center gap-2 text-sm font-medium text-[var(--color-primary)] hover:underline mb-3"
        >
          <Briefcase className="w-4 h-4" />
          {showJD ? 'Hide' : 'Add'} Job Description (Optional)
        </button>

        <AnimatePresence>
          {showJD && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                <p className="text-sm text-[var(--text-secondary)] mb-3">
                  Paste a job description to get a targeted Job Match Score with keyword gap analysis.
                </p>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description here..."
                  rows={6}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/50 focus:border-[var(--color-primary)] transition-all resize-none"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Upload Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <button
          onClick={handleUpload}
          disabled={!file || isUploading}
          className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:shadow-[var(--color-primary-glow)] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-lg"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              Analyzing Your Resume...
            </>
          ) : (
            <>
              <Sparkles className="w-6 h-6" />
              Analyze Resume with AI
            </>
          )}
        </button>

        {isUploading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-4 rounded-xl bg-[var(--color-primary)]/5 border border-[var(--color-primary)]/20"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-2 h-2 rounded-full bg-[var(--color-primary)] animate-pulse" />
              <span className="text-sm font-medium text-[var(--text)]">AI is analyzing your resume...</span>
            </div>
            <div className="space-y-2 text-xs text-[var(--text-secondary)]">
              <p>📄 Extracting content and sections</p>
              <p>📊 Scoring across 6 dimensions</p>
              <p>🔍 Detecting issues and improvements</p>
              <p>✍️ Generating professional rewrites</p>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Info Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { icon: '🎯', title: '6 Score Dimensions', desc: 'Overall, ATS, Grammar, Technical, Structure, Design' },
          { icon: '🔍', title: 'Issue Detection', desc: 'Missing keywords, weak verbs, formatting problems' },
          { icon: '✨', title: 'AI Improvements', desc: 'Rewritten bullet points, summaries, and descriptions' },
        ].map((item) => (
          <div
            key={item.title}
            className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-center"
          >
            <div className="text-2xl mb-2">{item.icon}</div>
            <h4 className="font-semibold text-[var(--text)] text-sm mb-1">{item.title}</h4>
            <p className="text-xs text-[var(--text-secondary)]">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
