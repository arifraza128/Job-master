import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Bookmark, ExternalLink, Building,Briefcase, Calendar, IndianRupee, X, CheckCircle, AlertTriangle, Clock, XCircle, FileSearch, Shield } from 'lucide-react';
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
  savedJobId?: string; // ID of the saved job record
  isFromSavedPage?: boolean; // Flag to indicate if this is from saved jobs page
}

const JobCard: React.FC<JobCardProps> = ({ job, index = 0, savedJobId, isFromSavedPage = false }) => {
  const navigate = useNavigate();
  const { savedJobs, appliedJobs, toggleSavedJob, removeSavedJob, applyToJob } = useAuth();
  const isSaved = savedJobs.some(savedJob => savedJob.jobId === job.id);
  
  // Get the correct job ID for checking if already applied
  const jobIdToCheck = isFromSavedPage && savedJobId 
    ? savedJobs.find(sj => sj.id === savedJobId)?.jobId || job.id
    : job.id;
  
  const isApplied = appliedJobs.some(appliedJob => appliedJob.jobId === jobIdToCheck);

  // Debug logging
  console.log(`🔍 JobCard ${job.id}: savedJobs length:`, savedJobs.length);
  console.log(`🔍 JobCard ${job.id}: job.id:`, job.id);
  console.log(`🔍 JobCard ${job.id}: jobIdToCheck:`, jobIdToCheck);
  console.log(`🔍 JobCard ${job.id}: savedJobs jobIds:`, savedJobs.map(sj => sj.jobId));
  console.log(`🔍 JobCard ${job.id}: appliedJobs jobIds:`, appliedJobs.map(aj => aj.jobId));
  console.log(`🔍 JobCard ${job.id}: isSaved:`, isSaved);
  console.log(`🔍 JobCard ${job.id}: isApplied:`, isApplied);
  console.log(`🔍 JobCard ${job.id}: savedJobId:`, savedJobId);
  console.log(`🔍 JobCard ${job.id}: isFromSavedPage:`, isFromSavedPage);

  // Calculate deadline status
  const getDeadlineStatus = () => {
    if (!job.deadline) return { status: 'No Deadline', color: 'gray', bgColor: '', textColor: 'text-black', icon: Clock };
    
    const deadline = new Date(job.deadline);
    const now = new Date();
    const timeDiff = deadline.getTime() - now.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    if (daysDiff < 0) {
      return { 
        status: 'Expired', 
        color: 'red', 
        bgColor: '', 
        textColor: 'text-black',
        icon: XCircle
      };
    } else if (daysDiff <= 3) {
      return { 
        status: 'Expiring Soon', 
        color: 'orange', 
        bgColor: '', 
        textColor: 'text-black',
        icon: AlertTriangle
      };
    } else if (daysDiff <= 7) {
      return { 
        status: 'Expiring This Week', 
        color: 'yellow', 
        bgColor: '', 
        textColor: 'text-black',
        icon: Clock
      };
    } else {
      return { 
        status: 'Live', 
        color: 'blue', 
        bgColor: '', 
        textColor: 'text-black',
        icon: CheckCircle
      };
    }
  };

  const deadlineStatus = getDeadlineStatus();

  const handleSave = async () => {
    const wasSaved = isSaved; // Store the current state before toggling
    console.log(`🔍 JobCard ${job.id}: handleSave called, wasSaved:`, wasSaved);
    
    if (isFromSavedPage && savedJobId && wasSaved) {
      // If we're on the saved jobs page and have a savedJobId, remove it directly
      console.log(`🔍 JobCard ${job.id}: Removing saved job with ID:`, savedJobId);
      await removeSavedJob(savedJobId);
    } else {
      // Normal toggle behavior
      await toggleSavedJob(job.id);
    }
    
    // Show appropriate message based on the previous state
    if (wasSaved) {
      toast.success('Job removed from saved!');
    } else {
      toast.success('Job saved!');
    }
  };

  const handleApply = async () => {
    try {
      console.log('🔍 JobCard handleApply: Using job ID:', jobIdToCheck);
      console.log('🔍 JobCard handleApply: Job data:', job);
      
      // Apply to the job directly
      const result = await applyToJob(jobIdToCheck);
      
      if (result.success) {
        toast.success('Job applied successfully! Check your Applied Jobs page.');
      } else {
        toast.error(result.error || 'Failed to apply to job. Please try again.');
        return;
      }

      // Open the application link if it exists
      if (job.applyLink) {
        if (job.applyLink.startsWith('http://') || job.applyLink.startsWith('https://')) {
          window.open(job.applyLink, '_blank');
        } else if (job.applyLink.includes('@')) {
          // Email address
          window.open(`mailto:${job.applyLink}`, '_blank');
        } else if (job.applyLink.includes('+') || job.applyLink.replace(/\D/g, '').length >= 10) {
          // Phone number
          window.open(`tel:${job.applyLink}`, '_blank');
        } else {
          // Other text - just copy to clipboard
          navigator.clipboard.writeText(job.applyLink);
          toast.success('Application link copied to clipboard!');
        }
      } else {
        toast.error('No application link available for this job.');
      }
    } catch (error) {
      console.error('Error applying to job:', error);
      toast.error('Failed to apply to job. Please try again.');
    }
  };

  const handleRemove = async () => {
    if (!savedJobId) {
      toast.error('Cannot remove job: No saved job ID found');
      return;
    }

    try {
      await removeSavedJob(savedJobId);
      toast.success('Job removed from saved list');
    } catch (error) {
      console.error('Error removing job:', error);
      toast.error('Failed to remove job. Please try again.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-600  overflow-hidden h-full flex flex-col"
      style={{
        background: 'var(--card-bg)',
      }}
      data-aos="fade-up"
      data-aos-delay={index * 100}
    >
      {/* Header Section */}
      <div className="p-4 pb-3 flex-1">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold text-gray-900  mb-2 leading-tight line-clamp-2">
              {job.title}
            </h3>
            <div className="flex items-center space-x-2 text-black mb-2">
              <Building className="w-4 h-4 flex-shrink-0 text-black" />
              <span className="font-medium truncate">{job.company}</span>
            </div>
          </div>
          <div className="ml-3 flex items-center space-x-2">
            {!isFromSavedPage && (
              <button
                onClick={handleSave}
                className={`p-2.5 rounded-xl transition-all duration-300 backdrop-blur-md flex-shrink-0 ${
                  isSaved 
                    ? '  text-blue-600 ' 
                    : 'bg-white/10 /10 text-gray-500  hover:bg-white/20  hover:text-gray-700  border border-white/20 '
                }`}
                style={{
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)'
                }}
              >
                <Bookmark className={`w-5 h-5 text-black ${isSaved ? 'fill-current' : ''}`} />
              </button>
            )}
            
            {isFromSavedPage && (
              <button
                onClick={handleRemove}
                className="p-2.5 rounded-xl transition-all duration-300 backdrop-blur-md flex-shrink-0 bg-white/10 text-black"
                style={{
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)'
                }}
                title="Remove from saved jobs"
              >
                <X className="w-5 h-5 text-black" />
              </button>
            )}
          </div>
        </div>

        {/* Job Type Badge */}
        <div className="mb-3 flex items-center justify-between">
          <span className={`inline-flex items-center space-x-2 py-1.5 rounded-full text-xs font-semibold ${
            job.type === 'Full-time' 
              ? 'text-black'
              : job.type === 'Internship'
              ? 'text-blue-700 '
              : 'text-yellow-700 '
          }`}>
            <Briefcase className="w-4 h-4" />
            <span>{job.type}</span>
          </span>
          
          <div className="flex items-center space-x-2">
            {/* Applied Badge */}
            {isApplied && (
              <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-green-100 text-green-700  ">
                <span className="mr-1">✓</span>
                Applied
              </span>
            )}
            
            {/* Deadline Status Badge */}
            <span className={`inline-flex items-center text-xs font-semibold ${deadlineStatus.textColor}`}>
              <deadlineStatus.icon className="w-4 h-4 mr-1" />
              {deadlineStatus.status}
            </span>
          </div>
        </div>

        {/* Location and Deadline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div className="flex items-center space-x-2 text-sm text-black">
            <MapPin className="w-4 h-4 flex-shrink-0 text-black" />
            <div className="min-w-0">
              <span className="truncate block">{job.location}</span>
              {job.remote && (
                <span className="text-green-600  text-xs font-medium">Remote Available</span>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2 text-sm text-black">
            <Calendar className="w-4 h-4 flex-shrink-0 text-black" />
            <div className="min-w-0 flex-1">
              <div className="break-words">
                <span className="font-medium">Deadline:</span>
                <span className="ml-1">
                  {job.deadline ? new Date(job.deadline).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  }) : 'No deadline'}
                </span>
              </div>
              {job.deadline && (
                <div className="text-xs mt-1">
                  {(() => {
                    const deadline = new Date(job.deadline);
                    const now = new Date();
                    const timeDiff = deadline.getTime() - now.getTime();
                    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
                    
                    if (daysDiff < 0) {
                      return <span className="text-red-600 ">Expired {Math.abs(daysDiff)} day{Math.abs(daysDiff) !== 1 ? 's' : ''} ago</span>;
                    } else if (daysDiff === 0) {
                      return <span className="text-orange-600 ">Expires today!</span>;
                    } else if (daysDiff === 1) {
                      return <span className="text-orange-600 ">Expires tomorrow</span>;
                    } else if (daysDiff <= 7) {
                      return <span className="text-yellow-600 ">Expires in {daysDiff} days</span>;
                    } else {
                      return <span className="text-blue-600 ">Expires in {daysDiff} days</span>;
                    }
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Salary Display */}
        {job.salary && job.salary.min && (
          <div className="flex items-center space-x-1 mb-3 p-1 rounded-md w-fit">
            <IndianRupee className="w-4 h-4 text-black flex-shrink-0" />
            <span className="text-[14px] font-semibold text-black ">
              {job.salary.currency || 'USD'} {job.salary.min.toLocaleString()}
              {job.salary.max && ` - ${job.salary.max.toLocaleString()}`}
              {job.salary.period && ` ${job.salary.period}`}
            </span>
          </div>
        )}
      </div>

      {/* Skills Section */}
      {job.skills.length > 0 && (
        <div className="px-4 pb-3">
          <div className="flex flex-wrap gap-2">
            {job.skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#fffddd] border-[#c5c5c5]"
                style={{ 
                  // backgroundColor: 'rgb(255,247,237)',
                  // borderColor: 'rgb(255,235,205)',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  color: 'black'
                }}
              >
                {skill}
              </span>
            ))}
            {job.skills.length > 4 && (
              <span 
                className="px-3 py-1.5 rounded-lg text-xs font-medium"
                style={{ 
                  backgroundColor: 'rgb(255,247,237)',
                  borderColor: 'rgb(255,235,205)',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  color: 'black'
                }}
              >
                +{job.skills.length - 4} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Description */}
      <div className="px-4 pb-3">
        <p className="text-black  text-sm leading-relaxed line-clamp-3">
          {job.description}
        </p>
      </div>

      {/* Apply Button & Integrated AI Tools */}
      <div className="px-4 pb-4 mt-auto">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleApply}
            disabled={deadlineStatus.status === 'Expired' || isApplied}
            className={`w-fit py-1.5 px-3 rounded-md font-semibold transition-all duration-300 flex items-center justify-center space-x-1 shadow-lg hover:shadow-xl transform backdrop-blur-md border border-white/20 relative overflow-hidden group ${
              deadlineStatus.status === 'Expired' || isApplied
                ? 'bg-gray-400  text-gray-200  cursor-not-allowed opacity-60'
                : 'bg-gradient-to-r from-indigo-600/90 to-blue-600/90 hover:from-indigo-700 hover:to-blue-700 text-white hover:shadow-xl '
            }`}
            style={{
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)'
            }}
          >
            <span className="relative z-10">
              {deadlineStatus.status === 'Expired' 
                ? 'Application Closed' 
                : isApplied 
                  ? 'Already Applied' 
                  : 'Apply Now'
              }
            </span>
            {deadlineStatus.status !== 'Expired' && !isApplied && (
              <ExternalLink className="w-4 h-4 relative z-10 text-white" />
            )}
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
            className="py-1.5 px-2.5 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition flex items-center gap-1"
          >
            <FileSearch className="w-3.5 h-3.5" />
            <span>ATS Match</span>
          </button>

          {job.applyLink && (
            <button
              type="button"
              onClick={() =>
                navigate('/job-scanner', {
                  state: { url: job.applyLink },
                })
              }
              title="Verify this job link with JobGuard AI"
              className="py-1.5 px-2.5 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition flex items-center gap-1"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Scan Link</span>
            </button>
          )}
        </div>
        
        {/* Additional deadline info below button */}
        {deadlineStatus.status === 'Expired' && (
          <p className="text-center text-xs text-red-600  mt-2">
            This position is no longer accepting applications
          </p>
        )}
      </div>
    </motion.div>
  );
};

export default JobCard;
