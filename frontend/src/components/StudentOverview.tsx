import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Bookmark,
  CheckCircle2,
  ArrowUp,
  ChevronDown,
  FileSearch,
  Search,
  ExternalLink,
} from 'lucide-react';

interface StudentOverviewProps {
  userName?: string;
  jobs: Array<{
    id: string;
    title: string;
    company: string;
    location: string;
    type: string;
    skills: string[];
    deadline: string;
    applyLink: string;
    description: string;
  }>;
  savedCount: number;
  appliedCount: number;
  competitionsCount: number;
  certificationsCount: number;
  eventsCount: number;
  onSelectTab: (tab: 'overview' | 'jobs' | 'competitions' | 'certifications' | 'events' | 'problem-statements') => void;
}

const StudentOverview: React.FC<StudentOverviewProps> = ({
  userName,
  jobs,
  savedCount,
  appliedCount,
  competitionsCount,
  certificationsCount,
  eventsCount,
  onSelectTab,
}) => {
  const navigate = useNavigate();
  const [timeframe, setTimeframe] = useState<'This Year' | 'Last 6 Months'>('This Year');
  const [hoveredIdx, setHoveredIdx] = useState<number>(2);

  const totalOpportunities = jobs.length + competitionsCount + certificationsCount + eventsCount;
  const safeTotal = Math.max(totalOpportunities, 1);

  const pctJobs = Math.round((jobs.length / safeTotal) * 100);
  const pctComps = Math.round((competitionsCount / safeTotal) * 100);
  const pctCerts = Math.round((certificationsCount / safeTotal) * 100);
  const pctEvents = Math.max(0, 100 - pctJobs - pctComps - pctCerts);

  const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const values =
    timeframe === 'This Year'
      ? [16, 28, 36, 26, 44, 34, 41]
      : [14, 22, 31, 25, 38, 30, 37];

  const chartW = 580;
  const chartH = 170;
  const padX = 24;
  const padY = 18;
  const maxVal = 52;
  const pts = values.map((v, i) => ({
    x: padX + (i * (chartW - padX * 2)) / (values.length - 1),
    y: chartH - padY - (v / maxVal) * (chartH - padY * 2),
    label: months[i],
    value: v,
  }));

  const linePath = pts.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = pts[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
  }, '');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${chartH - padY} L ${pts[0].x} ${chartH - padY} Z`;

  const donutSegments = [
    { label: 'Jobs', pct: pctJobs || 45, color: '#635BFF' },
    { label: 'Competitions', pct: pctComps || 18, color: '#20B5E8' },
    { label: 'Certifications', pct: pctCerts || 18, color: '#DCE32C' },
    { label: 'Events', pct: pctEvents || 19, color: '#F5A623' },
  ];
  const r = 62;
  const circ = 2 * Math.PI * r;
  let cumulative = 0;

  const getStatusBadge = (deadline: string) => {
    const diffDays = Math.ceil((new Date(deadline).getTime() - Date.now()) / (1000 * 3600 * 24));
    if (diffDays < 0) return { text: 'Closed', bg: 'bg-[#FDECEC]', fg: 'text-[#E05252]' };
    if (diffDays <= 7) return { text: 'Expiring', bg: 'bg-[#FFF6DF]', fg: 'text-[#E5A024]' };
    return { text: 'Live', bg: 'bg-[#E7F8EF]', fg: 'text-[#22A06B]' };
  };

  const formatDotDate = (d: string) => {
    const date = new Date(d);
    if (Number.isNaN(date.getTime())) return '—';
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  };

  const activePoint = pts[hoveredIdx] || pts[2];

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold text-[#181D27] dark:text-white tracking-tight">
            Dashboard{userName ? ` — Welcome, ${userName.split(' ')[0]}` : ''}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/ats-analyzer')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-gray-900 border border-[#EAECF0] dark:border-gray-800 text-[13px] font-medium text-[#374151] dark:text-gray-200 hover:bg-[#F7F8FA] transition"
          >
            <FileSearch className="w-4 h-4 text-[#5E5CE6]" />
            ATS Analyzer
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('jobs')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5E5CE6] hover:bg-[#4F4DD8] text-white text-[13px] font-medium transition shadow-xs"
          >
            <Search className="w-4 h-4" />
            Browse All Jobs
          </button>
        </div>
      </div>

      {/* Upper Asymmetric 2-Column Grid (8 cols Left / 4 cols Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Column: 3 KPI Cards + Spline Chart */}
        <div className="xl:col-span-8 flex flex-col gap-5">
          {/* 3-Up KPI Stat Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* KPI 1: Open Jobs (Amber #F5A623) */}
            <div
              onClick={() => onSelectTab('jobs')}
              className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-[#EAECF0]/80 dark:border-gray-800 cursor-pointer hover:border-[#5E5CE6]/40 transition"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-[13px] font-medium text-[#6B7280] dark:text-gray-400">
                  Open Jobs
                </span>
                <div className="w-9 h-9 rounded-[10px] bg-[#F5A623] flex items-center justify-center text-white">
                  <Briefcase className="w-4 h-4" />
                </div>
              </div>
              <p className="text-[26px] font-bold text-[#181D27] dark:text-white tabular-nums leading-tight mb-3">
                {jobs.length.toLocaleString()}
              </p>
              <div className="flex items-center gap-1.5 text-[12px]">
                <span className="w-5 h-5 rounded-full bg-[#E7F8EF] text-[#22A06B] inline-flex items-center justify-center">
                  <ArrowUp className="w-3 h-3" />
                </span>
                <span className="font-semibold text-[#22A06B]">+12.00%</span>
                <span className="text-[#8E95A2]">new this week</span>
              </div>
            </div>

            {/* KPI 2: Saved Jobs (Emerald #24B47E) */}
            <div
              onClick={() => navigate('/saved-jobs')}
              className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-[#EAECF0]/80 dark:border-gray-800 cursor-pointer hover:border-[#5E5CE6]/40 transition"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-[13px] font-medium text-[#6B7280] dark:text-gray-400">
                  Saved Jobs
                </span>
                <div className="w-9 h-9 rounded-[10px] bg-[#24B47E] flex items-center justify-center text-white">
                  <Bookmark className="w-4 h-4" />
                </div>
              </div>
              <p className="text-[26px] font-bold text-[#181D27] dark:text-white tabular-nums leading-tight mb-3">
                {savedCount.toLocaleString()}
              </p>
              <div className="flex items-center gap-1.5 text-[12px]">
                <span className="w-5 h-5 rounded-full bg-[#E7F8EF] text-[#22A06B] inline-flex items-center justify-center">
                  <ArrowUp className="w-3 h-3" />
                </span>
                <span className="font-semibold text-[#22A06B]">Bookmarked</span>
                <span className="text-[#8E95A2]">ready to apply</span>
              </div>
            </div>

            {/* KPI 3: Applied Jobs (Cyan #4DC2E2) */}
            <div
              onClick={() => navigate('/applied-jobs')}
              className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-[#EAECF0]/80 dark:border-gray-800 cursor-pointer hover:border-[#5E5CE6]/40 transition"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-[13px] font-medium text-[#6B7280] dark:text-gray-400">
                  Applied Jobs
                </span>
                <div className="w-9 h-9 rounded-[10px] bg-[#4DC2E2] flex items-center justify-center text-white">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <p className="text-[26px] font-bold text-[#181D27] dark:text-white tabular-nums leading-tight mb-3">
                {appliedCount.toLocaleString()}
              </p>
              <div className="flex items-center gap-1.5 text-[12px]">
                <span className="w-5 h-5 rounded-full bg-[#E7F8EF] text-[#22A06B] inline-flex items-center justify-center">
                  <ArrowUp className="w-3 h-3" />
                </span>
                <span className="font-semibold text-[#22A06B]">Tracked</span>
                <span className="text-[#8E95A2]">applications</span>
              </div>
            </div>
          </div>

          {/* Opportunity & Career Trend Spline Chart Card */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-[#EAECF0]/80 dark:border-gray-800 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-[12px] text-[#8E95A2] font-medium">Hiring &amp; opportunity trend</p>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-[22px] font-bold text-[#181D27] dark:text-white tabular-nums">
                    {totalOpportunities} Active Opportunities
                  </span>
                  <span className="text-[12px] font-semibold text-[#22A06B]">+14%</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setTimeframe((t) => (t === 'This Year' ? 'Last 6 Months' : 'This Year'))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#EAECF0] dark:border-gray-700 text-[12px] font-medium text-[#374151] dark:text-gray-300 hover:bg-[#F7F8FA] dark:hover:bg-gray-800 transition"
              >
                {timeframe}
                <ChevronDown className="w-3.5 h-3.5 text-[#8E95A2]" />
              </button>
            </div>

            <div className="relative w-full overflow-hidden">
              <svg viewBox={`0 0 ${chartW} ${chartH + 22}`} className="w-full h-48">
                <defs>
                  <linearGradient id="studentEmeraldFade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#73C698" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#73C698" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                {[0.2, 0.45, 0.7, 0.95].map((ratio, idx) => {
                  const y = padY + ratio * (chartH - padY * 2);
                  return (
                    <line
                      key={idx}
                      x1={padX}
                      y1={y}
                      x2={chartW - padX}
                      y2={y}
                      stroke="#EAECF0"
                      strokeWidth="1"
                    />
                  );
                })}
                <path d={areaPath} fill="url(#studentEmeraldFade)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#73C698"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <line
                  x1={activePoint.x}
                  y1={activePoint.y}
                  x2={activePoint.x}
                  y2={chartH - padY}
                  stroke="#9CA3AF"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                {pts.map((p, idx) => (
                  <g
                    key={p.label}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => setHoveredIdx(idx)}
                  >
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={idx === hoveredIdx ? 5 : 10}
                      fill={idx === hoveredIdx ? '#24B47E' : 'transparent'}
                      stroke={idx === hoveredIdx ? '#ffffff' : 'transparent'}
                      strokeWidth="2"
                    />
                    <text
                      x={p.x}
                      y={chartH + 10}
                      textAnchor="middle"
                      fontSize="11"
                      fill={idx === hoveredIdx ? '#181D27' : '#8E95A2'}
                      fontWeight={idx === hoveredIdx ? '600' : '400'}
                    >
                      {p.label}
                    </text>
                  </g>
                ))}
                <g
                  transform={`translate(${Math.min(Math.max(activePoint.x - 56, 8), chartW - 122)}, ${Math.max(
                    activePoint.y - 48,
                    4
                  )})`}
                >
                  <rect width="114" height="38" rx="8" fill="#1B2336" />
                  <text x="10" y="15" fontSize="9.5" fill="#9CA3AF">
                    {activePoint.label}, 2026
                  </text>
                  <circle cx="14" cy="27" r="3" fill="#24B47E" />
                  <text x="22" y="30" fontSize="10.5" fontWeight="600" fill="#ffffff">
                    Openings: {activePoint.value}
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* Right Column: Recent Month Donut Card */}
        <div className="xl:col-span-4 bg-white dark:bg-gray-900 rounded-2xl p-5 border border-[#EAECF0]/80 dark:border-gray-800 flex flex-col justify-between">
          <div>
            <h2 className="text-[14px] font-semibold text-[#181D27] dark:text-white">
              Recent month
            </h2>
            <p className="text-[12px] text-[#8E95A2]">Available categories</p>
          </div>

          <div className="my-5 flex items-center justify-center">
            <div className="relative w-44 h-44">
              <svg viewBox="0 0 160 160" className="w-44 h-44 -rotate-90">
                {donutSegments.map((seg) => {
                  const segLen = Math.max(0, (seg.pct / 100) * circ - 8);
                  const dashOffset = -((cumulative / 100) * circ);
                  cumulative += seg.pct;
                  return (
                    <circle
                      key={seg.label}
                      cx="80"
                      cy="80"
                      r={r}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="12"
                      strokeDasharray={`${segLen} ${circ}`}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] text-[#8E95A2]">Opportunities</span>
                <span className="text-[26px] font-bold text-[#181D27] dark:text-white tabular-nums">
                  {totalOpportunities}+
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            {donutSegments.map((seg) => (
              <button
                key={seg.label}
                type="button"
                onClick={() =>
                  onSelectTab(
                    seg.label.toLowerCase() as 'jobs' | 'competitions' | 'certifications' | 'events'
                  )
                }
                className="w-full flex items-center justify-between text-[13px] hover:bg-[#F7F8FA] dark:hover:bg-gray-800 px-2 py-1 rounded-lg transition"
              >
                <span className="flex items-center gap-2.5 text-[#4B5563] dark:text-gray-300">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  {seg.label}
                </span>
                <span className="font-semibold text-[#181D27] dark:text-white tabular-nums">
                  {seg.pct}%
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lower Full-Width Recommended Jobs Table */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-[#EAECF0]/80 dark:border-gray-800 overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between border-b border-[#EAECF0] dark:border-gray-800">
          <h3 className="text-[14px] font-semibold text-[#181D27] dark:text-white">
            Recommended Job Openings
          </h3>
          <button
            type="button"
            onClick={() => onSelectTab('jobs')}
            className="text-[12px] font-medium text-[#5E5CE6] hover:underline"
          >
            View all {jobs.length} jobs →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EAECF0] dark:border-gray-800 text-[11px] font-medium text-[#8E95A2] uppercase tracking-wider">
                <th className="py-3.5 pl-5 pr-3 w-10">
                  <input type="checkbox" className="rounded border-[#D0D5DD]" readOnly />
                </th>
                <th className="py-3.5 px-3"># Job</th>
                <th className="py-3.5 px-3">Role &amp; Company</th>
                <th className="py-3.5 px-3">Location</th>
                <th className="py-3.5 px-3">Type</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3">Deadline</th>
                <th className="py-3.5 pl-3 pr-5 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0] dark:divide-gray-800 text-[13px]">
              {jobs.slice(0, 6).map((job, idx) => {
                const status = getStatusBadge(job.deadline);
                return (
                  <tr
                    key={job.id}
                    className="hover:bg-[#F7F8FA]/80 dark:hover:bg-gray-800/40 transition-colors"
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <input type="checkbox" className="rounded border-[#D0D5DD]" />
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#6B7280] tabular-nums">
                      #{2300 + idx + 1}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#EEF2FF] text-[#5E5CE6] font-semibold text-xs flex items-center justify-center shrink-0">
                          {job.company?.charAt(0)?.toUpperCase() || 'J'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#181D27] dark:text-white truncate max-w-[220px]">
                            {job.title}
                          </p>
                          <p className="text-[11px] text-[#8E95A2] truncate">{job.company}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-[#4B5563] dark:text-gray-300">
                      {job.location}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#181D27] dark:text-white">
                      {job.type}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold ${status.bg} ${status.fg}`}
                      >
                        {status.text}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-[#6B7280] tabular-nums">
                      {formatDotDate(job.deadline)}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            navigate('/ats-analyzer', {
                              state: {
                                jdText: `${job.title} at ${job.company}\nLocation: ${job.location}\nSkills: ${(job.skills || []).join(', ')}\n\n${job.description}`,
                                jobTitle: `${job.title} — ${job.company}`,
                              },
                            })
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#EEF2FF] text-[#5E5CE6] hover:bg-[#E0E7FF] text-[11px] font-semibold inline-flex items-center gap-1 transition"
                        >
                          <FileSearch className="w-3 h-3" />
                          ATS
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectTab('jobs')}
                          className="p-1.5 rounded-lg border border-[#EAECF0] dark:border-gray-700 text-[#6B7280] hover:bg-[#F4F5F7] dark:hover:bg-gray-800 transition"
                          title="Open in Browse Jobs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentOverview;
