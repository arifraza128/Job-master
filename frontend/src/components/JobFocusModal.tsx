import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { API_CONFIG } from '../config/api';
import { 
  X, 
  ExternalLink, 
  MapPin, 
  Clock, 
  DollarSign, 
  Briefcase, 
  Users, 
  Calendar,
  BookmarkIcon,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useAuth, Job } from '../contexts/AuthContext';

interface JobFocusModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string | null;
  notificationTitle?: string;
  notificationMessage?: string;
}

const JobFocusModal: React.FC<JobFocusModalProps> = ({
  isOpen,
  onClose,
  jobId,
  notificationTitle,
  notificationMessage
}) => {
  const { jobs, toggleSavedJob, savedJobs } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJobDetails = useCallback(async () => {
    if (!jobId) return;
    
    setIsLoading(true);
    setError(null);

    try {
      // Find job in the existing jobs array first
      const existingJob = jobs.find(j => j.id === jobId);
      if (existingJob) {
        setJob(existingJob);
        setIsLoading(false);
        return;
      }

      // If not found, fetch from API
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Authentication required');
        setIsLoading(false);
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/jobs/${jobId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setJob(data.data);
        } else {
          setError(data.error || 'Failed to fetch job details');
        }
      } else {
        setError('Failed to fetch job details');
      }
    } catch (error) {
      console.error('Error fetching job details:', error);
      setError('An error occurred while fetching job details');
    } finally {
      setIsLoading(false);
    }
  }, [jobId, jobs]);

  useEffect(() => {
    if (isOpen && jobId) {
      fetchJobDetails();
    }
  }, [isOpen, jobId, fetchJobDetails]);

  const isJobSaved = job ? savedJobs.some(savedJob => savedJob.jobId === job.id) : false;

  const handleSaveJob = async () => {
    if (job) {
      await toggleSavedJob(job.id);
    }
  };

  const handleApply = () => {
    if (job?.applyLink) {
      window.open(job.applyLink, '_blank');
    }
  };

  const formatSalary = (salary: Job['salary']) => {
    if (!salary || salary.min === 0) return 'Salary not specified';
    
    const formatNumber = (num: number) => {
      if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
      if (num >= 1000) return `${(num / 1000).toFixed(0)}K`;
      return num.toString();
    };

    const min = formatNumber(salary.min);
    const max = formatNumber(salary.max);
    const currency = salary.currency || 'USD';
    const period = salary.period || 'year';

    return `${currency} ${min} - ${max} per ${period}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="w-full max-w-4xl max-h-[90vh] bg-white  rounded-2xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                {notificationTitle && (
                  <div className="mb-2">
                    <p className="text-blue-100 text-sm font-medium">Notification</p>
                    <p className="text-white text-lg font-semibold">{notificationTitle}</p>
                  </div>
                )}
                {notificationMessage && (
                  <p className="text-blue-100 text-sm">{notificationMessage}</p>
                )}
              </div>
              <button
                onClick={onClose}
                className="ml-4 p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600 ">Loading job details...</span>
              </div>
            ) : error ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                  <p className="text-red-600  font-medium">{error}</p>
                  <button
                    onClick={fetchJobDetails}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            ) : job ? (
              <div className="p-6">
                {/* Job Header */}
                <div className="mb-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h1 className="text-3xl font-bold text-gray-900  mb-2">
                        {job.title}
                      </h1>
                      <p className="text-xl text-gray-600  mb-2">
                        {job.company}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500 ">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4" />
                          <span>{job.location}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Briefcase className="w-4 h-4" />
                          <span>{job.type}</span>
                        </div>
                        {job.remote && (
                          <div className="flex items-center space-x-1">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span>Remote</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleSaveJob}
                        className={`p-2 rounded-lg transition-colors ${
                          isJobSaved
                            ? 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200   '
                        }`}
                      >
                        <BookmarkIcon className={`w-5 h-5 ${isJobSaved ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        onClick={handleApply}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Apply Now</span>
                      </button>
                    </div>
                  </div>

                  {/* Job Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-gray-50  p-4 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <DollarSign className="w-5 h-5 text-green-600" />
                        <span className="font-medium text-gray-900 ">Salary</span>
                      </div>
                      <p className="text-gray-600 ">{formatSalary(job.salary)}</p>
                    </div>
                    <div className="bg-gray-50  p-4 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Users className="w-5 h-5 text-blue-600" />
                        <span className="font-medium text-gray-900 ">Experience</span>
                      </div>
                      <p className="text-gray-600 ">{job.experience}</p>
                    </div>
                    <div className="bg-gray-50  p-4 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Calendar className="w-5 h-5 text-purple-600" />
                        <span className="font-medium text-gray-900 ">Deadline</span>
                      </div>
                      <p className="text-gray-600 ">
                        {job.deadline ? formatDate(job.deadline) : 'No deadline'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Job Details */}
                <div className="space-y-6">
                  {/* Description */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900  mb-3">
                      Job Description
                    </h3>
                    <div className="prose prose-gray  max-w-none">
                      <p className="text-gray-600  whitespace-pre-wrap">
                        {job.description}
                      </p>
                    </div>
                  </div>

                  {/* Requirements */}
                  {job.requirements && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900  mb-3">
                        Requirements
                      </h3>
                      <div className="prose prose-gray  max-w-none">
                        <p className="text-gray-600  whitespace-pre-wrap">
                          {job.requirements}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Benefits */}
                  {job.benefits && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900  mb-3">
                        Benefits
                      </h3>
                      <div className="prose prose-gray  max-w-none">
                        <p className="text-gray-600  whitespace-pre-wrap">
                          {job.benefits}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Skills */}
                  {job.skills && job.skills.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900  mb-3">
                        Required Skills
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {job.skills.map((skill, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-blue-100 text-blue-800   rounded-full text-sm font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tags */}
                  {job.tags && job.tags.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900  mb-3">
                        Tags
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {job.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-gray-100 text-gray-700   rounded-full text-sm"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Posted Info */}
                  <div className="border-t border-gray-200  pt-4">
                    <div className="flex items-center justify-between text-sm text-gray-500 ">
                      <div className="flex items-center space-x-4">
                        <span>Posted by {job.postedBy?.name || 'Unknown'}</span>
                        <span>•</span>
                        <span>{job.createdAt ? formatDate(job.createdAt) : 'Unknown date'}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>Updated {job.updatedAt ? formatDate(job.updatedAt) : 'Unknown date'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default JobFocusModal;

