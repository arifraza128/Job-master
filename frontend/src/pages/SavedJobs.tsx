import React from 'react';
import { motion } from 'framer-motion';
import { Bookmark } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import JobCard from '../components/JobCard';
import { SkeletonJobCard } from '../components/LoadingComponents';
import SimpleFooter from '../components/SimpleFooter';

const SavedJobs: React.FC = () => {
  const { savedJobs, isJobsLoading } = useAuth();
  
  // Debug logging
  console.log('🔍 SavedJobs component - savedJobs:', savedJobs);
  console.log('🔍 SavedJobs component - savedJobs type:', typeof savedJobs);
  console.log('🔍 SavedJobs component - savedJobs length:', savedJobs?.length);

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
              <Bookmark className="w-8 h-8 text-black" />
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Saved Jobs
              </h1>
            </div>
            <p className="text-black dark:text-gray-400">
              Keep track of jobs you're interested in applying for.
            </p>
          </motion.div>

          {savedJobs.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {isJobsLoading ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <SkeletonJobCard key={index} />
                ))
              ) : (
                savedJobs.map((savedJob, index) => (
                  <JobCard 
                    key={savedJob.id} 
                    job={savedJob.job} 
                    index={index}
                    savedJobId={savedJob.id} // Pass the saved job ID
                    isFromSavedPage={true} // Flag to indicate this is from saved jobs page
                  />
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
              <div className="w-24 h-24 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <Bookmark className="w-12 h-12 text-black dark:text-gray-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                No saved jobs yet
              </h3>
              <p className="text-black dark:text-gray-400 mb-6">
                Start browsing jobs and save the ones you're interested in.
              </p>
              <button
                onClick={() => window.location.href = '/dashboard'}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
              >
                Browse Jobs
              </button>
            </motion.div>
          )}

          {savedJobs.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-12 bg-[#fffff9] dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-8 text-center"
            >
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Ready to apply?
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                You have {savedJobs.length} saved {savedJobs.length === 1 ? 'job' : 'jobs'}. 
                Click on any job card to start your application process.
              </p>
            </motion.div>
          )}
        </div>
      </div>
      <SimpleFooter/>
    </div>
  );
};

export default SavedJobs