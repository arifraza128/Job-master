import React from 'react';
import { motion } from 'framer-motion';
import { Award, ExternalLink, Building2, Clock, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';

export interface Certification {
  id: string;
  title: string;
  provider: string;
  type: 'technical' | 'professional' | 'academic' | 'industry' | 'skill-based';
  duration: string;
  cost: string;
  description: string;
  applicationLink: string;
  postedBy?: string;
  postedAt?: Date;
}

interface CertificationCardProps {
  certification: Certification;
  index?: number;
}

const CertificationCard: React.FC<CertificationCardProps> = ({ certification, index = 0 }) => {
  if (!certification) return null;

  const accentMap: Record<string, string> = {
    industry: '#5030E5',
    professional: '#8BC48A',
    technical: '#FFA500',
    academic: '#4DC2E2',
    'skill-based': '#D8727D',
  };

  const pillMap: Record<string, string> = {
    industry: 'bg-[#5030E5]/10 text-[#5030E5]',
    professional: 'bg-[#83C29D]/20 text-[#68B266]',
    technical: 'bg-[#DFA874]/20 text-[#D58D49]',
    academic: 'bg-[#4DC2E2]/15 text-[#0284C7]',
    'skill-based': 'bg-[#D8727D]/15 text-[#D8727D]',
  };

  const handleApply = () => {
    if (!certification.applicationLink) {
      toast.error('Enrollment link unavailable');
      return;
    }
    if (/^https?:\/\//i.test(certification.applicationLink)) {
      window.open(certification.applicationLink, '_blank', 'noopener,noreferrer');
    } else if (certification.applicationLink.includes('@')) {
      window.open(`mailto:${certification.applicationLink}`, '_blank');
    } else {
      navigator.clipboard.writeText(certification.applicationLink);
      toast.success('Application link copied to clipboard!');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.25) }}
      className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-[#E5E7EB]/90 dark:border-gray-800 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col h-full"
    >
      {/* Project M. Top Accent Bar */}
      <div
        className="h-[3px] w-full rounded-full mb-4"
        style={{ backgroundColor: accentMap[certification.type] || '#5030E5' }}
      />

      {/* Top Row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span
          className={`px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold capitalize ${
            pillMap[certification.type] || 'bg-[#5030E5]/10 text-[#5030E5]'
          }`}
        >
          {certification.type}
        </span>
        <Award className="w-4 h-4 text-[#5030E5]" />
      </div>

      {/* Title & Provider */}
      <h3 className="text-[17px] font-semibold text-[#0D062D] dark:text-white leading-snug mb-1">
        {certification.title}
      </h3>
      <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#787486] mb-2.5">
        <Building2 className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate">{certification.provider}</span>
      </div>

      {/* Description */}
      <p className="text-[12px] text-[#787486] dark:text-gray-400 leading-relaxed line-clamp-3 mb-4">
        {certification.description}
      </p>

      {/* Meta & Action */}
      <div className="mt-auto pt-3 border-t border-[#F0F0F0] dark:border-gray-800 space-y-2.5">
        <div className="flex items-center justify-between text-[11.5px] text-[#787486] gap-2">
          {certification.duration && (
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {certification.duration}
            </span>
          )}
          {certification.cost && (
            <span className="inline-flex items-center gap-1 font-medium text-[#0D062D] dark:text-gray-200 truncate">
              <IndianRupee className="w-3 h-3 text-[#68B266] shrink-0" />
              <span className="truncate">{certification.cost}</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleApply}
          className="w-full py-2 px-3 rounded-lg text-[12px] font-semibold bg-[#5030E5] hover:bg-[#4024C7] text-white transition inline-flex items-center justify-center gap-1.5"
        >
          <span>Explore Certification</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
};

export default CertificationCard;
