import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileSearch,
  Upload,
  BarChart3,
  CheckCircle2,
  Lightbulb,
  Edit3,
  Download,
  Lock,
  Sparkles,
  Loader2,
  AlertTriangle,
  Trash2,
  FileText,
  ShieldCheck,
  Link as LinkIcon,
  Copy,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { API_CONFIG } from '../config/api';
import SimpleFooter from '../components/SimpleFooter';
import type { AnalysisResponse, DeleteResponse, GenerateResponse } from '../types/ats';

const ATS_API_BASE = import.meta.env.VITE_ATS_API_URL || '/ats-api';
const JOBGUARD_API_BASE = import.meta.env.VITE_JOBGUARD_API_URL || '/jobguard-api';

function formatCleanJd(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/([a-z0-9)])(Role Overview|Key Responsibilities|Responsibilities|Requirements|Preferred Qualifications|Required Qualifications|What You[’']ll Gain|Benefits|Location|Timings|Duration|Stipend|Salary):/gi, '$1\n\n$2:')
    .replace(/(Role Overview|Key Responsibilities|Responsibilities|Requirements|Preferred Qualifications|Required Qualifications|About the Role|Job Description):(\S)/gi, '$1:\n$2')
    .replace(/\s*[✔✓•●▪]\s*/g, '\n- ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

type TabKey = 'upload' | 'analysis' | 'evidence' | 'improve' | 'editor' | 'export' | 'privacy';

const DEMO_JD = `Senior Backend & ML Engineer (Python / FastAPI)

Required Qualifications
- 3+ years of software or ML engineering experience in Python.
- Strong production experience with FastAPI and REST APIs.
- Solid proficiency with PostgreSQL, SQL, and Docker.
- Hands-on experience building ML pipelines with scikit-learn and pandas.
- Experience deploying services on Kubernetes.
- Bachelor's degree in Computer Science or equivalent field.

Preferred Qualifications
- Familiarity with MLflow and LightGBM.
- AWS certification.

Key Responsibilities
- Design, build, and optimize low-latency Python REST APIs and microservices.
- Build reproducible ML evaluation and calibration pipelines.
- Maintain automated CI/CD workflows and unit/integration test suites.`;

const DEMO_RESUME_TXT = `Alex Morgan (Synthetic Demo)
alex.morgan.demo@example.invalid | +1-555-010-2026 | Austin, TX

SUMMARY
Backend and Machine Learning Engineer with 3+ years building Python REST APIs and CPU-efficient NLP pipelines.

EXPERIENCE
Software Engineer | Northstar Analytics | Jan 2024 - Present
- Built FastAPI microservices serving 120 requests/sec with PostgreSQL and Docker, reducing p95 latency by 35%.
- Designed scikit-learn text classification pipelines with grouped cross-validation and calibration.
- Automated CI/CD test suites using GitHub Actions and pytest, raising test coverage to 88%.

Junior Data Engineer | Clearpath Systems | Jun 2022 - Dec 2023
- Developed Python ETL scripts in pandas processing 250,000 daily records with automated schema validation.

EDUCATION
B.S. in Computer Science | State Technical University | 2018 - 2022

SKILLS
Python, FastAPI, PostgreSQL, SQL, Docker, scikit-learn, pandas, Git, GitHub Actions, REST APIs, pytest`;

const AtsAnalyzer: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navState = location.state as { jdText?: string; jobTitle?: string } | null;

  const [activeTab, setActiveTab] = useState<TabKey>('upload');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdUrl, setJdUrl] = useState('');
  const [fetchingJdUrl, setFetchingJdUrl] = useState(false);
  const [jdText, setJdText] = useState(navState?.jdText ? formatCleanJd(navState.jdText) : '');
  const [saveResume, setSaveResume] = useState(true);

  const fetchJdFromLink = async (overrideUrl?: string) => {
    const rawUrl = (overrideUrl ?? jdUrl).trim();
    if (!rawUrl) {
      toast.error('Please enter a valid job posting URL.');
      return;
    }
    const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    setFetchingJdUrl(true);
    setError(null);
    try {
      const resp = await fetch(`${JOBGUARD_API_BASE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalizedUrl }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.detail || 'Failed to fetch job link.');
      }
      if (data.is_job_posting === false || data.classification === 'NOT A JOB POSTING') {
        throw new Error(
          data.explanation || 'This URL does not appear to be a job posting. Please paste a real job link.'
        );
      }
      const ext = data.extracted_data;
      if (!ext) {
        throw new Error('Could not extract job description from this URL. Please paste the JD text manually.');
      }

      const headerLines = [
        ext.title ? `Role: ${ext.title}` : '',
        ext.company ? `Company: ${ext.company}` : '',
        ext.location ? `Location: ${ext.location}` : '',
        ext.employment_type ? `Type: ${ext.employment_type}` : '',
        ext.salary ? `Compensation: ${ext.salary}` : '',
        ext.duration ? `Duration: ${ext.duration}` : '',
        ext.experience ? `Experience: ${ext.experience}` : '',
      ].filter(Boolean);

      const sectionBlocks: string[] = [];
      if (Array.isArray(ext.sections) && ext.sections.length > 0) {
        for (const sec of ext.sections) {
          const block: string[] = [];
          if (sec.heading) block.push(sec.heading);
          if (Array.isArray(sec.paragraphs) && sec.paragraphs.length > 0) {
            block.push(...sec.paragraphs);
          }
          if (Array.isArray(sec.bullets) && sec.bullets.length > 0) {
            block.push(...sec.bullets.map((b: string) => `- ${b}`));
          }
          if (block.length > 0) sectionBlocks.push(block.join('\n'));
        }
      } else if (ext.job_description || ext.meta_description) {
        sectionBlocks.push(formatCleanJd(ext.job_description || ext.meta_description));
      }

      const formatted = [headerLines.join('\n'), ...sectionBlocks].filter(Boolean).join('\n\n').trim();
      if (!formatted || formatted.length < 40) {
        throw new Error('The job page did not contain enough readable description text. Please paste the JD manually.');
      }
      setJdText(formatted);
      toast.success(`Extracted formatted Job Description${ext.title ? ` for "${ext.title}"` : ''}!`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to extract job description from link.';
      setError(msg);
      toast.error(msg);
    } finally {
      setFetchingJdUrl(false);
    }
  };

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);

  const [confirmedSkills, setConfirmedSkills] = useState<string[]>([]);
  const [summaryOverride, setSummaryOverride] = useState('');
  const [userApproved, setUserApproved] = useState(false);
  const [outputFormat, setOutputFormat] = useState<'latex' | 'docx' | 'pdf'>('latex');
  const [generated, setGenerated] = useState<GenerateResponse | null>(null);
  const [deleteResult, setDeleteResult] = useState<DeleteResponse | null>(null);
  const [bulletInput, setBulletInput] = useState('');
  const [bulletLoading, setBulletLoading] = useState(false);
  const [bulletResult, setBulletResult] = useState<{
    provider: string;
    promptVersion: string;
    rewritten_bullets: string[];
    matched_keywords: string[];
    tip: string;
  } | null>(null);

  const runGeminiBulletOptimizer = async () => {
    if (!bulletInput.trim() || !jdText.trim()) {
      toast.error('Enter at least one resume bullet and ensure a Job Description is loaded.');
      return;
    }
    setBulletLoading(true);
    try {
      const resp = await fetch(`${API_CONFIG.BASE_URL}/ai/optimize-bullets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bullets: bulletInput,
          jobDescription: jdText,
          promptVersion: 'v2_optimized',
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        throw new Error(json.error || 'Gemini optimization failed');
      }
      setBulletResult({
        provider: json.provider,
        promptVersion: json.promptVersion,
        rewritten_bullets: json.data.rewritten_bullets || [],
        matched_keywords: json.data.matched_keywords || [],
        tip: json.data.tip || '',
      });
      toast.success(
        json.provider === 'gemini'
          ? 'Rewritten with Gemini AI (v2 Prompt)!'
          : 'Rewritten (configure GEMINI_API_KEY for live Gemini AI)'
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to optimize bullets');
    } finally {
      setBulletLoading(false);
    }
  };

  useEffect(() => {
    if (navState?.jdText) {
      setJdText(navState.jdText);
      toast.success(
        navState.jobTitle
          ? `Loaded job description for "${navState.jobTitle}"`
          : 'Loaded job description into ATS Analyzer'
      );
    }
  }, [navState?.jdText, navState?.jobTitle]);

  const loadSyntheticDemo = () => {
    const file = new File([DEMO_RESUME_TXT], 'synthetic_demo_resume.txt', { type: 'text/plain' });
    setResumeFile(file);
    setJdText(DEMO_JD);
    setError(null);
    setActiveTab('upload');
    toast.success('Loaded synthetic demo resume & job description');
  };

  const runAnalysis = async () => {
    if (!resumeFile) {
      setError('Please upload a PDF, DOCX, or TXT resume (or click Load Demo).');
      return;
    }
    if (!jdText.trim()) {
      setError('Please paste a job description.');
      return;
    }
    setLoading(true);
    setError(null);
    setDeleteResult(null);
    setGenerated(null);

    try {
      const form = new FormData();
      form.append('file', resumeFile);
      form.append('jd_text', jdText);
      form.append('save_resume', String(saveResume));

      const resp = await fetch(`${ATS_API_BASE}/api/v1/analyses`, {
        method: 'POST',
        body: form,
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.detail || 'Analysis request failed.');
      }
      setAnalysis(data as AnalysisResponse);
      setConfirmedSkills([]);
      setUserApproved(false);
      setActiveTab('analysis');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach ATS Analyzer backend on port 8001.'
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleConfirmedSkill = (skill: string) => {
    setConfirmedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const runRegenerate = async () => {
    if (!analysis?.resume_id) return;
    if (!userApproved) {
      setError('Please confirm the truthfulness checkbox before generating a revised resume.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`${ATS_API_BASE}/api/v1/resumes/${analysis.resume_id}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          output_format: outputFormat,
          user_confirmed_skills: confirmedSkills,
          approved_summary_override: summaryOverride.trim() || null,
          user_approved: userApproved,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.detail || 'Resume generation failed.');
      }
      setGenerated(data as GenerateResponse);
      setActiveTab('export');
      toast.success('Revised resume generated!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error generating resume.');
    } finally {
      setLoading(false);
    }
  };

  const downloadGeneratedFile = () => {
    if (!generated) return;
    const binary = atob(generated.file_base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const mimeMap = {
      latex: 'application/x-tex',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      pdf: 'application/pdf',
    };
    const blob = new Blob([bytes], { type: mimeMap[generated.output_format] });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = generated.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const runDeleteResume = async () => {
    if (!analysis?.resume_id) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`${ATS_API_BASE}/api/v1/resumes/${analysis.resume_id}`, {
        method: 'DELETE',
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.detail || 'Deletion failed.');
      }
      setDeleteResult(data as DeleteResponse);
      setAnalysis(null);
      setGenerated(null);
      toast.success('Saved resume and analyses permanently deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected deletion error.');
    } finally {
      setLoading(false);
    }
  };

  const tabs: Array<{
    key: TabKey;
    label: string;
    icon: React.ReactNode;
    disabled?: boolean;
  }> = [
    { key: 'upload', label: 'Upload', icon: <Upload className="w-4 h-4" /> },
    { key: 'analysis', label: 'Analysis', icon: <BarChart3 className="w-4 h-4" />, disabled: !analysis },
    { key: 'evidence', label: 'Evidence', icon: <CheckCircle2 className="w-4 h-4" />, disabled: !analysis },
    { key: 'improve', label: 'Improve', icon: <Lightbulb className="w-4 h-4" />, disabled: !analysis },
    { key: 'editor', label: 'Optimizer', icon: <Edit3 className="w-4 h-4" />, disabled: !analysis },
    { key: 'export', label: 'Export', icon: <Download className="w-4 h-4" />, disabled: !generated },
    { key: 'privacy', label: 'Privacy', icon: <Lock className="w-4 h-4" /> },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-green-600';
    if (score >= 50) return 'text-amber-600';
    return 'text-red-600';
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="min-h-screen bg-[#fffffb] dark:bg-gray-900 flex flex-col">
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-between gap-4 bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700"
        >
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 border border-indigo-200 flex items-center justify-center">
              <FileSearch className="w-7 h-7 text-indigo-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">AI Resume ATS Analyzer &amp; Optimizer</h1>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {user?.role === 'admin' ? 'Admin Portal' : 'Student Portal'}
                </span>
              </div>
              <p className="text-sm text-gray-500">
                Evidence-based Job Match Estimate, ATS Parseability diagnostics, and truthful resume optimization (LaTeX, DOCX, PDF).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadSyntheticDemo}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 text-sm font-medium transition"
          >
            <Sparkles className="w-4 h-4" />
            Load Demo
          </button>
        </motion.div>

        {/* Tabs */}
        <div className="bg-[#fffff9] dark:bg-gray-800 p-2 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 flex flex-wrap gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              disabled={tab.disabled}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white shadow-sm'
                  : tab.disabled
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Error Banner */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* TAB 1: UPLOAD */}
        {activeTab === 'upload' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 space-y-4">
              <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                <Upload className="w-5 h-5 text-blue-600" />
                1. Upload Resume (PDF, DOCX, or TXT)
              </h2>

              <label className="block border-2 border-dashed border-gray-300 hover:border-blue-400 rounded-xl p-8 text-center cursor-pointer transition bg-[#fffef4] dark:bg-gray-900/40">
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setResumeFile(file);
                    setError(null);
                  }}
                />
                <FileText className="w-10 h-10 text-blue-500 mx-auto mb-2" />
                {resumeFile ? (
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{resumeFile.name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {(resumeFile.size / 1024).toFixed(1)} KB — Click to change file
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="font-medium text-gray-700 text-sm">
                      Click to select a resume file
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Supports PDF, DOCX, and TXT up to 5 MB
                    </p>
                  </div>
                )}
              </label>

              <label className="flex items-start gap-2.5 text-sm text-gray-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={saveResume}
                  onChange={(e) => setSaveResume(e.target.checked)}
                  className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span>
                  <strong>Save resume temporarily</strong> to enable truthful resume regeneration &amp; export (you can permanently delete it anytime from the Privacy tab).
                </span>
              </label>
            </div>

            <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 flex flex-col space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  2. Target Job Description
                </h2>
                {jdText.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setJdText((prev) => formatCleanJd(prev));
                      toast.success('Formatted Job Description cleanly!');
                    }}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
                  >
                    Clean Format
                  </button>
                )}
              </div>

              {/* Optional: Fetch & format JD directly from a Job URL */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <LinkIcon className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={jdUrl}
                    onChange={(e) => setJdUrl(e.target.value)}
                    placeholder="Optional: Paste a job link to auto-extract formatted JD..."
                    className="w-full pl-9 pr-3 py-2 bg-[#fffffb] dark:bg-gray-900 border border-[#dcd8c5] dark:border-gray-700 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <button
                  type="button"
                  disabled={fetchingJdUrl || !jdUrl.trim()}
                  onClick={() => fetchJdFromLink()}
                  className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold inline-flex items-center gap-1.5 transition disabled:opacity-50 shrink-0"
                >
                  {fetchingJdUrl ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LinkIcon className="w-3.5 h-3.5" />}
                  {fetchingJdUrl ? 'Fetching...' : 'Fetch JD'}
                </button>
              </div>

              <textarea
                value={jdText}
                onChange={(e) => {
                  const val = e.target.value;
                  setJdText(val);
                  if (/^https?:\/\/\S+$/i.test(val.trim())) {
                    setJdUrl(val.trim());
                  }
                }}
                rows={9}
                placeholder="Paste the full job description here (or paste a job link above and click Fetch JD)..."
                className="flex-1 w-full bg-[#fffffb] dark:bg-gray-900 border border-[#dcd8c5] dark:border-gray-700 rounded-xl p-3.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                disabled={loading}
                onClick={runAnalysis}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing Resume vs Job Description...
                  </>
                ) : (
                  <>
                    <BarChart3 className="w-4 h-4" />
                    Run ATS Match &amp; Parseability Analysis
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: ANALYSIS */}
        {activeTab === 'analysis' && analysis && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 flex flex-col justify-between">
                <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
                  Job Match Estimate
                </p>
                <div className="my-3">
                  <span className={`text-5xl font-bold ${getScoreColor(analysis.match_score)}`}>
                    {analysis.match_score.toFixed(1)}
                  </span>
                  <span className="text-gray-400 text-lg font-medium"> / 100</span>
                </div>
                <p className="text-xs text-gray-600">
                  Confidence: <strong>{analysis.confidence_level}</strong>{' '}
                  {analysis.confidence_band?.length === 2 &&
                    `(${analysis.confidence_band[0].toFixed(0)}–${analysis.confidence_band[1].toFixed(0)})`}
                </p>
              </div>

              <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 flex flex-col justify-between">
                <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
                  ATS Parseability
                </p>
                <div className="my-3 flex items-baseline gap-2">
                  <span className={`text-5xl font-bold ${getScoreColor(analysis.parseability.score)}`}>
                    {analysis.parseability.score.toFixed(0)}
                  </span>
                  <span className="text-xs uppercase px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 font-semibold">
                    {analysis.parseability.status}
                  </span>
                </div>
                <p className="text-xs text-gray-600">
                  Pages: <strong>{analysis.parseability.page_count}</strong> • Sections:{' '}
                  <strong>{analysis.parseability.sections_detected.length}</strong>
                </p>
              </div>

              <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 flex flex-col justify-between">
                <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
                  Model Breakdown
                </p>
                <div className="my-3 space-y-1.5 text-sm text-gray-700">
                  <div className="flex justify-between">
                    <span>Baseline Score:</span>
                    <strong>{analysis.baseline_score.toFixed(1)}</strong>
                  </div>
                  {analysis.ml_calibrated_score !== null && (
                    <div className="flex justify-between">
                      <span>ML Calibrated:</span>
                      <strong>{analysis.ml_calibrated_score.toFixed(1)}</strong>
                    </div>
                  )}
                  {analysis.domain_compatibility_prob !== null && (
                    <div className="flex justify-between">
                      <span>Domain Fit:</span>
                      <strong>{(analysis.domain_compatibility_prob * 100).toFixed(0)}%</strong>
                    </div>
                  )}
                </div>
                <p className="text-[11px] text-gray-400 truncate">
                  {analysis.model_version}
                </p>
              </div>
            </div>

            <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 space-y-4">
              <h3 className="font-semibold text-gray-900">Summary</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{analysis.one_line_summary}</p>

              {analysis.parseability.sections_detected.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500 mb-2">
                    Detected Resume Sections
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {analysis.parseability.sections_detected.map((sec) => (
                      <span
                        key={sec}
                        className="px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200"
                      >
                        {sec}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(analysis.parseability.issues.length > 0 ||
                analysis.parseability.layout_risks.length > 0) && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
                  <p className="text-xs font-semibold uppercase text-amber-800">
                    Parseability Warnings &amp; Layout Risks
                  </p>
                  <ul className="list-disc list-inside text-sm text-amber-900 space-y-1">
                    {[...analysis.parseability.issues, ...analysis.parseability.layout_risks].map(
                      (item, i) => (
                        <li key={i}>{item}</li>
                      )
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: EVIDENCE */}
        {activeTab === 'evidence' && analysis && (
          <div className="space-y-4">
            {analysis.components.map((comp) => (
              <div
                key={comp.name}
                className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-gray-900 capitalize">
                    {comp.name.replace(/_/g, ' ')}
                  </h3>
                  <span className="text-sm font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                    {comp.score.toFixed(1)} / {comp.max_score.toFixed(1)}
                  </span>
                </div>
                {comp.notes && <p className="text-sm text-gray-600">{comp.notes}</p>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div>
                    <p className="text-xs font-semibold uppercase text-green-700 mb-1.5">
                      Matched ({comp.matched.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {comp.matched.length > 0 ? (
                        comp.matched.map((m, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg text-xs bg-green-50 text-green-800 border border-green-200"
                          >
                            {m}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-gray-400 italic">None detected</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-amber-700 mb-1.5">
                      Not Evidenced ({comp.not_evidenced.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {comp.not_evidenced.length > 0 ? (
                        comp.not_evidenced.map((m, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg text-xs bg-amber-50 text-amber-800 border border-amber-200"
                          >
                            {m}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-gray-400 italic">None missing</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: IMPROVE */}
        {activeTab === 'improve' && analysis && (
          <div className="space-y-6">
            <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 space-y-4">
              <h3 className="font-semibold text-gray-900">Prioritized Recommendations</h3>
              {analysis.recommendations.length > 0 ? (
                <div className="space-y-3">
                  {analysis.recommendations.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-4 rounded-xl border border-gray-200 bg-[#fffef4] dark:bg-gray-900/40 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-semibold text-sm text-gray-900">{rec.title}</h4>
                        <span
                          className={`text-xs uppercase font-semibold px-2.5 py-0.5 rounded-full border ${getPriorityBadge(
                            rec.priority
                          )}`}
                        >
                          {rec.priority}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{rec.reason}</p>
                      <p className="text-xs text-blue-700 font-medium">
                        Action: {rec.suggested_action}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No additional recommendations.</p>
              )}
            </div>

            {/* Gemini Gen AI Truthful Bullet Optimizer */}
            <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#d8d4f0] dark:border-indigo-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-semibold text-gray-900">
                    Gemini Gen AI — Truthful Bullet Optimizer
                  </h3>
                </div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium">
                  Prompt v2 (Anti-Hallucination)
                </span>
              </div>
              <p className="text-xs text-gray-600">
                Paste 1–3 resume bullet points below. Gemini rewrites them in XYZ impact format aligned with your target JD without fabricating experience.
              </p>
              <textarea
                rows={3}
                value={bulletInput}
                onChange={(e) => setBulletInput(e.target.value)}
                placeholder="e.g. Built backend APIs in Python and deployed containers on AWS."
                className="w-full bg-[#fffffb] dark:bg-gray-900 border border-[#dcd8c5] dark:border-gray-700 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                disabled={bulletLoading || !bulletInput.trim()}
                onClick={runGeminiBulletOptimizer}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition disabled:opacity-50"
              >
                {bulletLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Rewrite with Gemini AI
              </button>

              {bulletResult && (
                <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-200 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-indigo-700 font-semibold">
                    <span>Optimized Bullets ({bulletResult.provider.toUpperCase()})</span>
                    <span>{bulletResult.promptVersion}</span>
                  </div>
                  <ul className="list-disc list-inside text-sm text-gray-800 space-y-1">
                    {bulletResult.rewritten_bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                  {bulletResult.matched_keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {bulletResult.matched_keywords.map((kw, i) => (
                        <span
                          key={i}
                          className="text-[11px] px-2 py-0.5 rounded bg-white border border-indigo-200 text-indigo-700 font-medium"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                  {bulletResult.tip && (
                    <p className="text-xs text-gray-600 italic">Tip: {bulletResult.tip}</p>
                  )}
                </div>
              )}
            </div>

            {analysis.skills_to_develop_or_confirm.length > 0 && (
              <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 space-y-3">
                <h3 className="font-semibold text-gray-900">Skills to Develop or Confirm</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {analysis.skills_to_develop_or_confirm.map((s) => (
                    <div
                      key={s.skill}
                      className="p-3.5 rounded-xl border border-gray-200 bg-[#fffef4] dark:bg-gray-900/40"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-gray-900">{s.skill}</span>
                        <span className="text-[11px] uppercase px-2 py-0.5 rounded bg-gray-200 text-gray-700">
                          {s.requirement_type}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{s.guidance}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: EDITOR / OPTIMIZER */}
        {activeTab === 'editor' && analysis && (
          <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 space-y-5">
            <div>
              <h3 className="font-semibold text-gray-900">Truthful Resume Optimizer</h3>
              <p className="text-sm text-gray-600 mt-1">
                Only confirm skills you genuinely possess. The optimizer will never fabricate experience or credentials.
              </p>
            </div>

            {!analysis.resume_id ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
                Resume was analyzed in transient mode. To generate a revised resume, re-run the analysis on the Upload tab with <strong>Save resume temporarily</strong> checked.
              </div>
            ) : (
              <>
                {/* Gemini Gen AI Truthful Bullet Optimizer */}
            <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#d8d4f0] dark:border-indigo-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-semibold text-gray-900">
                    Gemini Gen AI — Truthful Bullet Optimizer
                  </h3>
                </div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium">
                  Prompt v2 (Anti-Hallucination)
                </span>
              </div>
              <p className="text-xs text-gray-600">
                Paste 1–3 resume bullet points below. Gemini rewrites them in XYZ impact format aligned with your target JD without fabricating experience.
              </p>
              <textarea
                rows={3}
                value={bulletInput}
                onChange={(e) => setBulletInput(e.target.value)}
                placeholder="e.g. Built backend APIs in Python and deployed containers on AWS."
                className="w-full bg-[#fffffb] dark:bg-gray-900 border border-[#dcd8c5] dark:border-gray-700 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                disabled={bulletLoading || !bulletInput.trim()}
                onClick={runGeminiBulletOptimizer}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition disabled:opacity-50"
              >
                {bulletLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Rewrite with Gemini AI
              </button>

              {bulletResult && (
                <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-200 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-indigo-700 font-semibold">
                    <span>Optimized Bullets ({bulletResult.provider.toUpperCase()})</span>
                    <span>{bulletResult.promptVersion}</span>
                  </div>
                  <ul className="list-disc list-inside text-sm text-gray-800 space-y-1">
                    {bulletResult.rewritten_bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                  {bulletResult.matched_keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {bulletResult.matched_keywords.map((kw, i) => (
                        <span
                          key={i}
                          className="text-[11px] px-2 py-0.5 rounded bg-white border border-indigo-200 text-indigo-700 font-medium"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                  {bulletResult.tip && (
                    <p className="text-xs text-gray-600 italic">Tip: {bulletResult.tip}</p>
                  )}
                </div>
              )}
            </div>

            {analysis.skills_to_develop_or_confirm.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-500 mb-2">
                      Confirm Missing JD Skills You Actually Have
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {analysis.skills_to_develop_or_confirm.map((s) => {
                        const selected = confirmedSkills.includes(s.skill);
                        return (
                          <button
                            key={s.skill}
                            type="button"
                            onClick={() => toggleConfirmedSkill(s.skill)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                              selected
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {selected ? '✓ ' : '+ '}
                            {s.skill}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">
                    Optional Custom Summary Override
                  </label>
                  <textarea
                    rows={3}
                    value={summaryOverride}
                    onChange={(e) => setSummaryOverride(e.target.value)}
                    placeholder="Leave blank to keep your existing summary..."
                    className="w-full bg-[#fffffb] dark:bg-gray-900 border border-[#dcd8c5] dark:border-gray-700 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500 mb-2">
                    Output Format
                  </p>
                  <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 gap-1">
                    {(['latex', 'docx', 'pdf'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setOutputFormat(fmt)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-semibold uppercase transition ${
                          outputFormat === fmt
                            ? 'bg-white text-blue-700 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={userApproved}
                    onChange={(e) => setUserApproved(e.target.checked)}
                    className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>
                    I confirm that every selected skill and summary edit is truthful and accurately reflects my experience.
                  </span>
                </label>

                <button
                  type="button"
                  disabled={loading || !userApproved}
                  onClick={runRegenerate}
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm inline-flex items-center gap-2 transition disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  Generate Revised Resume ({outputFormat.toUpperCase()})
                </button>
              </>
            )}
          </div>
        )}

        {/* TAB 6: EXPORT */}
        {activeTab === 'export' && generated && (
          <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-gray-900">Ready to Export</h3>
                <p className="text-sm text-gray-600">
                  File: <strong>{generated.filename}</strong> ({generated.output_format.toUpperCase()})
                </p>
              </div>
              <button
                type="button"
                onClick={downloadGeneratedFile}
                className="px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm inline-flex items-center gap-2 transition"
              >
                <Download className="w-4 h-4" />
                Download {generated.filename}
              </button>
            </div>

            {generated.change_log.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500 mb-2">Change Log</p>
                <div className="space-y-2">
                  {generated.change_log.map((c, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#fffef4] dark:bg-gray-900/50 border border-[#e6e3d3] dark:border-gray-700 text-sm"
                    >
                      <strong className="text-gray-900">{c.section}:</strong>{' '}
                      <span className="text-gray-700">{c.change}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {generated.latex_source && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    LaTeX Source (Overleaf / pdflatex Ready)
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(generated.latex_source || '');
                      toast.success('Copied valid LaTeX source to clipboard!');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900 bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-200"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy LaTeX
                  </button>
                </div>
                <pre className="p-4 rounded-xl bg-slate-900 text-slate-100 border border-slate-700 text-xs font-mono whitespace-pre-wrap max-h-96 overflow-y-auto">
                  {generated.latex_source}
                </pre>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold uppercase text-gray-500 mb-2">
                Revised Resume Preview
              </p>
              <pre className="p-4 rounded-xl bg-[#fffef4] dark:bg-gray-900/50 border border-[#e6e3d3] dark:border-gray-700 text-xs font-mono text-gray-800 whitespace-pre-wrap max-h-96 overflow-y-auto">
                {generated.revised_plain_text}
              </pre>
            </div>
          </div>
        )}

        {/* TAB 7: PRIVACY */}
        {activeTab === 'privacy' && (
          <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-green-600" />
              <h3 className="font-semibold text-gray-900">Privacy &amp; Data Deletion</h3>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              Your resume is only stored when you opt in for regeneration. You can permanently purge your saved resume file and all associated analysis records at any time.
            </p>

            {analysis?.resume_id ? (
              <button
                type="button"
                disabled={loading}
                onClick={runDeleteResume}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm inline-flex items-center gap-2 transition disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                Delete Saved Resume &amp; Purge Analyses
              </button>
            ) : (
              <p className="text-sm text-gray-500 italic">No saved resume is currently active.</p>
            )}

            {deleteResult && (
              <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-sm text-green-800">
                Deleted resume <code>{deleteResult.resume_id}</code> — purged{' '}
                {deleteResult.purged_analyses_count} analysis record(s), verified absent from
                database: {String(deleteResult.verified_db_absent)}.
              </div>
            )}
          </div>
        )}
      </div>
      <SimpleFooter />
    </div>
  );
};

export default AtsAnalyzer;
