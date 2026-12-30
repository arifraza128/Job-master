import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Calendar, Clock, Target, CheckSquare, X, AlertCircle, Send } from 'lucide-react';

interface ProblemStatementCardProps {
  problemStatement: {
    _id: string;
    title: string;
    description: string;
    objectives: string;
    requirements: string;
    deadline?: string;
    status: string;
    createdAt: string;
  };
  viewMode: 'grid' | 'list';
  onViewDetails?: () => void;
}

const ProblemStatementCard: React.FC<ProblemStatementCardProps> = ({ 
  problemStatement, 
  viewMode,
  onViewDetails
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isDeadlinePassed = problemStatement.deadline && new Date(problemStatement.deadline) < new Date();
  const isDeadlineNear = problemStatement.deadline && 
    new Date(problemStatement.deadline) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  if (viewMode === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#fffff9] dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700"
      >
        <div className="p-6 bg-[#fffff9]">
          <div className="flex items-start justify-between mb-4 bg-[#fffff9]">
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                {problemStatement.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">
                {problemStatement.description}
              </p>
            </div>
            <div className="flex items-center space-x-2 ml-4">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                problemStatement.status === 'active' 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  : problemStatement.status === 'completed'
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
              }`}>
                {problemStatement.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <Target className="w-4 h-4 mr-2" />
              <span className="line-clamp-1">{problemStatement.objectives}</span>
            </div>
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <CheckSquare className="w-4 h-4 mr-2" />
              <span className="line-clamp-1">{problemStatement.requirements}</span>
            </div>
            {problemStatement.deadline && (
              <div className={`flex items-center text-sm ${
                isDeadlinePassed 
                  ? 'text-red-600 dark:text-red-400' 
                  : isDeadlineNear 
                  ? 'text-orange-600 dark:text-orange-400' 
                  : 'text-gray-600 dark:text-gray-400'
              }`}>
                <Calendar className="w-4 h-4 mr-2" />
                <span>Due: {formatDate(problemStatement.deadline)}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
              <Clock className="w-4 h-4 mr-2" />
              <span>Posted: {formatDate(problemStatement.createdAt)}</span>
            </div>
             <button 
               onClick={onViewDetails}
               className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
             >
               View Details
             </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#fffff9] dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700 h-full"
    >
      <div className="p-6 h-full flex flex-col bg-[#fffff9]">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 text-black">
            <h3 className="text-lg font-semibold text-black dark:text-white mb-2 line-clamp-2">
              {problemStatement.title}
            </h3>
            <p className="text-black dark:text-gray-300 text-sm mb-3 line-clamp-3">
              {problemStatement.description}
            </p>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ml-2 ${
            problemStatement.status === 'active' 
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
              : problemStatement.status === 'completed'
              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
          }`}>
            {problemStatement.status}
          </span>
        </div>

        <div className="space-y-3 mb-4 flex-1">
          <div className="flex items-start text-sm text-gray-600 dark:text-gray-400">
            <Target className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-black" />
            <span className="line-clamp-2 text-black">{problemStatement.objectives}</span>
          </div>
          <div className="flex items-start text-sm text-gray-600 dark:text-gray-400">
            <CheckSquare className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-black" />
            <span className="line-clamp-2 text-black">{problemStatement.requirements}</span>
          </div>
          {problemStatement.deadline && (
            <div className={`flex items-center text-sm ${
              isDeadlinePassed 
                ? 'text-red-600 dark:text-red-400' 
                : isDeadlineNear 
                ? 'text-orange-600 dark:text-orange-400' 
                : 'text-gray-600 dark:text-gray-400'
            }`}>
              <Calendar className="w-4 h-4 mr-2 text-black" />
              <span className="text-black">Due: {formatDate(problemStatement.deadline)}</span>
            </div>
          )}
        </div>

        <div className="mt-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
              <Clock className="w-4 h-4 mr-2 text-black" />
              <span className="text-black">{formatDate(problemStatement.createdAt)}</span>
            </div>
          </div>
           <button 
             onClick={onViewDetails}
             className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
           >
             View Details
           </button>
        </div>
      </div>
    </motion.div>
  );
};

// Updated main component to include modal
const ProblemStatementCardWithModal: React.FC<ProblemStatementCardProps> = (props) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Pass the modal state to the card component
  const cardProps = {
    ...props,
    onViewDetails: () => setIsModalOpen(true)
  };

  return (
    <>
      <ProblemStatementCard {...cardProps} />
      <ProblemStatementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        problemStatement={props.problemStatement}
      />
    </>
  );
};

// Modal Component
const ProblemStatementModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  problemStatement: {
    _id: string;
    title: string;
    description: string;
    objectives: string;
    requirements: string;
    deadline?: string;
    status: string;
    createdAt: string;
  };
}> = ({ isOpen, onClose, problemStatement }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isDeadlinePassed = problemStatement.deadline && new Date(problemStatement.deadline) < new Date();
  const isDeadlineNear = problemStatement.deadline && 
    new Date(problemStatement.deadline) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const handleSubmitModel = () => {
    const subject = `Problem Statement Solution: ${problemStatement.title}`;
    const body = `Dear Job Master Team,

I would like to submit my solution for the following problem statement:

Problem Statement: ${problemStatement.title}
Description: ${problemStatement.description}

My Solution:
[Please describe your solution here]

Additional Notes:
[Any additional information or questions]

Best regards,
[Your Name]`;

    const mailtoLink = `mailto:jobmaster.2005@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoLink, '_blank');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="bg-[#fffff9] dark:bg-gray-900 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 bg-[#fffff9] dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 p-6 flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <FileText className="w-6 h-6 text-blue-600" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {problemStatement.title}
                </h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  problemStatement.status === 'active' 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : problemStatement.status === 'completed'
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                }`}>
                  {problemStatement.status}
                </span>
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  <span>Posted: {formatDateTime(problemStatement.createdAt)}</span>
                </div>
                {problemStatement.deadline && (
                  <div className={`flex items-center ${
                    isDeadlinePassed 
                      ? 'text-red-600 dark:text-red-400' 
                      : isDeadlineNear 
                      ? 'text-orange-600 dark:text-orange-400' 
                      : 'text-gray-600 dark:text-gray-400'
                  }`}>
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>Due: {formatDate(problemStatement.deadline)}</span>
                    {isDeadlinePassed && (
                      <AlertCircle className="w-4 h-4 ml-2 text-red-500" />
                    )}
                    {isDeadlineNear && !isDeadlinePassed && (
                      <AlertCircle className="w-4 h-4 ml-2 text-orange-500" />
                    )}
                  </div>
                )}
              </div>
            </div>
            <button 
              onClick={onClose}
              className="ml-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-black dark:text-gray-400" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Problem Description */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-blue-600" />
                Problem Description
              </h3>
              <div className="bg-[#fffff9] dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                <p className="text-black dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {problemStatement.description}
                </p>
              </div>
            </div>

            {/* Objectives */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                <Target className="w-5 h-5 mr-2 text-green-600" />
                Objectives
              </h3>
              <div className="bg-[#fffff9] dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                <p className="text-black dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {problemStatement.objectives}
                </p>
              </div>
            </div>

            {/* Requirements */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                <CheckSquare className="w-5 h-5 mr-2 text-purple-600" />
                Requirements
              </h3>
              <div className="bg-[#fffff9] dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                <p className="text-black dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {problemStatement.requirements}
                </p>
              </div>
            </div>

            {/* Deadline Warning */}
            {problemStatement.deadline && (
              <div className={`rounded-lg p-4 border-l-4 ${
                isDeadlinePassed 
                  ? 'bg-red-50 dark:bg-red-900/20 border-red-500' 
                  : isDeadlineNear 
                  ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-500' 
                  : 'bg-blue-50 dark:bg-blue-900/20 border-blue-500'
              }`}>
                <div className="flex items-center">
                  <AlertCircle className={`w-5 h-5 mr-2 ${
                    isDeadlinePassed 
                      ? 'text-red-500' 
                      : isDeadlineNear 
                      ? 'text-orange-500' 
                      : 'text-blue-500'
                  }`} />
                  <div>
                    <h4 className={`font-semibold ${
                      isDeadlinePassed 
                        ? 'text-red-800 dark:text-red-200' 
                        : isDeadlineNear 
                        ? 'text-orange-800 dark:text-orange-200' 
                        : 'text-blue-800 dark:text-blue-200'
                    }`}>
                      {isDeadlinePassed 
                        ? 'Deadline Passed' 
                        : isDeadlineNear 
                        ? 'Deadline Approaching' 
                        : 'Deadline Information'
                      }
                    </h4>
                    <p className={`text-sm ${
                      isDeadlinePassed 
                        ? 'text-red-700 dark:text-red-300' 
                        : isDeadlineNear 
                        ? 'text-orange-700 dark:text-orange-300' 
                        : 'text-blue-700 dark:text-blue-300'
                    }`}>
                      {isDeadlinePassed 
                        ? `The deadline for this problem statement was ${formatDate(problemStatement.deadline)}.`
                        : isDeadlineNear 
                        ? `The deadline for this problem statement is ${formatDate(problemStatement.deadline)}. Please submit your solution soon.`
                        : `The deadline for this problem statement is ${formatDate(problemStatement.deadline)}.`
                      }
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-[#fffff9] dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center">
            <button
              onClick={handleSubmitModel}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit Model</span>
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ProblemStatementCardWithModal;
