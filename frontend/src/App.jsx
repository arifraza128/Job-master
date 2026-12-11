import React, { useEffect, useState } from 'react';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Search,
  Loader,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [history, setHistory] = useState([]);

  const fetchMeta = async () => {
    try {
      const [infoRes, histRes] = await Promise.all([
        fetch(`${API_BASE}/api/model-info`),
        fetch(`${API_BASE}/api/history`),
      ]);
      if (infoRes.ok) setModelInfo(await infoRes.json());
      if (histRes.ok) setHistory(await histRes.json());
    } catch {
      // Backend might still be starting up
    }
  };

  useEffect(() => {
    fetchMeta();
  }, []);

  const analyzeUrl = async (e) => {
    e?.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) return;

    const normalizedUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalizedUrl }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Analysis failed');
      }
      setResult(data);
      fetchMeta();
    } catch (err) {
      setError(err.message || 'Could not reach JobGuard AI backend on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (classification = '') => {
    if (classification.includes('RED')) {
      return { text: 'text-red-600', bg: 'bg-red-50 border-red-200', color: '#ef4444', Icon: ShieldAlert };
    }
    if (classification.includes('YELLOW')) {
      return { text: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', color: '#f59e0b', Icon: AlertTriangle };
    }
    if (classification.includes('GREEN')) {
      return { text: 'text-green-600', bg: 'bg-green-50 border-green-200', color: '#22c55e', Icon: ShieldCheck };
    }
    return { text: 'text-gray-600', bg: 'bg-gray-50 border-gray-200', color: '#6b7280', Icon: Shield };
  };

  const statusStyle = getStatusStyle(result?.classification);
  const StatusIcon = statusStyle.Icon;

  const chartData = [
    { name: 'Risk', value: result?.estimated_risk_percentage || 0 },
    { name: 'Safe', value: Math.max(0, 100 - (result?.estimated_risk_percentage || 0)) },
  ];
  const chartColors = [statusStyle.color, '#e5e7eb'];

  return (
    <div className="min-h-screen p-6 md:p-10 text-gray-900">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <Shield className="w-10 h-10 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-800">JobGuard AI</h1>
              <p className="text-sm text-gray-500">URL &amp; Fake Job Posting Risk Detector</p>
            </div>
          </div>

          {modelInfo?.url_model && modelInfo?.job_model && (
            <div className="flex gap-3 text-xs">
              <div className="bg-white px-3 py-2 rounded-lg shadow-sm border">
                <span className="text-gray-500">URL Model AUC:</span>{' '}
                <strong className="text-gray-800">{modelInfo.url_model.roc_auc}</strong>
              </div>
              <div className="bg-white px-3 py-2 rounded-lg shadow-sm border">
                <span className="text-gray-500">Job Model AUC:</span>{' '}
                <strong className="text-gray-800">{modelInfo.job_model.roc_auc}</strong>
              </div>
            </div>
          )}
        </header>

        <form onSubmit={analyzeUrl} className="bg-white p-6 rounded-xl shadow-md">
          <h2 className="text-lg font-semibold mb-4">Verify Job Link Authenticity</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste a job application link (e.g. https://example.com/careers/engineer)"
              className="flex-1 border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center justify-center space-x-2 hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? <Loader className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
              <span>{loading ? 'Analyzing...' : 'Analyze Job Link'}</span>
            </button>
          </div>
          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}
        </form>

        {result && (
          <div className="bg-white p-6 rounded-xl shadow-md space-y-6">
            <div className={`flex items-center justify-between p-4 rounded-lg border ${statusStyle.bg}`}>
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold">Classification</p>
                <h3 className={`text-2xl font-bold ${statusStyle.text}`}>{result.classification}</h3>
              </div>
              <StatusIcon className={`w-12 h-12 ${statusStyle.text}`} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <h4 className="font-semibold text-lg">Analysis Details</h4>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    {result.website_reachable ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500" />
                    )}
                    <span>
                      <strong>Website:</strong> {result.website_reachable ? 'Reachable' : 'Unreachable'} ({result.domain})
                    </span>
                  </li>
                  <li>
                    <strong>Job Description:</strong> {result.job_extraction_status}
                  </li>
                  <li>
                    <strong>Evidence Confidence:</strong> {result.evidence_confidence}
                  </li>
                  {result.url_risk_prob !== null && (
                    <li>
                      <strong>URL Structure Risk:</strong> {(result.url_risk_prob * 100).toFixed(1)}%
                    </li>
                  )}
                  {result.job_risk_prob !== null && (
                    <li>
                      <strong>Job Language Risk:</strong> {(result.job_risk_prob * 100).toFixed(1)}%
                    </li>
                  )}
                  <li>
                    <strong>Explanation:</strong> {result.explanation}
                  </li>
                </ul>

                {result.detected_warnings?.length > 0 && (
                  <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200">
                    <p className="text-xs font-semibold text-amber-800 uppercase mb-1">Detected Warnings</p>
                    <ul className="list-disc list-inside text-sm text-amber-900 space-y-1">
                      {result.detected_warnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center justify-center">
                <h4 className="font-semibold mb-2">Estimated Fake-Job Risk</h4>
                <div className="w-48 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        innerRadius={60}
                        outerRadius={80}
                        startAngle={90}
                        endAngle={-270}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={chartColors[index]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <span className={`text-3xl font-bold ${statusStyle.text}`}>
                  {result.estimated_risk_percentage}%
                </span>
              </div>
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-gray-500" />
              <h3 className="text-lg font-semibold">Recent Scans</h3>
            </div>
            <div className="divide-y">
              {history.slice(0, 6).map((item, idx) => {
                const style = getStatusStyle(item.classification);
                return (
                  <div key={idx} className="py-3 flex items-center justify-between gap-4 text-sm">
                    <div className="truncate">
                      <p className="font-medium truncate">{item.url}</p>
                      <p className="text-xs text-gray-500">{item.domain}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`font-semibold ${style.text}`}>{item.estimated_risk_percentage}%</span>
                      <span className={`text-xs px-2 py-1 rounded border ${style.bg} ${style.text}`}>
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
    </div>
  );
}
