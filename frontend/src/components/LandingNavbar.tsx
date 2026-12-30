import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Shield, GraduationCap } from 'lucide-react';

const LandingNavbar: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#EAECF0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-full bg-[#5E5CE6] flex items-center justify-center text-white font-bold text-sm shadow-xs group-hover:scale-105 transition-transform">
            J
          </div>
          <div className="leading-tight">
            <span className="font-bold text-[16px] text-[#181D27] tracking-tight block">
              Job Master
            </span>
            <span className="text-[11px] text-[#8E95A2] block">Unified Career Platform</span>
          </div>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#4B5563]">
          <a href="#features" className="hover:text-[#181D27] transition">
            Features
          </a>
          <a href="#ai-tools" className="hover:text-[#181D27] transition">
            AI Suite
          </a>
          <a href="#portals" className="hover:text-[#181D27] transition">
            Portals
          </a>
        </div>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <Link
            to="/admin-login"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EAECF0] text-[13px] font-medium text-[#374151] hover:bg-[#F7F8FA] transition"
          >
            <Shield className="w-3.5 h-3.5 text-[#5E5CE6]" />
            Admin Login
          </Link>
          <Link
            to="/login"
            className="px-3.5 py-2 rounded-xl text-[13px] font-medium text-[#374151] hover:bg-[#F7F8FA] transition"
          >
            Student Login
          </Link>
          <Link
            to="/signup"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5E5CE6] hover:bg-[#4F4DD8] text-white text-[13px] font-semibold transition shadow-xs"
          >
            <GraduationCap className="w-4 h-4" />
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="md:hidden p-2 rounded-xl text-[#4B5563] hover:bg-[#F5F6F8]"
          aria-label="Toggle menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="md:hidden bg-white border-t border-[#EAECF0] px-4 py-4 space-y-2">
          <Link
            to="/login"
            onClick={() => setOpen(false)}
            className="block w-full text-center py-2.5 rounded-xl border border-[#EAECF0] text-[13px] font-semibold text-[#181D27]"
          >
            Student Login
          </Link>
          <Link
            to="/admin-login"
            onClick={() => setOpen(false)}
            className="block w-full text-center py-2.5 rounded-xl border border-[#EAECF0] text-[13px] font-semibold text-[#5E5CE6]"
          >
            Admin Login
          </Link>
          <Link
            to="/signup"
            onClick={() => setOpen(false)}
            className="block w-full text-center py-2.5 rounded-xl bg-[#5E5CE6] text-white text-[13px] font-semibold"
          >
            Create Student Account
          </Link>
        </div>
      )}
    </nav>
  );
};

export default LandingNavbar;
