import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { X, Briefcase, Trophy, Award, Calendar, FileText, User, FileSearch, Scan } from 'lucide-react';

interface SideMenuProps {
  isOpen: boolean;
  activeTab: 'jobs' | 'competitions' | 'certifications' | 'events' | 'problem-statements';
  jobsCount: number;
  competitionsCount: number;
  certificationsCount: number;
  eventsCount: number;
  problemStatementsCount: number;
  onClose: () => void;
  onTabChange: (tab: 'jobs' | 'competitions' | 'certifications' | 'events' | 'problem-statements') => void;
}

const SideMenu: React.FC<SideMenuProps> = ({
  isOpen,
  activeTab,
  jobsCount,
  competitionsCount,
  certificationsCount,
  eventsCount,
  problemStatementsCount,
  onClose,
  onTabChange,
}) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleTabClick = (tab: 'jobs' | 'competitions' | 'certifications' | 'events' | 'problem-statements') => {
    onTabChange(tab);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Side Menu Panel */}
      <motion.div
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        exit={{ x: -300 }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className="relative w-80 bg-[#fffff9]  shadow-2xl h-full overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-[#fffff9]  border-b border-gray-200  p-3 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 ">Browse Categories</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100  rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600 " />
          </button>
        </div>

        {/* Menu Items */}
        <div className="p-4 space-y-2">
          <button
            onClick={() => handleTabClick('jobs')}
            className={`w-full flex items-center justify-between p-4 rounded-lg transition-all duration-200 ${activeTab === 'jobs'
              ? 'bg-blue-100  text-blue-700  border border-blue-200 '
              : 'hover:bg-gray-100  text-gray-700 '
              }`}
          >
            <div className="flex items-center space-x-3">
              <Briefcase className="w-5 h-5" />
              <span className="font-medium">Jobs</span>
            </div>
            <span className="text-sm bg-[#fffff9]  px-2 py-1 rounded-full">
              {jobsCount}
            </span>
          </button>

          <button
            onClick={() => handleTabClick('competitions')}
            className={`w-full flex items-center justify-between p-4 rounded-lg transition-all duration-200 ${activeTab === 'competitions'
              ? 'bg-blue-100  text-blue-700  border border-blue-200 '
              : 'hover:bg-gray-100  text-gray-700 '
              }`}
          >
            <div className="flex items-center space-x-3">
              <Trophy className="w-5 h-5" />
              <span className="font-medium">Competitions</span>
            </div>
            <span className="text-sm bg-[#fffff9]  px-2 py-1 rounded-full">
              {competitionsCount}
            </span>
          </button>

          <button
            onClick={() => handleTabClick('certifications')}
            className={`w-full flex items-center justify-between p-4 rounded-lg transition-all duration-200 ${activeTab === 'certifications'
              ? 'bg-blue-100  text-blue-700  border border-blue-200 '
              : 'hover:bg-gray-100  text-gray-700 '
              }`}
          >
            <div className="flex items-center space-x-3">
              <Award className="w-5 h-5" />
              <span className="font-medium">Certifications</span>
            </div>
            <span className="text-sm bg-[#fffff9]  px-2 py-1 rounded-full">
              {certificationsCount}
            </span>
          </button>

          <button
            onClick={() => handleTabClick('events')}
            className={`w-full flex items-center justify-between p-4 rounded-lg transition-all duration-200 ${activeTab === 'events'
              ? 'bg-blue-100  text-blue-700  border border-blue-200 '
              : 'hover:bg-gray-100  text-gray-700 '
              }`}
          >
            <div className="flex items-center space-x-3">
              <Calendar className="w-5 h-5" />
              <span className="font-medium">Events</span>
            </div>
            <span className="text-sm bg-[#fffff9]  px-2 py-1 rounded-full">
              {eventsCount}
            </span>
          </button>

          <button
            onClick={() => handleTabClick('problem-statements')}
            className={`w-full flex items-center justify-between p-4 rounded-lg transition-all duration-200 ${activeTab === 'problem-statements'
              ? 'bg-blue-100  text-blue-700  border border-blue-200 '
              : 'hover:bg-gray-100  text-gray-700 '
              }`}
          >
            <div className="flex items-center space-x-3">
              <FileText className="w-5 h-5" />
              <span className="font-medium">Problem Statements</span>
            </div>
            <span className="text-sm bg-[#fffff9]  px-2 py-1 rounded-full">
              {problemStatementsCount}
            </span>
          </button>

          <button
            onClick={() => {
              // window.open('https://alliance-reume-maker.netlify.app/', '_blank');
              window.open('https://jm-resume-builder.netlify.app/', '_blank');
              onClose();
            }}
            className="w-full flex items-center justify-between p-4 rounded-lg transition-all duration-200 hover:bg-gray-100 text-gray-700"
          >
            <div className="flex items-center space-x-3">
              <User className="w-5 h-5" />
              <span className="font-medium">Resume Builder</span>
            </div>
          </button>

          <button
            onClick={() => {
              navigate('/ats-analyzer');
              onClose();
            }}
            className="w-full flex items-center justify-between p-4 rounded-lg transition-all duration-200 hover:bg-indigo-50 text-gray-700 hover:text-indigo-700"
          >
            <div className="flex items-center space-x-3">
              <FileSearch className="w-5 h-5" />
              <span className="font-medium">ATS Analyzer</span>
            </div>
          </button>

          <button
            onClick={() => {
              navigate('/job-scanner');
              onClose();
            }}
            className="w-full flex items-center justify-between p-4 rounded-lg transition-all duration-200 hover:bg-blue-50 text-gray-700 hover:text-blue-700"
          >
            <div className="flex items-center space-x-3">
              <Scan className="w-5 h-5" />
              <span className="font-medium">Job Scanner (JobGuard AI)</span>
            </div>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default SideMenu;
