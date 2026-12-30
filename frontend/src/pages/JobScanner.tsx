import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Search,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Building2,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  Award,
  Mail,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ListChecks,
  PlusCircle,
  FileSearch,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import SimpleFooter from '../components/SimpleFooter';

interface ExtractedSection {
  heading: string;
  paragraphs: string[];
  bullets: string[];
}

interface ExtractedPageData {
  title?: string | null;
  company?: string | null;
  location?: string | null;
  employment_type?: string | null;
  salary?: string | null;
  duration?: string | null;
  experience?: string | null;
  contact_emails: string[];
  meta_description?: string | null;
  headings: string[];
  sections: ExtractedSection[];
  job_description: string;
  char_count: number;
}

interface AnalyzeResponse {
  url: string;
  domain: string;
  is_job_posting?: boolean;
  website_reachable: boolean;
  job_extraction_status: string;
  evidence_confidence: string;
  estimated_risk_percentage: number | null;
  classification: string;
  detected_warnings: string[];
  explanation: string;
  url_risk_prob?: number | null;
  job_risk_prob?: number | null;
  extracted_data?: ExtractedPageData | null;
}

interface HistoryItem {
  url: string;
  domain: string;
  is_job_posting?: boolean;
  estimated_risk_percentage: number | null;
  classification: string;
  page_title?: string;
  analyzed_at?: string;
}

interface ModelInfo {
  url_model?: { roc_auc: number };
  job_model?: { roc_auc: number };
}

const JOBGUARD_API_BASE = import.meta.env.VITE_JOBGUARD_API_URL || '/jobguard-api';

const RiskDonutChart: React.FC<{ percentage: number; color: string; textClass: string }> = ({
  percentage,
  color,
  textClass,
}) => {
  const clamped = Math.max(0, Math.min(100, percentage || 0));
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-44 h-44 flex items-center justify-center">
      <svg className="w-44 h-44 -rotate-90" viewBox="0 0 160 160">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="14"
        />
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-3xl font-bold ${textClass}`}>{clamped.toFixed(1)}%</span>
        <span className="text-[11px] uppercase tracking-wider text-gray-500 font-medium">Risk</span>
      </div>
    </div>
  );
};

const JobScanner: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialUrl =
    (location.state as { url?: string } | null)?.url || searchParams.get('url') || '';

  const [url, setUrl] = useState(initialUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showAllSections, setShowAllSections] = useState(false);
  const [viewMode, setViewMode] = useState<'formatted' | 'raw'>('formatted');
  const [feedbackSent, setFeedbackSent] = useState(false);

  const fetchMeta = async () => {
    try {
      const [infoRes, histRes] = await Promise.all([
        fetch(`${JOBGUARD_API_BASE}/model-info`),
        fetch(`${JOBGUARD_API_BASE}/history`),
      ]);
      if (infoRes.ok) setModelInfo(await infoRes.json());
      if (histRes.ok) setHistory(await histRes.json());
    } catch {
      // Backend might not be running yet
    }
  };

  useEffect(() => {
    fetchMeta();
  }, []);

  const analyzeUrl = async (targetUrl?: string) => {
    const trimmed = (targetUrl ?? url).trim();
    if (!trimmed) return;

    const normalizedUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    setLoading(true);
    setError(null);
    setResult(null);
    setShowAllSections(false);
    setViewMode('formatted');
    setFeedbackSent(false);

    try {
      const res = await fetch(`${JOBGUARD_API_BASE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalizedUrl }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Analysis failed');
      }
      setResult(data as AnalyzeResponse);
      fetchMeta();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach JobGuard AI backend on port 8000.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialUrl) {
      setUrl(initialUrl);
      analyzeUrl(initialUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    analyzeUrl();
  };

  const submitFeedback = async (isFraudulent: boolean) => {
    if (!result) return;
    try {
      const res = await fetch(`${JOBGUARD_API_BASE}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: result.url,
          is_fraudulent: isFraudulent,
          comments: `Submitted from Job Master (${user?.role || 'guest'} portal)`,
        }),
      });
      if (!res.ok) throw new Error('Feedback failed');
      setFeedbackSent(true);
      toast.success('Feedback recorded for future retraining!');
    } catch {
      toast.error('Could not record feedback.');
    }
  };

  const handlePostToJobMaster = () => {
    if (!result) return;
    const ext = result.extracted_data;
    const rawType = (ext?.employment_type || '').toLowerCase();
    const mappedType: 'Full-time' | 'Part-time' | 'Internship' = rawType.includes('intern')
      ? 'Internship'
      : rawType.includes('part')
      ? 'Part-time'
      : 'Full-time';

    navigate('/create-job', {
      state: {
        prefill: {
          title: ext?.title || '',
          company: ext?.company || result.domain,
          location: ext?.location || '',
          type: mappedType,
          applyLink: result.url,
          description: ext?.job_description || ext?.meta_description || '',
          salary: ext?.salary?.replace(/[^0-9]/g, '') || '',
        },
      },
    });
  };

  const handleSendToAtsAnalyzer = () => {
    if (!result) return;
    const ext = result.extracted_data;
    const headerParts = [
      ext?.title ? `Role: ${ext.title}` : '',
      ext?.company ? `Company: ${ext.company}` : '',
      ext?.location ? `Location: ${ext.location}` : '',
      ext?.employment_type ? `Type: ${ext.employment_type}` : '',
      ext?.salary ? `Compensation: ${ext.salary}` : '',
      ext?.experience ? `Experience: ${ext.experience}` : '',
    ].filter(Boolean);

    const sectionParts: string[] = [];
    if (ext?.sections && ext.sections.length > 0) {
      for (const sec of ext.sections) {
        const lines: string[] = [];
        if (sec.heading) lines.push(sec.heading);
        if (sec.paragraphs?.length) lines.push(...sec.paragraphs);
        if (sec.bullets?.length) lines.push(...sec.bullets.map((b) => `- ${b}`));
        if (lines.length) sectionParts.push(lines.join('\n'));
      }
    } else if (ext?.job_description || ext?.meta_description) {
      sectionParts.push(ext.job_description || ext.meta_description || '');
    }

    const formattedJd = [headerParts.join('\n'), ...sectionParts].filter(Boolean).join('\n\n');

    navigate('/ats-analyzer', {
      state: {
        jdText: formattedJd,
        jobTitle: ext?.title || result.domain,
      },
    });
  };

  const getStatusStyle = (classification = '') => {
    if (classification.includes('RED')) {
      return {
        text: 'text-red-600',
        bg: 'bg-red-50 border-red-200',
        color: '#ef4444',
        Icon: ShieldAlert,
      };
    }
    if (classification.includes('YELLOW')) {
      return {
        text: 'text-amber-600',
        bg: 'bg-amber-50 border-amber-200',
        color: '#f59e0b',
        Icon: AlertTriangle,
      };
    }
    if (classification.includes('GREEN')) {
      return {
        text: 'text-green-600',
        bg: 'bg-green-50 border-green-200',
        color: '#22c55e',
        Icon: ShieldCheck,
      };
    }
    return {
      text: 'text-gray-600',
      bg: 'bg-gray-50 border-gray-200',
      color: '#6b7280',
      Icon: Shield,
    };
  };

  const statusStyle = getStatusStyle(result?.classification);
  const StatusIcon = statusStyle.Icon;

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
            <div className="w-12 h-12 rounded-xl bg-blue-100 border border-blue-200 flex items-center justify-center">
              <Shield className="w-7 h-7 text-blue-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">JobGuard AI Scanner</h1>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  {user?.role === 'admin' ? 'Admin Portal' : 'Student Portal'}
                </span>
              </div>
              <p className="text-sm text-gray-500">
                Verify job posting authenticity, detect phishing/scam signals, and extract structured job data.
              </p>
            </div>
          </div>

          {modelInfo?.url_model && modelInfo?.job_model && (
            <div className="flex gap-3 text-xs">
              <div className="bg-[#fffef4] dark:bg-gray-900/50 px-3 py-2 rounded-lg border border-[#e6e3d3] dark:border-gray-700">
                <span className="text-gray-500">URL Model AUC:</span>{' '}
                <strong className="text-gray-900">{modelInfo.url_model.roc_auc}</strong>
              </div>
              <div className="bg-[#fffef4] dark:bg-gray-900/50 px-3 py-2 rounded-lg border border-[#e6e3d3] dark:border-gray-700">
                <span className="text-gray-500">Job Model AUC:</span>{' '}
                <strong className="text-gray-900">{modelInfo.job_model.roc_auc}</strong>
              </div>
            </div>
          )}
        </motion.div>

        {/* URL Input Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700"
        >
          <h2 className="text-base font-semibold text-gray-900 mb-3">
            Verify Job Link Authenticity
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste a job application link (e.g. https://company.com/careers/software-engineer)"
              className="flex-1 border border-[#dcd8c5] dark:border-gray-700 px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-[#fffffb] dark:bg-gray-900 text-gray-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium text-sm flex items-center justify-center space-x-2 hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>{loading ? 'Analyzing...' : 'Analyze Job Link'}</span>
            </button>
          </div>
          {error && (
            <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}
        </form>

        {/* Analysis Result */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700 space-y-6"
          >
            {/* Classification Banner + Quick Actions */}
            <div
              className={`flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border ${statusStyle.bg}`}
            >
              <div className="flex items-center gap-3">
                <StatusIcon className={`w-10 h-10 ${statusStyle.text}`} />
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    Classification
                  </p>
                  <h3 className={`text-xl font-bold ${statusStyle.text}`}>
                    {result.classification}
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {user?.role === 'admin' && result.extracted_data && (
                  <button
                    type="button"
                    onClick={handlePostToJobMaster}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition shadow-sm"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Post to Job Master
                  </button>
                )}
                {result.extracted_data?.job_description && (
                  <button
                    type="button"
                    onClick={handleSendToAtsAnalyzer}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition shadow-sm"
                  >
                    <FileSearch className="w-4 h-4" />
                    Check ATS Match
                  </button>
                )}
              </div>
            </div>

            {/* Details & Gauge */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="space-y-3">
                <h4 className="font-semibold text-base text-gray-900">Analysis Details</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-center gap-2">
                    {result.website_reachable ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                    )}
                    <span>
                      <strong>Website:</strong>{' '}
                      {result.website_reachable ? 'Reachable' : 'Unreachable'} ({result.domain})
                    </span>
                  </li>
                  <li>
                    <strong>Job Description:</strong> {result.job_extraction_status}
                  </li>
                  <li>
                    <strong>Evidence Confidence:</strong> {result.evidence_confidence}
                  </li>
                  {result.url_risk_prob !== null && result.url_risk_prob !== undefined && (
                    <li>
                      <strong>URL Structure Risk:</strong>{' '}
                      {(result.url_risk_prob * 100).toFixed(1)}%
                    </li>
                  )}
                  {result.job_risk_prob !== null && result.job_risk_prob !== undefined && (
                    <li>
                      <strong>Job Language Risk:</strong>{' '}
                      {(result.job_risk_prob * 100).toFixed(1)}%
                    </li>
                  )}
                  <li>
                    <strong>Explanation:</strong> {result.explanation}
                  </li>
                </ul>

                {result.detected_warnings?.length > 0 && (
                  <div className="mt-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200">
                    <p className="text-xs font-semibold text-amber-800 uppercase mb-1">
                      Detected Warnings
                    </p>
                    <ul className="list-disc list-inside text-sm text-amber-900 space-y-1">
                      {result.detected_warnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Feedback */}
                <div className="pt-2 flex items-center gap-2 text-xs text-gray-500">
                  <span>Was this assessment accurate?</span>
                  {feedbackSent ? (
                    <span className="text-green-600 font-medium">Thanks for your feedback!</span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => submitFeedback(false)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-200 hover:bg-green-50 hover:text-green-700 hover:border-green-200 transition"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" /> Legitimate
                      </button>
                      <button
                        type="button"
                        onClick={() => submitFeedback(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" /> Fraudulent
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center justify-center">
                {result.is_job_posting === false || result.estimated_risk_percentage === null ? (
                  <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center max-w-xs space-y-2">
                    <AlertTriangle className="w-10 h-10 text-slate-500 mx-auto" />
                    <h4 className="font-semibold text-slate-800">Not a Job Posting</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Risk percentage is only calculated for job or internship links. Please enter a valid career page or job posting URL.
                    </p>
                  </div>
                ) : (
                  <>
                    <h4 className="font-semibold text-gray-900 mb-3">Estimated Fake-Job Risk</h4>
                    <RiskDonutChart
                      percentage={result.estimated_risk_percentage}
                      color={statusStyle.color}
                      textClass={statusStyle.text}
                    />
                  </>
                )}
              </div>
            </div>

            {/* Extracted Job Posting */}
            <div className="border-t border-gray-200 pt-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <h4 className="font-semibold text-lg text-gray-900">Extracted Job Posting</h4>
                </div>
                <div className="flex items-center gap-3">
                  {result.extracted_data && (
                    <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setViewMode('formatted')}
                        className={`px-2.5 py-1 rounded-md font-medium transition ${
                          viewMode === 'formatted'
                            ? 'bg-white text-blue-700 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        Structured
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('raw')}
                        className={`px-2.5 py-1 rounded-md font-medium transition ${
                          viewMode === 'raw'
                            ? 'bg-white text-blue-700 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        Raw Text
                      </button>
                    </div>
                  )}
                  <a
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-blue-600 hover:text-blue-800 inline-flex items-center gap-1"
                  >
                    Open link
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {result.extracted_data ? (
                <div className="space-y-5">
                  <div className="p-4 rounded-xl bg-[#fffef4] dark:bg-gray-900/50 border border-[#e6e3d3] dark:border-gray-700 space-y-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                        Role / Page Title
                      </p>
                      <h5 className="text-xl font-bold text-slate-900 mt-0.5">
                        {result.extracted_data.title || result.domain}
                      </h5>
                      {result.extracted_data.company && (
                        <p className="text-sm font-medium text-blue-700 mt-0.5 inline-flex items-center gap-1.5">
                          <Building2 className="w-4 h-4" />
                          {result.extracted_data.company}
                        </p>
                      )}
                    </div>

                    {(result.extracted_data.location ||
                      result.extracted_data.employment_type ||
                      result.extracted_data.salary ||
                      result.extracted_data.duration ||
                      result.extracted_data.experience ||
                      result.extracted_data.contact_emails?.length > 0) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-slate-200/80">
                        {result.extracted_data.location && (
                          <div className="flex items-start gap-2 bg-[#fffff9] dark:bg-gray-800 px-3 py-2 rounded-lg border border-[#e6e3d3] dark:border-gray-700">
                            <MapPin className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                                Location
                              </p>
                              <p className="text-xs font-medium text-slate-800 truncate">
                                {result.extracted_data.location}
                              </p>
                            </div>
                          </div>
                        )}
                        {result.extracted_data.employment_type && (
                          <div className="flex items-start gap-2 bg-[#fffff9] dark:bg-gray-800 px-3 py-2 rounded-lg border border-[#e6e3d3] dark:border-gray-700">
                            <Briefcase className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                                Type
                              </p>
                              <p className="text-xs font-medium text-slate-800 truncate">
                                {result.extracted_data.employment_type}
                              </p>
                            </div>
                          </div>
                        )}
                        {result.extracted_data.salary && (
                          <div className="flex items-start gap-2 bg-[#fffff9] dark:bg-gray-800 px-3 py-2 rounded-lg border border-[#e6e3d3] dark:border-gray-700">
                            <DollarSign className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                                Stipend / Salary
                              </p>
                              <p className="text-xs font-medium text-slate-800 truncate">
                                {result.extracted_data.salary}
                              </p>
                            </div>
                          </div>
                        )}
                        {result.extracted_data.duration && (
                          <div className="flex items-start gap-2 bg-[#fffff9] dark:bg-gray-800 px-3 py-2 rounded-lg border border-[#e6e3d3] dark:border-gray-700">
                            <Calendar className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                                Duration
                              </p>
                              <p className="text-xs font-medium text-slate-800 truncate">
                                {result.extracted_data.duration}
                              </p>
                            </div>
                          </div>
                        )}
                        {result.extracted_data.experience && (
                          <div className="flex items-start gap-2 bg-[#fffff9] dark:bg-gray-800 px-3 py-2 rounded-lg border border-[#e6e3d3] dark:border-gray-700">
                            <Award className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                                Experience
                              </p>
                              <p className="text-xs font-medium text-slate-800 truncate">
                                {result.extracted_data.experience}
                              </p>
                            </div>
                          </div>
                        )}
                        {result.extracted_data.contact_emails?.length > 0 && (
                          <div className="flex items-start gap-2 bg-[#fffff9] dark:bg-gray-800 px-3 py-2 rounded-lg border border-[#e6e3d3] dark:border-gray-700">
                            <Mail className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                                Contact
                              </p>
                              <p className="text-xs font-medium text-slate-800 truncate">
                                {result.extracted_data.contact_emails.join(', ')}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {viewMode === 'formatted' ? (
                    <div className="space-y-4">
                      {result.extracted_data.meta_description &&
                        (!result.extracted_data.sections ||
                          result.extracted_data.sections.length === 0) && (
                          <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100">
                            <p className="text-xs uppercase tracking-wider text-blue-700 font-semibold mb-1">
                              Summary
                            </p>
                            <p className="text-sm text-gray-700 leading-relaxed">
                              {result.extracted_data.meta_description}
                            </p>
                          </div>
                        )}

                      {result.extracted_data.sections?.length > 0 ? (
                        <>
                          <div className="space-y-3">
                            {(showAllSections
                              ? result.extracted_data.sections
                              : result.extracted_data.sections.slice(0, 4)
                            ).map((section, idx) => (
                              <div
                                key={idx}
                                className="p-4 rounded-xl bg-[#fffff9] dark:bg-gray-800 border border-[#e6e3d3] dark:border-gray-700 shadow-sm space-y-2.5"
                              >
                                <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                                  <ListChecks className="w-4 h-4 text-blue-600 shrink-0" />
                                  <h5 className="font-semibold text-sm text-gray-900">
                                    {section.heading}
                                  </h5>
                                </div>

                                {section.paragraphs?.length > 0 && (
                                  <div className="space-y-2">
                                    {section.paragraphs.map((para, pIdx) => (
                                      <p
                                        key={pIdx}
                                        className="text-sm text-gray-700 leading-relaxed"
                                      >
                                        {para}
                                      </p>
                                    ))}
                                  </div>
                                )}

                                {section.bullets?.length > 0 && (
                                  <ul className="space-y-1.5 pt-0.5">
                                    {section.bullets.map((item, bIdx) => (
                                      <li
                                        key={bIdx}
                                        className="flex items-start gap-2.5 text-sm text-gray-700 leading-relaxed"
                                      >
                                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 shrink-0" />
                                        <span>{item}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            ))}
                          </div>

                          {result.extracted_data.sections.length > 4 && (
                            <button
                              type="button"
                              onClick={() => setShowAllSections((prev) => !prev)}
                              className="w-full py-2 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-blue-700 inline-flex items-center justify-center gap-1 transition"
                            >
                              {showAllSections ? (
                                <>
                                  Show fewer sections <ChevronUp className="w-4 h-4" />
                                </>
                              ) : (
                                <>
                                  Show {result.extracted_data.sections.length - 4} more sections{' '}
                                  <ChevronDown className="w-4 h-4" />
                                </>
                              )}
                            </button>
                          )}
                        </>
                      ) : result.extracted_data.job_description ? (
                        <div className="p-4 rounded-xl bg-[#fffef4] dark:bg-gray-900/50 border border-[#e6e3d3] dark:border-gray-700 text-sm text-gray-700 whitespace-pre-line max-h-96 overflow-y-auto leading-relaxed">
                          {result.extracted_data.job_description}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 italic">
                          No readable job description text was found on this page.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
                          Raw Extracted Page Text
                        </p>
                        {result.extracted_data.char_count > 0 && (
                          <span className="text-xs text-gray-400">
                            {result.extracted_data.char_count.toLocaleString()} characters
                          </span>
                        )}
                      </div>
                      <div className="p-4 rounded-xl bg-[#fffef4] dark:bg-gray-900/50 border border-[#e6e3d3] dark:border-gray-700 text-xs font-mono text-gray-700 whitespace-pre-line max-h-96 overflow-y-auto leading-relaxed">
                        {result.extracted_data.job_description || 'No text extracted.'}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">
                  Could not extract page content because the website was unreachable or blocked
                  automated requests.
                </p>
              )}
            </div>
          </motion.div>
        )}

        {/* Recent Scans */}
        {history.length > 0 && (
          <div className="bg-[#fffff9] dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-[#e6e3d3] dark:border-gray-700">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-gray-500" />
              <h3 className="text-base font-semibold text-gray-900">Recent Scans</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {history.slice(0, 8).map((item, idx) => {
                const style = getStatusStyle(item.classification);
                return (
                  <div
                    key={idx}
                    className="py-3 flex items-center justify-between gap-4 text-sm hover:bg-gray-50 px-2 rounded-lg transition cursor-pointer"
                    onClick={() => {
                      setUrl(item.url);
                      analyzeUrl(item.url);
                    }}
                  >
                    <div className="truncate min-w-0">
                      <p className="font-medium text-gray-900 truncate">
                        {item.page_title || item.url}
                      </p>
                      <p className="text-xs text-gray-500 truncate">{item.domain}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {item.estimated_risk_percentage !== null &&
                        item.estimated_risk_percentage !== undefined && (
                          <span className={`font-semibold ${style.text}`}>
                            {item.estimated_risk_percentage}%
                          </span>
                        )}
                      <span className={`text-xs px-2.5 py-1 rounded-lg border ${style.bg} ${style.text}`}>
                        {item.classification}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <SimpleFooter />
    </div>
  );
};

export default JobScanner;
