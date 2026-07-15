import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  FileText,
  Sparkles,
  Target,
  Zap,
  Shield,
  BarChart3,
  MessageSquare,
  ArrowRight,
  CheckCircle2,
  Star,
  Moon,
  Sun,
  ChevronDown,
  Upload,
  Brain,
  Download,
  Mail,
} from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';

/* ===== Animation Variants ===== */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6 },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
};

/** Wrapper for scroll-triggered animations */
function AnimatedSection({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ===== Score Demo Data ===== */
const demoScores = [
  { label: 'Overall', score: 82, color: '#6C5CE7' },
  { label: 'ATS', score: 74, color: '#00D2FF' },
  { label: 'Grammar', score: 91, color: '#00D68F' },
  { label: 'Technical', score: 68, color: '#FECA57' },
  { label: 'Structure', score: 85, color: '#FF6B6B' },
  { label: 'Design', score: 77, color: '#A29BFE' },
];

/* ===== Features Data ===== */
const features = [
  {
    icon: Target,
    title: 'ATS Optimization',
    description: 'Analyze your resume against ATS systems and get keyword recommendations to pass screening filters.',
    gradient: 'from-blue-500 to-cyan-400',
  },
  {
    icon: Brain,
    title: 'AI-Powered Analysis',
    description: 'Get deep insights powered by Google Gemini AI across 6 scoring dimensions with actionable feedback.',
    gradient: 'from-purple-500 to-violet-400',
  },
  {
    icon: Sparkles,
    title: 'Smart Rewriting',
    description: 'Automatically rewrite weak bullet points, summaries, and project descriptions for maximum impact.',
    gradient: 'from-amber-500 to-orange-400',
  },
  {
    icon: BarChart3,
    title: 'Job Match Analysis',
    description: 'Compare your resume against any job description and get a detailed match score with gap analysis.',
    gradient: 'from-green-500 to-emerald-400',
  },
  {
    icon: MessageSquare,
    title: 'AI Chat Assistant',
    description: 'Ask questions about your resume and get expert career advice from our AI assistant in real-time.',
    gradient: 'from-pink-500 to-rose-400',
  },
  {
    icon: Shield,
    title: 'Recruiter Feedback',
    description: 'Receive professional recruiter-style evaluation with strengths, weaknesses, and hiring recommendation.',
    gradient: 'from-teal-500 to-cyan-400',
  },
];

/* ===== How It Works Data ===== */
const steps = [
  {
    step: '01',
    icon: Upload,
    title: 'Upload Your Resume',
    description: 'Drag and drop your PDF or DOCX resume. Optionally add a job description for targeted analysis.',
  },
  {
    step: '02',
    icon: Brain,
    title: 'AI Analyzes Everything',
    description: 'Our AI engine scores 6 dimensions, detects issues, and generates professional improvements.',
  },
  {
    step: '03',
    icon: Download,
    title: 'Download & Succeed',
    description: 'Review detailed feedback, apply AI-powered improvements, and download your enhanced resume.',
  },
];

/* ===== Testimonials Data ===== */
const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Software Engineer at Google',
    content: 'RateMyResume AI helped me restructure my resume and land interviews at top tech companies. The ATS optimization was a game-changer.',
    rating: 5,
  },
  {
    name: 'Marcus Johnson',
    role: 'Product Manager at Meta',
    content: 'The AI feedback was incredibly detailed and specific. It caught issues I never would have noticed and suggested powerful action verbs.',
    rating: 5,
  },
  {
    name: 'Priya Sharma',
    role: 'Data Scientist at Amazon',
    content: 'I went from getting zero callbacks to landing 5 interviews in one week after applying the AI suggestions. Absolutely worth it!',
    rating: 5,
  },
];

/* ===== FAQ Data ===== */
const faqs = [
  {
    question: 'How does the AI analysis work?',
    answer: 'Our platform uses Google Gemini AI to analyze your resume across 6 dimensions: Overall Quality, ATS Compatibility, Grammar, Technical Content, Structure, and Design. The AI provides specific, actionable feedback for each dimension.',
  },
  {
    question: 'What file formats are supported?',
    answer: 'We support PDF and DOCX (Microsoft Word) file formats. Maximum file size is 10MB. We extract and parse the text content to provide comprehensive analysis.',
  },
  {
    question: 'Is my resume data secure?',
    answer: 'Absolutely. Your resume data is encrypted in transit and at rest. We never share your data with third parties. Files are securely stored and you can delete them at any time.',
  },
  {
    question: 'How accurate is the ATS score?',
    answer: 'Our ATS analysis checks for common ATS compatibility issues including keyword density, formatting, section headers, and file structure. While no tool can guarantee 100% compatibility with every ATS system, our analysis covers the most common requirements.',
  },
  {
    question: 'Can I compare different versions of my resume?',
    answer: 'Yes! Every analysis is saved to your history, allowing you to track improvements over time and compare scores between different versions of your resume.',
  },
  {
    question: 'Is this service really free?',
    answer: 'Yes, RateMyResume AI is completely free to use. We believe everyone deserves access to professional resume feedback powered by AI.',
  },
];

/* ===== Mini Score Ring Component ===== */
function ScoreRing({ score, color, label, size = 80 }: { score: number; color: string; label: string; size?: number }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth="4"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            whileInView={{ strokeDashoffset: offset }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-bold text-[var(--text)]" style={{ fontFamily: 'var(--font-mono)', fontSize: size * 0.22 }}>
            {score}
          </span>
        </div>
      </div>
      <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
    </div>
  );
}

/* ===== Main Landing Page Component ===== */
export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-[var(--bg)] overflow-hidden">
      {/* ===== Navbar ===== */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[var(--bg)]/80 border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] flex items-center justify-center shadow-md group-hover:shadow-[var(--shadow-glow)] transition-all">
                <FileText className="w-4.5 h-4.5 text-white" />
              </div>
              <span className="font-bold text-lg text-[var(--text)]">
                RateMyResume<span className="text-[var(--color-primary)]">AI</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors">How It Works</a>
              <a href="#testimonials" className="text-sm text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors">Testimonials</a>
              <a href="#faq" className="text-sm text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors">FAQ</a>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl hover:bg-[var(--surface-hover)] transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5 text-[var(--text)]" /> : <Moon className="w-5 h-5 text-[var(--text)]" />}
              </button>
              <Link
                to="/login"
                className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors px-4 py-2"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] px-5 py-2.5 rounded-xl transition-all shadow-md hover:shadow-lg hover:shadow-[var(--color-primary-glow)]"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ===== Hero Section ===== */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 grid-pattern">
        {/* Decorative Blobs */}
        <div className="blob-purple -top-40 -right-40" />
        <div className="blob-cyan top-20 -left-60" />
        <div className="blob-green bottom-0 right-20" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 text-[var(--color-primary)] text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                <span>Powered by Google Gemini AI</span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
                <span className="text-[var(--text)]">Get Your Resume </span>
                <br />
                <span className="gradient-text">Rated, Refined & </span>
                <br />
                <span className="gradient-text">Ready to Hire</span>
              </h1>

              <p className="text-lg md:text-xl text-[var(--text-secondary)] mb-8 max-w-lg leading-relaxed">
                Upload your resume and receive instant AI-powered analysis across 6 dimensions.
                Get recruiter-level feedback, ATS optimization, and smart rewriting — all for free.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:shadow-[var(--color-primary-glow)] transition-all text-base group"
                >
                  Analyze My Resume
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--text)] font-semibold rounded-xl border border-[var(--border)] transition-all text-base"
                >
                  See How It Works
                </a>
              </div>

              <div className="flex items-center gap-6 text-sm text-[var(--text-secondary)]">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--color-accent)]" />
                  <span>100% Free</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--color-accent)]" />
                  <span>No Credit Card</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--color-accent)]" />
                  <span>Instant Results</span>
                </div>
              </div>
            </motion.div>

            {/* Right — Score Demo Card */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut', delay: 0.2 }}
              className="relative"
            >
              <div className="relative bg-[var(--surface)] rounded-2xl border border-[var(--border)] shadow-2xl p-8 animate-float">
                {/* Glow behind card */}
                <div className="absolute -inset-4 bg-gradient-to-br from-[var(--color-primary)]/10 via-transparent to-[var(--color-secondary)]/10 rounded-3xl blur-2xl -z-10" />

                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-bold text-[var(--text)] text-lg">Resume Score</h3>
                    <p className="text-sm text-[var(--text-secondary)]">AI Analysis Preview</p>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-[var(--color-accent)]/10 text-[var(--color-accent)] text-sm font-medium">
                    Live Demo
                  </div>
                </div>

                {/* Score Rings Grid */}
                <div className="grid grid-cols-3 gap-6 mb-6">
                  {demoScores.map((s) => (
                    <ScoreRing key={s.label} score={s.score} color={s.color} label={s.label} />
                  ))}
                </div>

                {/* Quick feedback items */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-green-500/5 border border-green-500/10">
                    <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                    <span className="text-sm text-[var(--text)]">Strong technical skills section detected</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                    <Zap className="w-5 h-5 text-amber-500 shrink-0" />
                    <span className="text-sm text-[var(--text)]">3 weak action verbs need improvement</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                    <Target className="w-5 h-5 text-blue-500 shrink-0" />
                    <span className="text-sm text-[var(--text)]">5 missing keywords for target role</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== Features Section ===== */}
      <section id="features" className="py-20 md:py-32 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-16">
            <motion.div variants={fadeUp} custom={0}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-sm font-medium mb-4">
                <Zap className="w-4 h-4" />
                Features
              </span>
            </motion.div>
            <motion.h2 variants={fadeUp} custom={1} className="text-3xl md:text-4xl font-extrabold text-[var(--text)] mb-4">
              Everything You Need to <span className="gradient-text">Perfect Your Resume</span>
            </motion.h2>
            <motion.p variants={fadeUp} custom={2} className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
              Our AI platform provides comprehensive resume analysis, scoring, and improvement suggestions to help you land your dream job.
            </motion.p>
          </AnimatedSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <AnimatedSection key={feature.title}>
                <motion.div
                  variants={fadeUp}
                  custom={index}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  className="group p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--color-primary)]/30 transition-all duration-300 hover:shadow-xl hover:shadow-[var(--color-primary)]/5 h-full"
                >
                  <div className={cn(
                    'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform',
                    feature.gradient
                  )}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--text)] mb-2">{feature.title}</h3>
                  <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{feature.description}</p>
                </motion.div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ===== How It Works ===== */}
      <section id="how-it-works" className="py-20 md:py-32 relative bg-[var(--surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-16">
            <motion.div variants={fadeUp} custom={0}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-accent)]/10 text-[var(--color-accent)] text-sm font-medium mb-4">
                <Sparkles className="w-4 h-4" />
                How It Works
              </span>
            </motion.div>
            <motion.h2 variants={fadeUp} custom={1} className="text-3xl md:text-4xl font-extrabold text-[var(--text)] mb-4">
              Three Steps to a <span className="gradient-text">Perfect Resume</span>
            </motion.h2>
            <motion.p variants={fadeUp} custom={2} className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
              Our streamlined process makes it incredibly easy to improve your resume in minutes.
            </motion.p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting line (desktop only) */}
            <div className="hidden md:block absolute top-24 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-secondary)] to-[var(--color-accent)]" />

            {steps.map((step, index) => (
              <AnimatedSection key={step.step}>
                <motion.div
                  variants={fadeUp}
                  custom={index}
                  className="relative text-center"
                >
                  <div className="relative z-10 w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] flex items-center justify-center mx-auto mb-6 shadow-xl">
                    <step.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-8 bg-[var(--bg)] rounded-full flex items-center justify-center border-2 border-[var(--color-primary)] text-[var(--color-primary)] font-bold text-sm z-20 -translate-y-3">
                    {step.step}
                  </div>
                  <h3 className="text-xl font-bold text-[var(--text)] mb-3">{step.title}</h3>
                  <p className="text-[var(--text-secondary)] leading-relaxed">{step.description}</p>
                </motion.div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Testimonials ===== */}
      <section id="testimonials" className="py-20 md:py-32 relative">
        <div className="blob-purple top-20 -right-60" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <AnimatedSection className="text-center mb-16">
            <motion.div variants={fadeUp} custom={0}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 text-amber-500 text-sm font-medium mb-4">
                <Star className="w-4 h-4" />
                Testimonials
              </span>
            </motion.div>
            <motion.h2 variants={fadeUp} custom={1} className="text-3xl md:text-4xl font-extrabold text-[var(--text)] mb-4">
              Loved by <span className="gradient-text">Job Seekers Worldwide</span>
            </motion.h2>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, index) => (
              <AnimatedSection key={t.name}>
                <motion.div
                  variants={fadeUp}
                  custom={index}
                  className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:shadow-xl transition-all"
                >
                  <div className="flex items-center gap-1 mb-4">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-[var(--text)] mb-6 leading-relaxed">"{t.content}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-accent)] flex items-center justify-center text-white font-bold text-sm">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--text)] text-sm">{t.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FAQ Section ===== */}
      <section id="faq" className="py-20 md:py-32 bg-[var(--surface)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-16">
            <motion.h2 variants={fadeUp} custom={0} className="text-3xl md:text-4xl font-extrabold text-[var(--text)] mb-4">
              Frequently Asked <span className="gradient-text">Questions</span>
            </motion.h2>
          </AnimatedSection>

          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <AnimatedSection key={index}>
                <motion.div
                  variants={fadeUp}
                  custom={index}
                  className="rounded-xl border border-[var(--border)] overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="flex items-center justify-between w-full p-5 text-left hover:bg-[var(--surface-hover)] transition-colors"
                  >
                    <span className="font-semibold text-[var(--text)] pr-4">{faq.question}</span>
                    <ChevronDown
                      className={cn(
                        'w-5 h-5 text-[var(--text-secondary)] shrink-0 transition-transform duration-200',
                        openFaq === index && 'rotate-180'
                      )}
                    />
                  </button>
                  <motion.div
                    initial={false}
                    animate={{
                      height: openFaq === index ? 'auto' : 0,
                      opacity: openFaq === index ? 1 : 0,
                    }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-[var(--text-secondary)] leading-relaxed">
                      {faq.answer}
                    </p>
                  </motion.div>
                </motion.div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA Section ===== */}
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="blob-purple top-0 left-1/4" />
        <div className="blob-cyan bottom-0 right-1/4" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <AnimatedSection>
            <motion.div variants={scaleIn}>
              <h2 className="text-3xl md:text-5xl font-extrabold text-[var(--text)] mb-6">
                Ready to <span className="gradient-text">Transform Your Resume?</span>
              </h2>
              <p className="text-lg text-[var(--text-secondary)] mb-8 max-w-2xl mx-auto">
                Join thousands of job seekers who have improved their resumes and landed their dream jobs with AI-powered analysis.
              </p>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-10 py-4 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:shadow-[var(--color-primary-glow)] transition-all text-lg group"
              >
                Get Started for Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </AnimatedSection>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="bg-[var(--surface)] border-t border-[var(--border)] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <Link to="/" className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] flex items-center justify-center">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-lg text-[var(--text)]">
                  RateMyResume<span className="text-[var(--color-primary)]">AI</span>
                </span>
              </Link>
              <p className="text-sm text-[var(--text-secondary)] max-w-sm leading-relaxed">
                AI-powered resume analysis and optimization platform. Get your resume rated, refined, and ready to hire — completely free.
              </p>
              <div className="flex items-center gap-3 mt-4">
                <a href="#" className="p-2 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors">
                  <Mail className="w-5 h-5" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-[var(--text)] mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li><a href="#features" className="hover:text-[var(--text)] transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-[var(--text)] transition-colors">How It Works</a></li>
                <li><a href="#testimonials" className="hover:text-[var(--text)] transition-colors">Testimonials</a></li>
                <li><a href="#faq" className="hover:text-[var(--text)] transition-colors">FAQ</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-[var(--text)] mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li><a href="#" className="hover:text-[var(--text)] transition-colors">About</a></li>
                <li><a href="#" className="hover:text-[var(--text)] transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-[var(--text)] transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-[var(--text)] transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[var(--border)] pt-8 text-center text-sm text-[var(--text-secondary)]">
            <p>© {new Date().getFullYear()} RateMyResume AI. All rights reserved. Built with ❤️ and AI.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
