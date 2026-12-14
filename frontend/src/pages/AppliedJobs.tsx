import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, UserCheck, XCircle, AlertCircle, X,  } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { SkeletonJobCard } from '../components/LoadingComponents';
import SimpleFooter from '../components/SimpleFooter';

const AppliedJobs: React.FC = () => {
  const { appliedJobs, isJobsLoading, removeAppliedJob } = useAuth();
  
  // Debug logging
  console.log('🔍 AppliedJobs component - appliedJobs:', appliedJobs);

  // Handle removing applied job
  const handleRemoveAppliedJob = async (appliedJobId: string) => {
    try {
      const result = await removeAppliedJob(appliedJobId);
      if (result.success) {
        // Toast notification will be handled by the context
      } else {
        console.error('Failed to remove applied job:', result.error);
      }
    } catch (error) {
      console.error('Error removing applied job:', error);
    }
  };


  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'submitted':
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case 'reviewing':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'interviewed':
        return <UserCheck className="w-4 h-4 text-purple-500" />;
      case 'accepted':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
      case 'reviewing':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'interviewed':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300';
      case 'accepted':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
    }
  };

  return (
    <div className="min-h-screen bg-[#fffff9] dark:bg-gray-900 flex flex-col">
      <div className="flex-1 pt-5">
        <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-3 mb-2">
            <CheckCircle className="w-8 h-8 text-black" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Applied Jobs
            </h1>
          </div>
          <p className="text-black dark:text-gray-400">
            Track your job applications and their current status.
          </p>
        </motion.div>

        {/* Simple Total Count */}
        {appliedJobs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <div className="bg-[#fffff9] dark:bg-gray-800/50 backdrop-blur-sm rounded-lg border border-gray-200/50 dark:border-gray-700/50 p-4">
              <div className="flex items-center justify-center">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  <span className="text-lg font-medium text-gray-700 dark:text-gray-300">
                    Total Applied Jobs: 
                  </span>
                  <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {appliedJobs.length}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {appliedJobs.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            {isJobsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, index) => (
                  <SkeletonJobCard key={index} />
                ))}
              </div>
            ) : (
              appliedJobs.map((savedJob, index) => (
                <motion.div
                  key={savedJob.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-bg-[#fffff9] dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                          {savedJob.job.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-2">
                          {savedJob.job.company}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(savedJob.applicationStatus || 'pending')}
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(savedJob.applicationStatus || 'pending')}`}>
                          {savedJob.applicationStatus || 'Pending'}
                        </span>
                        <button
                          onClick={() => handleRemoveAppliedJob(savedJob.id)}
                          className="p-2 rounded-lg transition-all duration-200 bg-red-100 text-red-600 hover:bg-red-200 hover:text-red-700"
                          title="Remove from applied jobs"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="text-sm">
                        <span className="font-medium text-gray-600 dark:text-gray-400">Applied Date:</span>
                        <p className="text-gray-900 dark:text-white">
                          {savedJob.appliedAt ? new Date(savedJob.appliedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          }) : 'Not available'}
                        </p>
                      </div>
                      <div className="text-sm">
                        <span className="font-medium text-gray-600 dark:text-gray-400">Job Type:</span>
                        <p className="text-gray-900 dark:text-white">{savedJob.job.type}</p>
                      </div>
                      <div className="text-sm">
                        <span className="font-medium text-gray-600 dark:text-gray-400">Location:</span>
                        <p className="text-gray-900 dark:text-white">{savedJob.job.location}</p>
                      </div>
                    </div>

                    {savedJob.notes && (
                      <div className="mb-4">
                        <span className="font-medium text-gray-600 dark:text-gray-400 text-sm">Notes:</span>
                        <p className="text-gray-900 dark:text-white text-sm mt-1">{savedJob.notes}</p>
                      </div>
                    )}

                    <div className="flex items-center justify-end">
                      <a
                        href={savedJob.job.applyLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm font-medium"
                      >
                        View Application →
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24  dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-black dark:text-gray-500" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No applied jobs yet
            </h3>
            <p className="text-black dark:text-gray-400 mb-6">
              Start applying to jobs from the dashboard to track your applications here.
            </p>
            <button
              onClick={() => window.location.href = '/dashboard'}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
            >
              Browse Jobs
            </button>
          </motion.div>
        )}

        {appliedJobs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-12 bg-bg-[#fffff9] dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-8 text-center"
          >
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Application Tips
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Keep track of your application status and follow up with employers when appropriate. 
              Good luck with your job search!
            </p>
          </motion.div>
        )}
        </div>
      </div>
      <SimpleFooter />
    </div>
  );
};

export default AppliedJobs;
