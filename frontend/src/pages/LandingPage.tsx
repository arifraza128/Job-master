import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Briefcase,
  ShieldCheck,
  FileSearch,
  Sparkles,
  Trophy,
  ArrowRight,
  CheckCircle2,
  Users,
  ArrowUp,
} from 'lucide-react';
import SimpleFooter from '../components/SimpleFooter';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#181D27] flex flex-col">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#EAECF0] text-[12px] font-semibold text-[#5E5CE6]">
              <Sparkles className="w-3.5 h-3.5" />
              Unified Student &amp; Admin Career Platform + AI Suite
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold text-[#181D27] tracking-tight leading-[1.12]">
              Discover verified careers,{' '}
              <span className="text-[#5E5CE6]">beat ATS filters</span>, and stop fake jobs.
            </h1>

            <p className="text-[15px] text-[#4B5563] leading-relaxed max-w-xl">
              Job Master brings verified jobs, hackathons, certifications, events,{' '}
              <strong>JobGuard AI</strong> fraud detection, <strong>AI Resume ATS Analyzer</strong>, and{' '}
              <strong>Gemini Gen AI</strong> career guidance together in one modern workspace.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#5E5CE6] hover:bg-[#4F4DD8] text-white text-[14px] font-semibold transition shadow-xs"
              >
                Enter Student Portal
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/admin-login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-gray-50 border border-[#EAECF0] text-[#181D27] text-[14px] font-semibold transition"
              >
                Admin / Faculty Login
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-[12px] text-[#6B7280]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#22A06B]" /> Gmail OTP Verified
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#22A06B]" /> 98.46% JobGuard ROC-AUC
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#22A06B]" /> 100% AWS Cloud
              </span>
            </div>
          </motion.div>

          {/* Right: Dribbble-Style Live Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="bg-white rounded-2xl border border-[#EAECF0] p-5 shadow-sm space-y-4">
              {/* Mini Topbar */}
              <div className="flex items-center justify-between pb-3 border-b border-[#EAECF0]">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#5E5CE6] text-white text-[11px] font-bold flex items-center justify-center">
                    J
                  </div>
                  <span className="text-[13px] font-semibold text-[#181D27]">
                    Job Master Workspace
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#E7F8EF] text-[#22A06B] text-[11px] font-semibold">
                  All Systems Live
                </span>
              </div>

              {/* 3 Mini KPI Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#F7F8FA] rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] text-[#6B7280] font-medium">Open Jobs</span>
                    <span className="w-7 h-7 rounded-lg bg-[#F5A623] text-white flex items-center justify-center">
                      <Briefcase className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <p className="text-[20px] font-bold text-[#181D27] tabular-nums">10+</p>
                  <span className="text-[11px] text-[#22A06B] font-semibold inline-flex items-center gap-0.5">
                    <ArrowUp className="w-3 h-3" /> +12%
                  </span>
                </div>

                <div className="bg-[#F7F8FA] rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] text-[#6B7280] font-medium">Programs</span>
                    <span className="w-7 h-7 rounded-lg bg-[#24B47E] text-white flex items-center justify-center">
                      <Trophy className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <p className="text-[20px] font-bold text-[#181D27] tabular-nums">12+</p>
                  <span className="text-[11px] text-[#22A06B] font-semibold inline-flex items-center gap-0.5">
                    <ArrowUp className="w-3 h-3" /> +8.5%
                  </span>
                </div>

                <div className="bg-[#F7F8FA] rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] text-[#6B7280] font-medium">JobGuard AI</span>
                    <span className="w-7 h-7 rounded-lg bg-[#4DC2E2] text-white flex items-center justify-center">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <p className="text-[20px] font-bold text-[#181D27] tabular-nums">98.5%</p>
                  <span className="text-[11px] text-[#5E5CE6] font-semibold">ROC-AUC</span>
                </div>
              </div>

              {/* Mini Spline Chart */}
              <div className="bg-[#F7F8FA] rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] font-semibold text-[#181D27]">
                    Placement &amp; ATS Activity
                  </span>
                  <span className="text-[11px] text-[#22A06B] font-semibold">+14% this month</span>
                </div>
                <svg viewBox="0 0 420 95" className="w-full h-24">
                  <defs>
                    <linearGradient id="heroSpline" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#73C698" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#73C698" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 10 70 C 55 45, 75 55, 115 42 C 155 29, 175 62, 215 48 C 255 34, 285 18, 325 32 C 365 46, 390 25, 410 20 L 410 90 L 10 90 Z"
                    fill="url(#heroSpline)"
                  />
                  <path
                    d="M 10 70 C 55 45, 75 55, 115 42 C 155 29, 175 62, 215 48 C 255 34, 285 18, 325 32 C 365 46, 390 25, 410 20"
                    fill="none"
                    stroke="#73C698"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* AI Suite & Features Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[#5E5CE6]">
            Everything in One Workspace
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#181D27] mt-1">
            Built for Students, Placement Cells &amp; Admins
          </h2>
        </div>

        <div id="ai-tools" className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl p-6 border border-[#EAECF0] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5A623] text-white flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
            <h3 className="text-[16px] font-semibold text-[#181D27]">
              Unified Opportunity Hub
            </h3>
            <p className="text-[13px] text-[#4B5563] leading-relaxed">
              Browse verified jobs, internships, hackathons, certifications, campus events, and industry problem statements with real-time saving and application tracking.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#EAECF0] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#24B47E] text-white flex items-center justify-center">
              <FileSearch className="w-5 h-5" />
            </div>
            <h3 className="text-[16px] font-semibold text-[#181D27]">
              AI Resume ATS Analyzer + Gemini
            </h3>
            <p className="text-[13px] text-[#4B5563] leading-relaxed">
              Upload your PDF/DOCX resume against any job description for calibrated match scores, parseability checks, Gemini bullet rewriting, and Overleaf-ready LaTeX/DOCX/PDF export.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#EAECF0] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#5E5CE6] text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-[16px] font-semibold text-[#181D27]">
              JobGuard AI Scam Scanner
            </h3>
            <p className="text-[13px] text-[#4B5563] leading-relaxed">
              Admin-grade dual ML fraud detector (HistGradientBoosting on 783k URLs + TF-IDF Logistic Regression on 17.8k job postings) to verify listings before publishing.
            </p>
          </div>
        </div>
      </section>

      {/* Role Portals Section */}
      <section id="portals" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl p-7 border border-[#EAECF0] flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="inline-block px-2.5 py-1 rounded-md bg-[#E7F8EF] text-[#22A06B] text-[11px] font-semibold">
                Student Portal
              </span>
              <h3 className="text-xl font-bold text-[#181D27]">For Students &amp; Job Seekers</h3>
              <p className="text-[13px] text-[#4B5563]">
                Track your applications, bookmark roles, optimize your resume with ATS Analyzer &amp; Gemini AI, and never miss a hackathon or certification deadline.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl bg-[#5E5CE6] hover:bg-[#4F4DD8] text-white text-[13px] font-semibold transition"
              >
                Student Login
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-xl border border-[#EAECF0] text-[#181D27] text-[13px] font-semibold hover:bg-[#F7F8FA] transition"
              >
                Sign Up Free
              </Link>
            </div>
          </div>

          <div className="bg-[#8E82F6] rounded-2xl p-7 text-white flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/20 text-white text-[11px] font-semibold">
                <Users className="w-3.5 h-3.5" /> Admin &amp; Faculty Portal
              </span>
              <h3 className="text-xl font-bold">For Placement Cells &amp; Admins</h3>
              <p className="text-[13px] text-white/90">
                Verify external job links with JobGuard AI, auto-fill new postings, monitor student engagement analytics, and manage all campus opportunities from one dashboard.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Link
                to="/admin-login"
                className="px-4 py-2 rounded-xl bg-white text-[#181D27] text-[13px] font-semibold hover:bg-gray-50 transition"
              >
                Admin Login
              </Link>
              <Link
                to="/admin-signup"
                className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[13px] font-semibold transition"
              >
                Register Admin
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-auto">
        <SimpleFooter />
      </div>
    </div>
  );
};

export default LandingPage;
