import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X, Briefcase, Trophy, Award, Calendar, FileText, User, FileSearch } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSideMenu } from '../contexts/SideMenuContext';
import { problemStatementsApi } from '../services/api';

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

  const handleTabClick = (tab: 'jobs' | 'competitions' | 'certifications' | 'events' | 'problem-statements') => {
    onTabChange(tab);
    onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-[60] flex transition-opacity duration-200 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Side Menu Panel */}
      <div
        className={`relative z-10 w-80 bg-[#fffff9] shadow-2xl h-full overflow-y-auto transform transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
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
        </div>
      </div>

      {/* Backdrop - click outside to close */}
      <div
        className="flex-1 bg-black/30 backdrop-blur-[1px]"
        onClick={onClose}
      />
    </div>
  );
};

export const GlobalStudentSideMenu: React.FC = () => {
  const { user, jobs, competitions, certifications, events } = useAuth();
  const { isSideMenuOpen, setIsSideMenuOpen } = useSideMenu();
  const location = useLocation();
  const navigate = useNavigate();
  const [problemStatementsCount, setProblemStatementsCount] = useState(0);

  useEffect(() => {
    if (user?.role !== 'student') return;
    let active = true;
    problemStatementsApi
      .getAll()
      .then((res) => {
        if (active && res.success && Array.isArray(res.data)) {
          setProblemStatementsCount(res.data.length);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.role]);

  useEffect(() => {
    setIsSideMenuOpen(false);
  }, [location.pathname, setIsSideMenuOpen]);

  if (user?.role !== 'student') return null;

  const params = new URLSearchParams(location.search);
  const tabParam = params.get('tab');
  const validTabs = ['jobs', 'competitions', 'certifications', 'events', 'problem-statements'] as const;
  const activeTab: (typeof validTabs)[number] =
    location.pathname === '/dashboard' && tabParam && (validTabs as readonly string[]).includes(tabParam)
      ? (tabParam as (typeof validTabs)[number])
      : 'jobs';

  const handleTabChange = (tab: (typeof validTabs)[number]) => {
    navigate(`/dashboard?tab=${tab}`);
  };

  return (
    <SideMenu
      isOpen={isSideMenuOpen}
      activeTab={activeTab}
      jobsCount={jobs.length}
      competitionsCount={competitions.length}
      certificationsCount={certifications.length}
      eventsCount={events.length}
      problemStatementsCount={problemStatementsCount}
      onClose={() => setIsSideMenuOpen(false)}
      onTabChange={handleTabChange}
    />
  );
};

export default SideMenu;
