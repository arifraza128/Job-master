import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Bookmark,
  ExternalLink,
  Building2,
  Calendar,
  IndianRupee,
  FileSearch,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Internship' | 'Part-time';
  remote: boolean;
  skills: string[];
  deadline: string;
  applyLink: string;
  description: string;
  salary?: {
    min?: number;
    max?: number;
    currency?: string;
    period?: string;
  };
}

interface JobCardProps {
  job: Job;
  index?: number;
  savedJobId?: string;
  isFromSavedPage?: boolean;
}

const JobCard: React.FC<JobCardProps> = ({ job, index = 0, savedJobId, isFromSavedPage = false }) => {
  const navigate = useNavigate();
  const { savedJobs, appliedJobs, toggleSavedJob, removeSavedJob, applyToJob } = useAuth();
  const isSaved = savedJobs.some((sj) => sj.jobId === job.id);

  const jobIdToCheck =
    isFromSavedPage && savedJobId
      ? savedJobs.find((sj) => sj.id === savedJobId)?.jobId || job.id
      : job.id;

  const isApplied = appliedJobs.some((aj) => aj.jobId === jobIdToCheck);

  const getDeadlineInfo = () => {
    if (!job.deadline) return { label: 'Open', pill: 'bg-[#83C29D]/20 text-[#68B266]', expired: false };
    const diffDays = Math.ceil(
      (new Date(job.deadline).getTime() - Date.now()) / (1000 * 3600 * 24)
    );
    if (diffDays < 0) return { label: 'Expired', pill: 'bg-[#D8727D]/15 text-[#D8727D]', expired: true };
    if (diffDays <= 5) return { label: `${diffDays}d left`, pill: 'bg-[#DFA874]/20 text-[#D58D49]', expired: false };
    return { label: 'Live', pill: 'bg-[#83C29D]/20 text-[#68B266]', expired: false };
  };

  const deadlineInfo = getDeadlineInfo();

  // Project M. Figma top accent bar color by Job Type
  const accentColor =
    job.type === 'Internship'
      ? '#FFA500'
      : job.type === 'Part-time'
      ? '#8BC48A'
      : '#5030E5';

  const typePill =
    job.type === 'Internship'
      ? 'bg-[#DFA874]/20 text-[#D58D49]'
      : job.type === 'Part-time'
      ? 'bg-[#83C29D]/20 text-[#68B266]'
      : 'bg-[#5030E5]/10 text-[#5030E5]';

  const handleSave = async () => {
    const wasSaved = isSaved;
    if (isFromSavedPage && savedJobId && wasSaved) {
      await removeSavedJob(savedJobId);
    } else {
      await toggleSavedJob(job.id);
    }
    toast.success(wasSaved ? 'Job removed from saved!' : 'Job saved!');
  };

  const handleApply = async () => {
    if (deadlineInfo.expired) {
      toast.error('Application deadline has passed.');
      return;
    }
    if (!isApplied) {
      const result = await applyToJob(jobIdToCheck);
      if (result.success) {
        toast.success('Application tracked!');
      }
    }
    if (job.applyLink) {
      const url = /^https?:\/\//i.test(job.applyLink) ? job.applyLink : `https://${job.applyLink}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.25) }}
      className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-[#E5E7EB]/90 dark:border-gray-800 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col h-full"
    >
      {/* Project M. Colored Top Accent Line */}
      <div className="h-[3px] w-full rounded-full mb-4" style={{ backgroundColor: accentColor }} />

      {/* Top Tag Row + Save Button */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={`px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold ${typePill}`}>
            {job.type}
          </span>
          <span className={`px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold ${deadlineInfo.pill}`}>
            {deadlineInfo.label}
          </span>
          {job.remote && (
            <span className="px-2 py-0.5 rounded-[4px] text-[11px] font-medium bg-[#F5F5F5] text-[#787486]">
              Remote
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          title={isFromSavedPage ? 'Remove from saved' : isSaved ? 'Unsave job' : 'Save job'}
          className={`p-1.5 rounded-lg transition ${
            isSaved
              ? 'bg-[#5030E5]/10 text-[#5030E5]'
              : 'text-[#787486] hover:bg-[#F5F5F5] dark:hover:bg-gray-800'
          }`}
        >
          {isFromSavedPage ? (
            <X className="w-4 h-4" />
          ) : (
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          )}
        </button>
      </div>

      {/* Title & Company */}
      <h3 className="text-[17px] font-semibold text-[#0D062D] dark:text-white leading-snug mb-1 line-clamp-2">
        {job.title}
      </h3>
      <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#787486] mb-2.5">
        <Building2 className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate">{job.company}</span>
      </div>

      {/* Description */}
      <p className="text-[12px] text-[#787486] dark:text-gray-400 leading-relaxed line-clamp-2 mb-3.5">
        {job.description}
      </p>

      {/* Skills */}
      {job.skills && job.skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {job.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F5F5F5] dark:bg-gray-800 text-[#52525B] dark:text-gray-300"
            >
              {skill}
            </span>
          ))}
          {job.skills.length > 4 && (
            <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F5F5F5] text-[#787486]">
              +{job.skills.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Meta Footer Info */}
      <div className="mt-auto pt-3 border-t border-[#F0F0F0] dark:border-gray-800 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#787486]">
          <span className="inline-flex items-center gap-1 truncate max-w-[55%]">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{job.location}</span>
          </span>
          {job.deadline && (
            <span className="inline-flex items-center gap-1 shrink-0">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(job.deadline).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          )}
        </div>

        {job.salary && (job.salary.min || job.salary.max) && (
          <div className="flex items-center gap-1 text-[12px] font-semibold text-[#0D062D] dark:text-gray-200">
            <IndianRupee className="w-3.5 h-3.5 text-[#68B266]" />
            <span>
              {job.salary.currency || 'INR'} {job.salary.min?.toLocaleString()}
              {job.salary.max && job.salary.max !== job.salary.min
                ? ` - ${job.salary.max.toLocaleString()}`
                : ''}
              {job.salary.period ? ` / ${job.salary.period}` : ''}
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleApply}
            disabled={deadlineInfo.expired || isApplied}
            className={`flex-1 py-2 px-3 rounded-lg text-[12px] font-semibold transition inline-flex items-center justify-center gap-1.5 ${
              deadlineInfo.expired || isApplied
                ? 'bg-[#F5F5F5] text-[#9CA3AF] cursor-not-allowed'
                : 'bg-[#5030E5] hover:bg-[#4024C7] text-white'
            }`}
          >
            <span>
              {deadlineInfo.expired
                ? 'Closed'
                : isApplied
                ? 'Applied'
                : 'Apply Now'}
            </span>
            {!deadlineInfo.expired && !isApplied && <ExternalLink className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() =>
              navigate('/ats-analyzer', {
                state: {
                  jdText: `${job.title} at ${job.company}\nLocation: ${job.location}\nSkills: ${job.skills.join(', ')}\n\n${job.description}`,
                  jobTitle: `${job.title} — ${job.company}`,
                },
              })
            }
            title="Check your resume ATS match against this job"
            className="py-2 px-3 rounded-lg text-[12px] font-semibold bg-[#5030E5]/10 text-[#5030E5] hover:bg-[#5030E5]/15 transition inline-flex items-center gap-1"
          >
            <FileSearch className="w-3.5 h-3.5" />
            <span>ATS Match</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default JobCard;
