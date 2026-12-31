import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X, Briefcase, Trophy, Award, Calendar, FileText, User, FileSearch } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSideMenu } from '../contexts/SideMenuContext';
import { problemStatementsApi } from '../services/api';

type CategoryTab = 'jobs' | 'competitions' | 'certifications' | 'events' | 'problem-statements';

interface SideMenuProps {
  isOpen: boolean;
  activeTab: CategoryTab;
  jobsCount: number;
  competitionsCount: number;
  certificationsCount: number;
  eventsCount: number;
  problemStatementsCount: number;
  onClose: () => void;
  onTabChange: (tab: CategoryTab) => void;
}

// StrictMode-safe in-memory cache so problem statements count is fetched once, never on sidebar toggle
let cachedProblemStatementsPromise: Promise<number> | null = null;

function fetchProblemStatementsCountOnce(): Promise<number> {
  if (!cachedProblemStatementsPromise) {
    cachedProblemStatementsPromise = problemStatementsApi
      .getAll()
      .then((res) => (res.success && Array.isArray(res.data) ? res.data.length : 0))
      .catch(() => 0);
  }
  return cachedProblemStatementsPromise;
}

const SideMenu: React.FC<SideMenuProps> = React.memo(
  ({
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
    const closeBtnRef = useRef<HTMLButtonElement>(null);

    // Keyboard support: close on Escape
    useEffect(() => {
      if (!isOpen) return;
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    // Lock background scroll on mobile/tablet (< 1024px) while overlay drawer is open
    useEffect(() => {
      if (!isOpen) return;
      const isDesktop = window.innerWidth >= 1024;
      if (isDesktop) return;

      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }, [isOpen]);

    // Move focus into drawer when opened for keyboard accessibility
    useEffect(() => {
      if (isOpen) {
        const timer = window.setTimeout(() => {
          closeBtnRef.current?.focus({ preventScroll: true });
        }, 50);
        return () => window.clearTimeout(timer);
      }
    }, [isOpen]);

    const handleTabClick = useCallback(
      (tab: CategoryTab) => {
        onTabChange(tab);
        onClose();
      },
      [onTabChange, onClose]
    );

    const handleOpenResumeBuilder = useCallback(() => {
      window.open('https://jm-resume-builder.netlify.app/', '_blank', 'noopener,noreferrer');
      onClose();
    }, [onClose]);

    const handleOpenAts = useCallback(() => {
      navigate('/ats-analyzer');
      onClose();
    }, [navigate, onClose]);

    const categoryItems = useMemo(
      () => [
        { id: 'jobs' as const, label: 'Jobs', icon: Briefcase, count: jobsCount },
        { id: 'competitions' as const, label: 'Competitions', icon: Trophy, count: competitionsCount },
        { id: 'certifications' as const, label: 'Certifications', icon: Award, count: certificationsCount },
        { id: 'events' as const, label: 'Events', icon: Calendar, count: eventsCount },
        {
          id: 'problem-statements' as const,
          label: 'Problem Statements',
          icon: FileText,
          count: problemStatementsCount,
        },
      ],
      [jobsCount, competitionsCount, certificationsCount, eventsCount, problemStatementsCount]
    );

    const itemTabIndex = isOpen ? 0 : -1;

    return (
      <>
        {/* Backdrop: full-screen on mobile/tablet (z-[45]), below topbar on desktop (lg:top-16) */}
        <div
          aria-hidden="true"
          onClick={onClose}
          className={`fixed inset-0 lg:top-16 z-[45] bg-black/35 lg:bg-black/15 transition-opacity duration-200 ease-out ${
            isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Single-Instance GPU-Accelerated Sidebar Drawer */}
        <aside
          id="student-sidebar-drawer"
          role="navigation"
          aria-label="Browse Categories"
          aria-hidden={!isOpen}
          className={`fixed left-0 top-0 h-full lg:top-16 lg:h-[calc(100vh-4rem)] z-50 w-72 sm:w-80 max-w-[85vw] bg-[#fffff9] border-r border-gray-200 shadow-2xl flex flex-col will-change-transform transform transition-transform duration-250 ease-out ${
            isOpen ? 'translate-x-0 pointer-events-auto' : '-translate-x-full pointer-events-none'
          }`}
          style={{ transitionDuration: '240ms' }}
        >
          {/* Drawer Header */}
          <div className="shrink-0 bg-[#fffff9] border-b border-gray-200 px-4 py-3.5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">Browse Categories</h2>
            <button
              ref={closeBtnRef}
              type="button"
              tabIndex={itemTabIndex}
              aria-label="Close navigation sidebar"
              onClick={onClose}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Menu Items */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-1.5">
            {categoryItems.map(({ id, label, icon: Icon, count }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  tabIndex={itemTabIndex}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleTabClick(id)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 border border-blue-200 font-semibold'
                      : 'text-gray-700 hover:bg-gray-100 border border-transparent font-medium'
                  }`}
                >
                  <span className="flex items-center space-x-3 min-w-0">
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="truncate">{label}</span>
                  </span>
                  <span className="text-xs font-semibold bg-[#fffff9] border border-gray-200 px-2.5 py-0.5 rounded-full shrink-0">
                    {count}
                  </span>
                </button>
              );
            })}

            <div className="my-2 border-t border-gray-200" />

            <button
              type="button"
              tabIndex={itemTabIndex}
              onClick={handleOpenResumeBuilder}
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl transition-colors duration-150 hover:bg-gray-100 text-gray-700 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <span className="flex items-center space-x-3">
                <User className="w-5 h-5 shrink-0" />
                <span>Resume Builder</span>
              </span>
            </button>

            <button
              type="button"
              tabIndex={itemTabIndex}
              onClick={handleOpenAts}
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl transition-colors duration-150 hover:bg-indigo-50 text-gray-700 hover:text-indigo-700 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <span className="flex items-center space-x-3">
                <FileSearch className="w-5 h-5 shrink-0" />
                <span>ATS Analyzer</span>
              </span>
            </button>
          </div>
        </aside>
      </>
    );
  }
);

SideMenu.displayName = 'SideMenu';

export const GlobalStudentSideMenu: React.FC = React.memo(() => {
  const { user, jobs, competitions, certifications, events } = useAuth();
  const { isSideMenuOpen, closeSideMenu } = useSideMenu();
  const location = useLocation();
  const navigate = useNavigate();
  const [problemStatementsCount, setProblemStatementsCount] = useState(0);

  // Fetch problem statements count once per session (StrictMode-safe)
  useEffect(() => {
    if (user?.role !== 'student') return;
    let mounted = true;
    fetchProblemStatementsCountOnce().then((count) => {
      if (mounted) setProblemStatementsCount(count);
    });
    return () => {
      mounted = false;
    };
  }, [user?.role]);

  // Close sidebar automatically on route navigation
  useEffect(() => {
    closeSideMenu();
  }, [location.pathname, closeSideMenu]);

  // Close sidebar cleanly when crossing the desktop/mobile resize breakpoint
  useEffect(() => {
    let wasDesktop = window.innerWidth >= 1024;
    const handleResize = () => {
      const isDesktopNow = window.innerWidth >= 1024;
      if (isDesktopNow !== wasDesktop) {
        wasDesktop = isDesktopNow;
        closeSideMenu();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [closeSideMenu]);

  const activeTab: CategoryTab = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    const validTabs: readonly CategoryTab[] = [
      'jobs',
      'competitions',
      'certifications',
      'events',
      'problem-statements',
    ];
    if (
      location.pathname === '/dashboard' &&
      tabParam &&
      (validTabs as readonly string[]).includes(tabParam)
    ) {
      return tabParam as CategoryTab;
    }
    return 'jobs';
  }, [location.pathname, location.search]);

  const handleTabChange = useCallback(
    (tab: CategoryTab) => {
      navigate(`/dashboard?tab=${tab}`);
    },
    [navigate]
  );

  if (user?.role !== 'student') return null;

  return (
    <SideMenu
      isOpen={isSideMenuOpen}
      activeTab={activeTab}
      jobsCount={jobs.length}
      competitionsCount={competitions.length}
      certificationsCount={certifications.length}
      eventsCount={events.length}
      problemStatementsCount={problemStatementsCount}
      onClose={closeSideMenu}
      onTabChange={handleTabChange}
    />
  );
});

GlobalStudentSideMenu.displayName = 'GlobalStudentSideMenu';

export default SideMenu;
